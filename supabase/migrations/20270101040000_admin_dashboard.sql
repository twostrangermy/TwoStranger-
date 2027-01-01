-- Additive: a report status, sponsor editing, and one admin-only read.
alter table public.user_reports add column status text not null default 'pending' check (status in ('pending','reviewed','resolved','dismissed'));
grant update (placement, title, body, button, url, ends_on) on public.sponsors to authenticated;

create function public.admin_report_status(report bigint, new_status text) returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.user_reports set status=new_status where id=report;
  insert into public.admin_audit_logs (admin_id, action, target) select auth.uid(), 'report_'||new_status, reported from public.user_reports where id=report;
end $$;

create function public.admin_data() returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'users', coalesce((select jsonb_agg(x) from (select u.id, u.email, p.username, p.display_name as name, p.country, u.is_anonymous as guest, u.created_at as created, u.last_sign_in_at as last, p.avatar_url as avatar,
        exists(select 1 from public.admins a where a.user_id=u.id) as admin,
        (select case when b.until is null then 'banned' when b.until>now() then 'restricted' end from public.bans b where b.user_id=u.id) as ban
      from auth.users u left join public.profiles p on p.id=u.id order by u.created_at desc limit 2000) x), '[]'),
    'reports', coalesce((select jsonb_agg(x) from (select id, reporter, reported, reason, evidence, status, created_at as created from public.user_reports order by id desc limit 500) x), '[]'),
    'chats', coalesce((select jsonb_agg(x) from (select id, a, b, created_at as created, ended_at as ended from public.chat_sessions order by created_at desc limit 200) x), '[]'),
    'chatTotal', (select count(*) from public.chat_sessions),
    'chatActive', (select count(*) from public.chat_sessions where ended_at is null),
    'daily', (select jsonb_agg(x order by x.day) from (select d::date as day,
        (select count(distinct v.u) from public.chat_sessions s cross join lateral (values (s.a),(s.b)) v(u) where s.created_at::date=d::date) as n
      from generate_series(current_date-13, current_date, interval '1 day') d) x),
    'sponsors', coalesce((select jsonb_agg(x) from (select id, title, placement, active, clicks, ends_on, created_at as created from public.sponsors order by id desc) x), '[]'),
    'logs', coalesce((select jsonb_agg(x) from (select action, target, created_at as created from public.admin_audit_logs order by id desc limit 100) x), '[]'),
    'settings', (select to_jsonb(s) from public.app_settings s));
end $$;
revoke execute on function public.admin_data(), public.admin_report_status(bigint,text) from public, anon;
grant execute on function public.admin_data(), public.admin_report_status(bigint,text) to authenticated;
