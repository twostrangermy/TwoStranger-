-- Invite links, online counter and the daily chat hour.
create table public.invite_codes (user_id uuid primary key references auth.users on delete cascade, code text not null unique default substr(replace(gen_random_uuid()::text,'-',''),1,10));
create table public.invites (invitee uuid primary key references auth.users on delete cascade, inviter uuid not null references auth.users on delete cascade, created_at timestamptz not null default now());
create index on public.invites (inviter);
create table public.online (user_id uuid primary key references auth.users on delete cascade, seen_at timestamptz not null default now());
alter table public.invite_codes enable row level security;
alter table public.invites enable row level security;
alter table public.online enable row level security;
revoke all on public.invite_codes, public.invites, public.online from anon, authenticated;
alter table public.app_settings add column daily_hour boolean not null default true;

create function public.my_invite() returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'session required'; end if;
  insert into public.invite_codes (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  return jsonb_build_object('code', (select code from public.invite_codes where user_id=auth.uid()),
    'count', (select count(*) from public.invites where inviter=auth.uid()));
end $$;

-- Opens a chat between the inviter and the person who used the link.
create function public.accept_invite(invite text) returns boolean language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid(); host uuid; cfg record; subs jsonb;
begin
  if not exists (select 1 from public.user_consents where user_id=me) then raise exception 'consent required'; end if;
  if not (select chat_open from public.app_settings limit 1) then return false; end if;
  if exists (select 1 from public.bans where user_id=me and (until is null or until > now())) then return false; end if;
  select user_id into host from public.invite_codes where code=invite;
  if host is null or host=me then return false; end if;
  if exists (select 1 from public.user_blocks where (blocker=me and blocked=host) or (blocker=host and blocked=me)) then return false; end if;
  perform pg_advisory_xact_lock(hashtext('match'));
  if exists (select 1 from public.chat_sessions where ended_at is null and (me in (a,b) or host in (a,b))) then return false; end if;
  insert into public.chat_sessions (a,b) values (host,me);
  delete from public.chat_queue where user_id in (me,host);
  insert into public.invites (invitee, inviter) values (me, host) on conflict (invitee) do nothing;
  insert into private.push_throttle as t values (host, now()) on conflict (user_id) do update set at=now() where t.at < now() - interval '15 seconds';
  if found then
    select jsonb_agg(jsonb_build_object('endpoint',endpoint,'keys',jsonb_build_object('p256dh',p256dh,'auth',auth))) into subs from public.push_subscriptions where user_id=host;
    select * into cfg from private.push_config limit 1;
    if subs is not null and cfg.url is not null then
      perform net.http_post(url := cfg.url, body := jsonb_build_object('subscriptions', subs, 'body', 'Your friend joined. Tap to chat now.', 'url', '/chat?join=1', 'tag', 'invite'), headers := jsonb_build_object('Content-Type','application/json','x-push-secret',cfg.secret));
    end if;
  end if;
  return true;
end $$;

create function public.online_count() returns int language sql stable security definer set search_path='' as $$
  select count(*)::int from public.online where seen_at > now() - interval '70 seconds' $$;
create function public.heartbeat() returns void language sql security definer set search_path='' as $$
  insert into public.online (user_id) select auth.uid() where auth.uid() is not null on conflict (user_id) do update set seen_at=now() $$;

create function public.admin_daily_hour(turn boolean default null) returns boolean language plpgsql security definer set search_path='' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if turn is not null then update public.app_settings set daily_hour=turn where id; end if;
  return (select daily_hour from public.app_settings limit 1);
end $$;

create function private.daily_hour() returns void language plpgsql security definer set search_path='' as $$
declare cfg record; batch record;
begin
  if not (select daily_hour and chat_open from public.app_settings limit 1) then return; end if;
  select * into cfg from private.push_config limit 1;
  if cfg.url is null then return; end if;
  for batch in select jsonb_agg(jsonb_build_object('endpoint',x.endpoint,'keys',jsonb_build_object('p256dh',x.p256dh,'auth',x.auth))) as subs
    from (select endpoint, p256dh, auth, (row_number() over (order by endpoint) - 1) / 50 as grp from public.push_subscriptions) x group by x.grp
  loop
    perform net.http_post(url := cfg.url, body := jsonb_build_object('subscriptions', batch.subs, 'title', 'Chat hour is on', 'body', 'People are joining now. Come and meet someone new.', 'url', '/chat', 'tag', 'daily'), headers := jsonb_build_object('Content-Type','application/json','x-push-secret',cfg.secret), timeout_milliseconds := 20000);
  end loop;
end $$;

revoke execute on function public.my_invite(), public.accept_invite(text), public.heartbeat(), public.admin_daily_hour(boolean) from public, anon;
grant execute on function public.my_invite(), public.accept_invite(text), public.heartbeat(), public.admin_daily_hour(boolean) to authenticated;
grant execute on function public.online_count() to anon, authenticated;

create extension if not exists pg_cron;
-- 13:00 UTC is 9 PM in Malaysia and 7 PM in Bangladesh.
select cron.schedule('daily-chat-hour', '0 13 * * *', 'select private.daily_hour()');
