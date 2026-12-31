-- Once an admin has set up 2-step login, admin rights need a session that passed it.
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$
  select exists (select 1 from public.admins where user_id=auth.uid())
    and (coalesce(auth.jwt()->>'aal','') = 'aal2'
      or not exists (select 1 from auth.mfa_factors where user_id=auth.uid() and status='verified')) $$;
do $do$
declare def text := pg_get_functiondef('public.admin_overview(text)'::regprocedure);
begin
  execute replace(def, '''stats'', jsonb_build_object(', '''countries'', coalesce((select jsonb_agg(c) from (select coalesce(country,''Unknown'') as country, count(*) as users from public.profiles group by 1 order by 2 desc limit 15) c), ''[]''),
    ''stats'', jsonb_build_object(');
end $do$;
