-- Random chat now goes through the server so the filter and rate limit cannot be skipped.
create table public.chat_rate (user_id uuid primary key references auth.users on delete cascade, started timestamptz not null default now(), n int not null default 1);
alter table public.chat_rate enable row level security;
revoke all on public.chat_rate from anon, authenticated;

create function public.send_chat(sid uuid, body text) returns void language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid(); used int;
begin
  if not exists (select 1 from public.chat_sessions s where s.id=sid and s.ended_at is null and me in (s.a,s.b)) then raise exception 'chat ended'; end if;
  if exists (select 1 from public.bans b where b.user_id=me and (b.until is null or b.until>now())) then raise exception 'account restricted'; end if;
  if body is null or char_length(btrim(body)) not between 1 and 500 then raise exception 'invalid message'; end if;
  if body ~* '(https?://|www\.|\y[a-z0-9-]+\.(com|net|org|xyz|my|bd)\y|(\+?\d[\s-]?){9,}|\y(fuck\w*|bitch\w*|babi|pukimak|chudi|magi)\y)' then raise exception 'blocked by filter'; end if;
  insert into public.chat_rate as r (user_id) values (me) on conflict (user_id) do update
    set n = case when r.started < now() - interval '10 seconds' then 1 else r.n + 1 end,
        started = case when r.started < now() - interval '10 seconds' then now() else r.started end
    returning n into used;
  if used > 8 then raise exception 'slow down'; end if;
  perform realtime.send(jsonb_build_object('text', body, 'from', me), 'msg', 'chatmsg:'||sid, true);
end $$;
revoke execute on function public.send_chat(uuid,text) from public, anon;
grant execute on function public.send_chat(uuid,text) to authenticated;
-- Receive only: there is no insert policy, so clients cannot publish here.
create policy "chat messages receive" on realtime.messages for select to authenticated
  using (exists (select 1 from public.chat_sessions s where 'chatmsg:'||s.id = (select realtime.topic()) and s.ended_at is null and (select auth.uid()) in (s.a,s.b)));
