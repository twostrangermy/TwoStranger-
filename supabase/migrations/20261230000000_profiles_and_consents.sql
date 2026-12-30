create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username ~ '^[a-z0-9_]{3,20}$' and username !~ '(admin|moderator|support|twostranger|official)'),
  country text check (country ~ '^[A-Z]{2}$'),
  languages text[] not null default '{}' check (cardinality(languages) <= 5 and char_length(array_to_string(languages,',')) <= 200),
  interests text[] not null default '{}' check (cardinality(interests) <= 10 and char_length(array_to_string(interests,',')) <= 300),
  bio text not null default '' check (char_length(bio) <= 160),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.user_consents (
  user_id uuid not null references auth.users(id) on delete cascade,
  terms_version text not null check (char_length(terms_version) <= 20),
  age_confirmed boolean not null check (age_confirmed),
  accepted_at timestamptz not null default now(),
  primary key (user_id, terms_version)
);
alter table public.profiles enable row level security;
alter table public.user_consents enable row level security;

revoke all on public.profiles, public.user_consents from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (username, country, languages, interests, bio, is_public, updated_at) on public.profiles to authenticated;
grant select on public.user_consents to authenticated;
grant insert (user_id, terms_version, age_confirmed) on public.user_consents to authenticated;

create policy "read own or public" on public.profiles for select to authenticated using (id = (select auth.uid()) or is_public);
create policy "update own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "read own consent" on public.user_consents for select to authenticated using (user_id = (select auth.uid()));
create policy "add own consent" on public.user_consents for insert to authenticated with check (user_id = (select auth.uid()));

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
