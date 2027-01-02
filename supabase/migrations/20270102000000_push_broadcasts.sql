-- Guests can receive push, random chat sends push, and admins can broadcast.
create or replace function public.save_push(endpoint text, p256dh text, auth text) returns void language plpgsql security definer set search_path='' as $$
#variable_conflict use_column
begin
  if auth.uid() is null then raise exception 'session required'; end if;
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth) values (save_push.endpoint, auth.uid(), save_push.p256dh, save_push.auth)
    on conflict (endpoint) do update set user_id=excluded.user_id, p256dh=excluded.p256dh, auth=excluded.auth, created_at=now();
  delete from public.push_subscriptions s where s.user_id=auth.uid() and s.endpoint not in
    (select t.endpoint from public.push_subscriptions t where t.user_id=auth.uid() order by t.created_at desc limit 5);
end $$;

create table private.push_throttle (user_id uuid primary key references auth.users on delete cascade, at timestamptz not null);

create function public.push_chat(sid uuid) returns void language plpgsql security definer set search_path='' as $$
declare other uuid; cfg record; subs jsonb;
begin
  select case when a=auth.uid() then b else a end into other from public.chat_sessions where id=sid and auth.uid() in (a,b);
  if other is null then return; end if;
  -- At most one chat alert per person every 15 seconds.
  insert into private.push_throttle as t values (other, now()) on conflict (user_id) do update set at=now() where t.at < now() - interval '15 seconds';
  if not found then return; end if;
  select jsonb_agg(jsonb_build_object('endpoint',endpoint,'keys',jsonb_build_object('p256dh',p256dh,'auth',auth))) into subs from public.push_subscriptions where user_id=other;
  select * into cfg from private.push_config limit 1;
  if subs is null or cfg.url is null then return; end if;
  perform net.http_post(url := cfg.url, body := jsonb_build_object('subscriptions', subs, 'body', 'Stranger sent you a message', 'url', '/chat', 'tag', 'chat'), headers := jsonb_build_object('Content-Type','application/json','x-push-secret',cfg.secret));
exception when others then null;
end $$;
revoke execute on function public.push_chat(uuid) from public, anon, authenticated;

do $do$
declare def text := pg_get_functiondef('public.send_chat(uuid,text,uuid,text)'::regprocedure);
  mark text := $m$'chatmsg:'||sid, true);$m$;
begin
  if position(mark in def) = 0 then raise exception 'send_chat changed'; end if;
  execute replace(def, mark, mark || ' perform public.push_chat(sid);');
end $do$;

create table public.broadcasts (
  id bigint generated always as identity primary key,
  title text not null check (char_length(btrim(title)) between 1 and 60),
  body text not null check (char_length(btrim(body)) between 1 and 240),
  image text check (char_length(image) <= 500 and image ~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/broadcasts/'),
  audience text not null check (audience in ('all','registered','guests','country','user')),
  target text,
  devices int not null default 0,
  created_at timestamptz not null default now(),
  check (audience not in ('country','user') or target is not null)
);
alter table public.broadcasts enable row level security;
revoke all on public.broadcasts from anon, authenticated;

create function public.broadcast_matches(who uuid, audience text, target text) returns boolean language sql stable security definer set search_path='' as $$
  select case audience
    when 'all' then true
    when 'registered' then exists (select 1 from auth.users where id=who and not is_anonymous)
    when 'guests' then exists (select 1 from auth.users where id=who and is_anonymous)
    when 'country' then exists (select 1 from public.profiles where id=who and country=target)
    when 'user' then who::text=target
    else false end $$;
revoke execute on function public.broadcast_matches(uuid,text,text) from public, anon, authenticated;

create function public.admin_broadcast(title text, body text, image text, audience text, target text) returns int language plpgsql security definer set search_path='' as $$
#variable_conflict use_variable
declare cfg record; batch record; total int := 0; bid bigint;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  insert into public.broadcasts (title, body, image, audience, target) values (title, body, image, audience, target) returning id into bid;
  select * into cfg from private.push_config limit 1;
  if cfg.url is null then raise exception 'push is not configured'; end if;
  for batch in
    select count(*) as n, jsonb_agg(jsonb_build_object('endpoint',x.endpoint,'keys',jsonb_build_object('p256dh',x.p256dh,'auth',x.auth))) as subs
    from (select s.endpoint, s.p256dh, s.auth, (row_number() over (order by s.endpoint) - 1) / 50 as grp
          from public.push_subscriptions s where public.broadcast_matches(s.user_id, audience, target)) x
    group by x.grp
  loop
    perform net.http_post(url := cfg.url, body := jsonb_strip_nulls(jsonb_build_object('subscriptions', batch.subs, 'title', title, 'body', body, 'image', image, 'tag', 'notice-'||bid)), headers := jsonb_build_object('Content-Type','application/json','x-push-secret',cfg.secret), timeout_milliseconds := 20000);
    total := total + batch.n;
  end loop;
  update public.broadcasts set devices=total where id=bid;
  insert into public.admin_audit_logs (admin_id, action, target) values (auth.uid(), 'broadcast', case when audience='user' then target::uuid end);
  return total;
end $$;

create function public.admin_broadcasts() returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'devices', (select count(*) from public.push_subscriptions),
    'sent', coalesce((select jsonb_agg(x) from (select id, title, body, audience, devices, created_at as created from public.broadcasts order by id desc limit 30) x), '[]'));
end $$;

create function public.my_broadcasts() returns table (id bigint, title text, body text, image text) language sql stable security definer set search_path='' as $$
  select b.id, b.title, b.body, b.image from public.broadcasts b
  where auth.uid() is not null and public.broadcast_matches(auth.uid(), b.audience, b.target) and b.created_at > now() - interval '30 days'
  order by b.id desc limit 20 $$;

revoke execute on function public.admin_broadcast(text,text,text,text,text), public.admin_broadcasts(), public.my_broadcasts() from public, anon;
grant execute on function public.admin_broadcast(text,text,text,text,text), public.admin_broadcasts(), public.my_broadcasts() to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('broadcasts', 'broadcasts', true, 2097152, array['image/jpeg']);
create policy "admin adds broadcast files" on storage.objects for insert to authenticated with check (bucket_id='broadcasts' and public.is_admin());
