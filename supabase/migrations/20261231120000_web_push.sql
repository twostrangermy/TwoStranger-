-- Applied as "web_push". After restoring elsewhere, add the sender address and secret:
--   insert into private.push_config values ('https://<site>/api/push', '<PUSH_SECRET>');
create extension if not exists pg_net;
create schema if not exists private;
revoke all on schema private from anon, authenticated;
create table private.push_config (url text not null, secret text not null);
create table public.push_subscriptions (
  endpoint text primary key check (char_length(endpoint) <= 800 and endpoint ~ '^https://(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com|web\.push\.apple\.com)/'),
  user_id uuid not null references auth.users on delete cascade,
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100),
  created_at timestamptz not null default now()
);
create index on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;
create function public.save_push(endpoint text, p256dh text, auth text) returns void language plpgsql security definer set search_path='' as $$
#variable_conflict use_column
begin
  if auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then raise exception 'account required'; end if;
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth) values (save_push.endpoint, auth.uid(), save_push.p256dh, save_push.auth)
    on conflict (endpoint) do update set user_id=excluded.user_id, p256dh=excluded.p256dh, auth=excluded.auth, created_at=now();
  delete from public.push_subscriptions s where s.user_id=auth.uid() and s.endpoint not in
    (select t.endpoint from public.push_subscriptions t where t.user_id=auth.uid() order by t.created_at desc limit 5);
end $$;
create function public.send_push(target uuid, body text) returns void language plpgsql security definer set search_path='' as $$
declare subs jsonb; cfg record;
begin
  select jsonb_agg(jsonb_build_object('endpoint',endpoint,'keys',jsonb_build_object('p256dh',p256dh,'auth',auth))) into subs from public.push_subscriptions where user_id=target;
  select * into cfg from private.push_config limit 1;
  if subs is null or cfg.url is null then return; end if;
  perform net.http_post(url := cfg.url, body := jsonb_build_object('subscriptions', subs, 'body', body), headers := jsonb_build_object('Content-Type','application/json','x-push-secret',cfg.secret));
exception when others then null;
end $$;
create function public.push_on_event() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if tg_table_name='private_messages' then perform public.send_push(new.recipient, 'You have a new message');
  elsif tg_op='INSERT' then perform public.send_push(new.to_id, 'You have a new friend request');
  elsif new.accepted and not old.accepted then perform public.send_push(new.from_id, 'Your friend request was accepted');
  end if;
  return new;
end $$;
create trigger push_message after insert on public.private_messages for each row execute function public.push_on_event();
create trigger push_friend after insert or update on public.friend_requests for each row execute function public.push_on_event();
revoke execute on function public.save_push(text,text,text), public.send_push(uuid,text), public.push_on_event() from public, anon, authenticated;
grant execute on function public.save_push(text,text,text) to authenticated;
