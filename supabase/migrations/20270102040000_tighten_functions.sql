-- Trigger functions never need to be callable through the API.
revoke execute on function public.block_banned(), public.limit_applications(), public.limit_messages(), public.merge_friend_request(), public.rls_auto_enable() from public, anon, authenticated;
