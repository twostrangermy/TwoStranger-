create table public.sponsor_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 80),
  contact text not null check (char_length(btrim(contact)) between 5 and 120),
  budget text not null check (char_length(btrim(budget)) between 1 and 40),
  days int not null check (days between 1 and 365),
  message text not null default '' check (char_length(message) <= 600),
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);
alter table public.sponsor_requests enable row level security;
revoke all on public.sponsor_requests from anon, authenticated;
grant select, delete, update (status) on public.sponsor_requests to authenticated;
grant insert (name, contact, budget, days, message) on public.sponsor_requests to authenticated;
create policy "read own or admin" on public.sponsor_requests for select to authenticated using (user_id=(select auth.uid()) or public.is_admin());
create policy "members request" on public.sponsor_requests for insert to authenticated with check (user_id=(select auth.uid()) and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));
create policy "admin updates" on public.sponsor_requests for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin deletes" on public.sponsor_requests for delete to authenticated using (public.is_admin());
create function public.limit_sponsor_requests() returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  if (select count(*) from public.sponsor_requests where user_id=new.user_id and (status='new' or created_at > now() - interval '1 day')) >= 2 then raise exception 'too many requests'; end if;
  return new;
end $$;
revoke execute on function public.limit_sponsor_requests() from public, anon, authenticated;
create trigger limit_sponsor_requests before insert on public.sponsor_requests for each row execute function public.limit_sponsor_requests();
-- Visitors can no longer send ads or upload pictures; only the admin adds sponsors.
revoke insert on public.sponsor_applications from authenticated;
revoke insert (placement, title, body, button, url, image_path) on public.sponsor_applications from authenticated;
drop policy "applicant adds image" on storage.objects;
