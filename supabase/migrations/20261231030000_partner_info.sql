create or replace function public.partner_info(sid uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('name', case when p.is_public then p.username end, 'bio', case when p.is_public then p.bio end, 'country', p.country, 'languages', p.languages, 'interests', p.interests)
  from public.chat_sessions s join public.profiles p on p.id = case when s.a=auth.uid() then s.b else s.a end
  where s.id=sid and s.ended_at is null and auth.uid() in (s.a,s.b) $$;
revoke execute on function public.partner_info(uuid) from public, anon;
grant execute on function public.partner_info(uuid) to authenticated;
