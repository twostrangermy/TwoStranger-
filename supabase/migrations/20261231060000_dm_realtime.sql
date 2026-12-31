create function public.can_use_dm(topic text) returns boolean language sql stable security definer set search_path='' as $$
  select exists (select 1 from public.friend_requests f where f.accepted and auth.uid() in (f.from_id,f.to_id)
    and topic = 'dm:'||least(f.from_id,f.to_id)||':'||greatest(f.from_id,f.to_id)
    and public.can_message(case when f.from_id=auth.uid() then f.to_id else f.from_id end)) $$;
revoke execute on function public.can_use_dm(text) from public, anon;
grant execute on function public.can_use_dm(text) to authenticated;
create policy "dm receive" on realtime.messages for select to authenticated using (public.can_use_dm((select realtime.topic())));
create policy "dm send" on realtime.messages for insert to authenticated with check (public.can_use_dm((select realtime.topic())));
