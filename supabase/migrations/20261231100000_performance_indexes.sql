create index if not exists friend_requests_to_idx on public.friend_requests (to_id);
create index if not exists saved_chats_user_idx on public.saved_chats (user_id, id desc);
create index if not exists user_blocks_blocked_idx on public.user_blocks (blocked);
create index if not exists user_reports_reported_idx on public.user_reports (reported);
create index if not exists user_reports_reporter_idx on public.user_reports (reporter, created_at);
alter policy "save own" on public.saved_chats with check (user_id=(select auth.uid()) and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));
