create table public.app_settings (id boolean primary key default true check (id), announcement text not null default '' check (char_length(announcement) <= 200), chat_open boolean not null default true, guests_allowed boolean not null default true);
insert into public.app_settings default values;
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
grant select on public.app_settings to anon, authenticated;
create policy "anyone reads settings" on public.app_settings for select using (true);

create or replace function public.block_banned() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if exists (select 1 from public.bans where user_id=auth.uid() and (until is null or until>now())) then raise exception 'account restricted'; end if;
  if tg_table_name='chat_queue' and not public.is_admin() then
    if not (select chat_open from public.app_settings) then raise exception 'chat is paused'; end if;
    if not (select guests_allowed from public.app_settings) and exists (select 1 from auth.users where id=auth.uid() and is_anonymous) then raise exception 'please create an account to chat'; end if;
  end if;
  return new;
end $$;

create function public.admin_control(act text, target uuid default null, report bigint default null, note text default null) returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if act='delete_user' then
    if exists (select 1 from public.admins where user_id=target) then raise exception 'remove admin role first'; end if;
    delete from auth.users where id=target;
  elsif act='make_admin' then
    insert into public.admins select id from auth.users where id=target and not is_anonymous on conflict do nothing;
  elsif act='remove_admin' then
    if target=auth.uid() then raise exception 'cannot remove yourself'; end if;
    delete from public.admins where user_id=target;
  elsif act='dismiss_report' then delete from public.user_reports where id=report;
  elsif act='announce' then update public.app_settings set announcement=coalesce(note,'') where id;
  elsif act='toggle_chat' then update public.app_settings set chat_open=not chat_open where id;
  elsif act='toggle_guests' then update public.app_settings set guests_allowed=not guests_allowed where id;
  else raise exception 'unknown action';
  end if;
  insert into public.admin_audit_logs (admin_id, action, target) values (auth.uid(), act, target);
end $$;
revoke execute on function public.admin_control(text,uuid,bigint,text) from public, anon;
grant execute on function public.admin_control(text,uuid,bigint,text) to authenticated;
