alter table public.friend_requests add column accepted boolean not null default false;

create function public.merge_friend_request() returns trigger language plpgsql security definer set search_path='' as $$
begin
  update public.friend_requests set accepted=true where from_id=new.to_id and to_id=new.from_id;
  if found then return null; end if;
  return new;
end $$;
create trigger merge_friend_request before insert on public.friend_requests for each row execute function public.merge_friend_request();

create function public.can_message(other uuid) returns boolean language sql stable security definer set search_path='' as $$
  select exists (select 1 from public.friend_requests where accepted and ((from_id=auth.uid() and to_id=other) or (to_id=auth.uid() and from_id=other)))
  and not exists (select 1 from public.user_blocks where (blocker=auth.uid() and blocked=other) or (blocked=auth.uid() and blocker=other));
$$;

create function public.friends_list() returns table (id uuid, username text, status text, unread bigint) language sql stable security definer set search_path='' as $$
  select x.other, p.username, x.status,
    (select count(*) from public.private_messages m where m.sender=x.other and m.recipient=auth.uid() and m.read_at is null)
  from (select case when from_id=auth.uid() then to_id else from_id end as other,
          case when accepted then 'friend' when to_id=auth.uid() then 'incoming' else 'outgoing' end as status
        from public.friend_requests where auth.uid() in (from_id,to_id)) x
  join public.profiles p on p.id=x.other;
$$;

create function public.friend_action(other uuid, act text) returns void language plpgsql security definer set search_path='' as $$
begin
  if act='accept' then
    update public.friend_requests set accepted=true where from_id=other and to_id=auth.uid();
  elsif act='remove' then
    delete from public.friend_requests where (from_id=auth.uid() and to_id=other) or (to_id=auth.uid() and from_id=other);
  end if;
end $$;

create table public.private_messages (
  id bigint generated always as identity primary key,
  sender uuid not null default auth.uid() references auth.users on delete cascade,
  recipient uuid not null references auth.users on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index on public.private_messages (recipient, sender, id);
create index on public.private_messages (sender, created_at);
alter table public.private_messages enable row level security;
revoke all on public.private_messages from anon, authenticated;
grant select on public.private_messages to authenticated;
grant insert (recipient, body) on public.private_messages to authenticated;
grant update (read_at) on public.private_messages to authenticated;
create policy "read mine" on public.private_messages for select to authenticated using ((select auth.uid()) in (sender,recipient));
create policy "send to friends" on public.private_messages for insert to authenticated with check (sender=(select auth.uid()) and public.can_message(recipient));
create policy "mark read" on public.private_messages for update to authenticated using (recipient=(select auth.uid())) with check (recipient=(select auth.uid()));

create function public.limit_messages() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if (select count(*) from public.private_messages where sender=new.sender and created_at > now() - interval '10 seconds') >= 10 then raise exception 'slow down'; end if;
  return new;
end $$;
create trigger limit_messages before insert on public.private_messages for each row execute function public.limit_messages();

revoke execute on function public.merge_friend_request(), public.limit_messages(), public.can_message(uuid), public.friends_list(), public.friend_action(uuid,text) from public, anon;
grant execute on function public.can_message(uuid), public.friends_list(), public.friend_action(uuid,text) to authenticated;
alter publication supabase_realtime add table public.private_messages;
