create table public.chat_queue (user_id uuid primary key references auth.users on delete cascade, country text, want text, lang text, seen_at timestamptz not null default now());
create table public.chat_sessions (id uuid primary key default gen_random_uuid(), a uuid not null references auth.users on delete cascade, b uuid not null references auth.users on delete cascade, created_at timestamptz not null default now(), ended_at timestamptz, check (a<>b));
create index on public.chat_sessions (a) where ended_at is null;
create index on public.chat_sessions (b) where ended_at is null;
create table public.user_blocks (blocker uuid references auth.users on delete cascade, blocked uuid references auth.users on delete cascade, primary key (blocker, blocked));
create table public.user_reports (id bigint generated always as identity primary key, reporter uuid references auth.users on delete set null, reported uuid references auth.users on delete set null, reason text not null check (reason in ('harassment','spam','threats','inappropriate','impersonation','other')), evidence jsonb check (octet_length(evidence::text) < 20000), created_at timestamptz not null default now());
create table public.friend_requests (from_id uuid references auth.users on delete cascade, to_id uuid references auth.users on delete cascade, created_at timestamptz not null default now(), primary key (from_id, to_id));
create table public.saved_chats (id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references auth.users on delete cascade, messages jsonb not null check (octet_length(messages::text) < 100000), created_at timestamptz not null default now());

alter table public.chat_queue enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.user_blocks enable row level security;
alter table public.user_reports enable row level security;
alter table public.friend_requests enable row level security;
alter table public.saved_chats enable row level security;
revoke all on public.chat_queue, public.chat_sessions, public.user_blocks, public.user_reports, public.friend_requests, public.saved_chats from anon, authenticated;
grant select on public.chat_sessions, public.saved_chats to authenticated;
grant insert (messages) on public.saved_chats to authenticated;
create policy "own sessions" on public.chat_sessions for select to authenticated using ((select auth.uid()) in (a,b));
create policy "read saved" on public.saved_chats for select to authenticated using (user_id=(select auth.uid()));
create policy "save own" on public.saved_chats for insert to authenticated with check (user_id=(select auth.uid()) and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));

create function public.leave_chat() returns void language sql security definer set search_path='' as $$
  delete from public.chat_queue where user_id=auth.uid();
  update public.chat_sessions set ended_at=now() where ended_at is null and auth.uid() in (a,b);
$$;

create function public.find_match(my_country text, want_country text, my_lang text) returns uuid language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid(); other uuid; sid uuid;
begin
  if not exists (select 1 from public.user_consents where user_id=me) then raise exception 'consent required'; end if;
  perform pg_advisory_xact_lock(hashtext('match'));
  select id into sid from public.chat_sessions where ended_at is null and me in (a,b);
  if sid is not null then return sid; end if;
  delete from public.chat_queue where seen_at < now() - interval '15 seconds';
  insert into public.chat_queue values (me, my_country, want_country, my_lang)
    on conflict (user_id) do update set country=excluded.country, want=excluded.want, lang=excluded.lang, seen_at=now();
  select q.user_id into other from public.chat_queue q
  where q.user_id<>me
    and (want_country is null or q.country=want_country)
    and (q.want is null or q.want=my_country)
    and (my_lang is null or q.lang is null or q.lang=my_lang)
    and not exists (select 1 from public.user_blocks k where (k.blocker=me and k.blocked=q.user_id) or (k.blocker=q.user_id and k.blocked=me))
    and not exists (select 1 from public.chat_sessions s where s.created_at > now() - interval '30 seconds' and me in (s.a,s.b) and q.user_id in (s.a,s.b))
  order by random() limit 1;
  if other is null then return null; end if;
  insert into public.chat_sessions (a,b) values (me,other) returning id into sid;
  delete from public.chat_queue where user_id in (me,other);
  return sid;
end $$;

create function public.partner_action(sid uuid, act text, reason text default null, evidence jsonb default null) returns void language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid(); other uuid;
begin
  select case when a=me then b else a end into other from public.chat_sessions where id=sid and me in (a,b);
  if other is null then raise exception 'not your chat'; end if;
  if act='block' then
    insert into public.user_blocks values (me,other) on conflict do nothing;
  elsif act='report' then
    if (select count(*) from public.user_reports r where r.reporter=me and r.created_at > now() - interval '1 hour') >= 10 then raise exception 'too many reports'; end if;
    insert into public.user_reports (reporter,reported,reason,evidence) values (me,other,reason,evidence);
  elsif act='friend' then
    if exists (select 1 from auth.users where id in (me,other) and is_anonymous) then raise exception 'both need accounts'; end if;
    insert into public.friend_requests values (me,other) on conflict do nothing;
  end if;
end $$;

revoke execute on function public.leave_chat(), public.find_match(text,text,text), public.partner_action(uuid,text,text,jsonb) from public, anon;
grant execute on function public.leave_chat(), public.find_match(text,text,text), public.partner_action(uuid,text,text,jsonb) to authenticated;

create policy "chat members receive" on realtime.messages for select to authenticated
  using (exists (select 1 from public.chat_sessions s where 'chat:'||s.id = (select realtime.topic()) and s.ended_at is null and (select auth.uid()) in (s.a,s.b)));
create policy "chat members send" on realtime.messages for insert to authenticated
  with check (exists (select 1 from public.chat_sessions s where 'chat:'||s.id = (select realtime.topic()) and s.ended_at is null and (select auth.uid()) in (s.a,s.b)));
