create table public.sponsor_applications (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  placement text not null check (placement in ('native','banner')),
  title text not null check (char_length(title) between 1 and 80),
  body text not null default '' check (char_length(body) <= 160),
  button text not null default 'Learn more' check (char_length(button) between 1 and 30),
  url text not null check (url ~ '^https://' and char_length(url) <= 500),
  image_path text not null check (char_length(image_path) < 200),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  check (image_path like 'applications/' || user_id || '/%')
);
alter table public.sponsor_applications enable row level security;
revoke all on public.sponsor_applications from anon, authenticated;
grant select on public.sponsor_applications to authenticated;
grant insert (placement, title, body, button, url, image_path) on public.sponsor_applications to authenticated;
create policy "read own or admin" on public.sponsor_applications for select to authenticated using (user_id=(select auth.uid()) or public.is_admin());
create policy "apply" on public.sponsor_applications for insert to authenticated with check (user_id=(select auth.uid()) and not coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false));

create function public.limit_applications() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if (select count(*) from public.sponsor_applications where user_id=new.user_id and status='pending') >= 3 then raise exception 'too many pending applications'; end if;
  return new;
end $$;
create trigger limit_applications before insert on public.sponsor_applications for each row execute function public.limit_applications();

create function public.review_sponsor(app_id bigint, approve boolean) returns void language plpgsql security definer set search_path='' as $$
declare a public.sponsor_applications;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.sponsor_applications set status = case when approve then 'approved' else 'rejected' end where id=app_id and status='pending' returning * into a;
  if a.id is null then return; end if;
  if approve then insert into public.sponsors (placement,title,body,button,url,image_path) values (a.placement,a.title,a.body,a.button,a.url,a.image_path); end if;
  insert into public.admin_audit_logs (admin_id, action, target) values (auth.uid(), case when approve then 'approve_sponsor' else 'reject_sponsor' end, a.user_id);
end $$;
revoke execute on function public.limit_applications(), public.review_sponsor(bigint,boolean) from public, anon;
grant execute on function public.review_sponsor(bigint,boolean) to authenticated;
create policy "applicant adds image" on storage.objects for insert to authenticated with check (bucket_id='sponsors' and (storage.foldername(name))[1]='applications' and (storage.foldername(name))[2]=auth.uid()::text and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
