create table public.blog_posts (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,90}$'),
  title text not null check (char_length(btrim(title)) between 3 and 120),
  summary text not null check (char_length(btrim(summary)) between 3 and 200),
  body text not null check (char_length(btrim(body)) between 20 and 20000),
  lang text not null default 'en' check (lang in ('en','bn','ms')),
  image text check (image ~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/broadcasts/'),
  created_at timestamptz not null default now()
);
alter table public.blog_posts enable row level security;
revoke all on public.blog_posts from anon, authenticated;
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;
create policy "everyone reads posts" on public.blog_posts for select using (true);
create policy "admin writes posts" on public.blog_posts for all to authenticated using (public.is_admin()) with check (public.is_admin());
