-- Admin roles, bans and audit log (applied as "admin_and_bans").
create table public.admins (user_id uuid primary key references auth.users on delete cascade);
create table public.bans (user_id uuid primary key references auth.users on delete cascade, until timestamptz, created_at timestamptz not null default now());
create table public.admin_audit_logs (id bigint generated always as identity primary key, admin_id uuid, action text not null, target uuid, created_at timestamptz not null default now());
alter table public.admins enable row level security;
alter table public.bans enable row level security;
alter table public.admin_audit_logs enable row level security;
revoke all on public.admins, public.bans, public.admin_audit_logs from anon, authenticated;
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$
  select exists (select 1 from public.admins where user_id=auth.uid()) $$;
create function public.block_banned() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if exists (select 1 from public.bans where user_id=auth.uid() and (until is null or until>now())) then raise exception 'account restricted'; end if;
  return new;
end $$;
create trigger banned before insert or update on public.chat_queue for each row execute function public.block_banned();
create trigger banned before insert on public.private_messages for each row execute function public.block_banned();
create trigger banned before insert on public.friend_requests for each row execute function public.block_banned();
create function public.admin_overview(search text default '') returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'stats', jsonb_build_object(
      'accounts', (select count(*) from auth.users where not is_anonymous),
      'guests', (select count(*) from auth.users where is_anonymous),
      'active_chats', (select count(*) from public.chat_sessions where ended_at is null),
      'new_today', (select count(*) from auth.users where created_at > now()-interval '24 hours'),
      'open_reports', (select count(*) from public.user_reports)),
    'users', coalesce((select jsonb_agg(x) from (
      select u.id, u.email, p.username, p.country, exists(select 1 from public.bans b where b.user_id=u.id and (b.until is null or b.until>now())) as banned
      from auth.users u left join public.profiles p on p.id=u.id
      where search='' or strpos(lower(coalesce(u.email,'')||' '||coalesce(p.username,'')||' '||u.id::text), lower(search))>0
      order by u.created_at desc limit 30) x), '[]'),
    'reports', coalesce((select jsonb_agg(x) from (select id, reported, reason, evidence, created_at from public.user_reports order by id desc limit 30) x), '[]'),
    'logs', coalesce((select jsonb_agg(x) from (select action, target, created_at from public.admin_audit_logs order by id desc limit 20) x), '[]'));
end $$;
create function public.admin_action(target uuid, act text) returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if exists (select 1 from public.admins where user_id=target) then raise exception 'cannot restrict an admin'; end if;
  if act in ('ban','day') then
    insert into public.bans (user_id, until) values (target, case when act='day' then now()+interval '24 hours' end)
      on conflict (user_id) do update set until=excluded.until;
    update public.chat_sessions set ended_at=now() where ended_at is null and target in (a,b);
    delete from public.chat_queue where user_id=target;
  elsif act='unban' then delete from public.bans where user_id=target;
  else raise exception 'unknown action';
  end if;
  insert into public.admin_audit_logs (admin_id, action, target) values (auth.uid(), act, target);
end $$;
revoke execute on function public.is_admin(), public.block_banned(), public.admin_overview(text), public.admin_action(uuid,text) from public, anon;
grant execute on function public.is_admin(), public.admin_overview(text), public.admin_action(uuid,text) to authenticated;
