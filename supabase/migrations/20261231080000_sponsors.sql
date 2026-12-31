create table public.sponsors (
  id bigint generated always as identity primary key,
  placement text not null check (placement in ('native','banner')),
  title text not null check (char_length(title) between 1 and 80),
  body text not null default '' check (char_length(body) <= 160),
  button text not null default 'Learn more' check (char_length(button) between 1 and 30),
  url text not null check (url ~ '^https://' and char_length(url) <= 500),
  image_path text not null,
  active boolean not null default true,
  ends_on date,
  clicks bigint not null default 0,
  created_at timestamptz not null default now()
);
alter table public.sponsors enable row level security;
revoke all on public.sponsors from anon, authenticated;
grant select on public.sponsors to anon, authenticated;
grant insert (placement, title, body, button, url, image_path, ends_on), update (active), delete on public.sponsors to authenticated;
create policy "see active" on public.sponsors for select to anon, authenticated using (active and (ends_on is null or ends_on >= current_date));
create policy "admin manages" on public.sponsors for all to authenticated using (public.is_admin()) with check (public.is_admin());

create function public.sponsor_click(sponsor bigint) returns void language sql security definer set search_path='' as $$
  update public.sponsors set clicks = clicks + 1 where id = sponsor and active $$;
revoke execute on function public.sponsor_click(bigint) from public;
grant execute on function public.sponsor_click(bigint) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sponsors', 'sponsors', true, 1048576, array['image/jpeg','image/png','image/webp']);
create policy "admin reads sponsor files" on storage.objects for select to authenticated using (bucket_id='sponsors' and public.is_admin());
create policy "admin adds sponsor files" on storage.objects for insert to authenticated with check (bucket_id='sponsors' and public.is_admin());
create policy "admin removes sponsor files" on storage.objects for delete to authenticated using (bucket_id='sponsors' and public.is_admin());
