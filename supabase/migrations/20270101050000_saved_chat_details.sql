-- A saved chat keeps who it was with, follows later messages, and can be deleted.
alter table public.saved_chats add column partner jsonb check (octet_length(partner::text) < 3000);
alter table public.saved_chats drop constraint saved_chats_messages_check;
alter table public.saved_chats add constraint saved_chats_messages_check check (octet_length(messages::text) < 500000);
grant insert (partner), update (messages), delete on public.saved_chats to authenticated;
create policy "update saved" on public.saved_chats for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
create policy "delete saved" on public.saved_chats for delete to authenticated using (user_id=(select auth.uid()));
