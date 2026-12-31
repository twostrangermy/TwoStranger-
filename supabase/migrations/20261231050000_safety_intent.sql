alter table public.profiles add column looking_for text check (looking_for in ('friendship','chat','relationship'));
grant update (looking_for) on public.profiles to authenticated;

create function public.delete_my_account() returns void language plpgsql security definer set search_path='' as $$
begin
  if exists (select 1 from public.bans where user_id=auth.uid()) then raise exception 'restricted account'; end if;
  delete from auth.users where id=auth.uid();
end $$;

create function public.filter_message() returns trigger language plpgsql set search_path='' as $$
begin
  if new.body ~* '(https?://|www\.)' then raise exception 'links are not allowed'; end if;
  return new;
end $$;
create trigger filter_message before insert on public.private_messages for each row execute function public.filter_message();

create or replace function public.partner_info(sid uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('name', case when p.is_public then p.username end, 'bio', case when p.is_public then p.bio end, 'country', p.country, 'languages', p.languages, 'interests', p.interests, 'looking_for', p.looking_for)
  from public.chat_sessions s join public.profiles p on p.id = case when s.a=auth.uid() then s.b else s.a end
  where s.id=sid and s.ended_at is null and auth.uid() in (s.a,s.b) $$;

revoke execute on function public.delete_my_account(), public.filter_message() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
