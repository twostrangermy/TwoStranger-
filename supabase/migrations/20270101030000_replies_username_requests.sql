-- Messages carry an id and an optional quoted line (filtered like the message).
drop function public.send_chat(uuid,text);
create function public.send_chat(sid uuid, body text, mid uuid default null, quote text default null) returns void language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid(); used int; bad text := '(https?://|www\.|\y[a-z0-9-]+\.(com|net|org|xyz|my|bd)\y|(\+?\d[\s-]?){9,}|\y(fuck\w*|bitch\w*|babi|pukimak|chudi|magi)\y)';
begin
  if not exists (select 1 from public.chat_sessions s where s.id=sid and s.ended_at is null and me in (s.a,s.b)) then raise exception 'chat ended'; end if;
  if exists (select 1 from public.bans b where b.user_id=me and (b.until is null or b.until>now())) then raise exception 'account restricted'; end if;
  if body is null or char_length(btrim(body)) not between 1 and 500 or char_length(coalesce(quote,'')) > 120 then raise exception 'invalid message'; end if;
  if body ~* bad or coalesce(quote,'') ~* bad then raise exception 'blocked by filter'; end if;
  insert into public.chat_rate as r (user_id) values (me) on conflict (user_id) do update
    set n = case when r.started < now() - interval '10 seconds' then 1 else r.n + 1 end,
        started = case when r.started < now() - interval '10 seconds' then now() else r.started end
    returning n into used;
  if used > 8 then raise exception 'slow down'; end if;
  perform realtime.send(jsonb_build_object('text', body, 'from', me, 'mid', mid, 'quote', quote), 'msg', 'chatmsg:'||sid, true);
end $$;
revoke execute on function public.send_chat(uuid,text,uuid,text) from public, anon;
grant execute on function public.send_chat(uuid,text,uuid,text) to authenticated;

create function public.username_available(name text) returns boolean language sql stable security definer set search_path='' as $$
  select name ~ '^[a-z0-9_]{3,20}$' and name !~ '(admin|moderator|support|twostranger|official)'
    and not exists (select 1 from public.profiles where username=name and id is distinct from auth.uid()) $$;
revoke execute on function public.username_available(text) from public, anon;
grant execute on function public.username_available(text) to authenticated;

-- A member may send a request to a guest; it waits until the guest signs up on the same account.
do $do$
declare def text := pg_get_functiondef('public.partner_action(uuid,text,text,jsonb)'::regprocedure);
begin
  if position('id in (me,other) and is_anonymous' in def) = 0 then raise exception 'partner_action changed'; end if;
  execute replace(replace(def, 'id in (me,other) and is_anonymous', 'id = me and is_anonymous'), 'both need accounts', 'account needed');
end $do$;
