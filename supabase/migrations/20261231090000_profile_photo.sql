alter table public.profiles
  add column display_name text check (char_length(display_name) <= 40 and display_name !~* '(admin|moderator|support|twostranger|official)'),
  add column avatar_url text check (avatar_url ~ '^https://(lazpazaemmxyoveycnai\.supabase\.co/storage/v1/object/public/avatars/|lh[0-9]\.googleusercontent\.com/)'),
  add column email_verified boolean not null default false;
grant update (display_name, avatar_url) on public.profiles to authenticated;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
declare pic text := new.raw_user_meta_data->>'avatar_url';
begin
  insert into public.profiles (id, avatar_url) values (new.id, case when pic ~ '^https://lh[0-9]\.googleusercontent\.com/' then pic end);
  return new;
end $$;
update public.profiles p set avatar_url=u.raw_user_meta_data->>'avatar_url' from auth.users u
  where u.id=p.id and u.raw_user_meta_data->>'avatar_url' ~ '^https://lh[0-9]\.googleusercontent\.com/';

create function public.mark_email_verified() returns void language sql security definer set search_path='' as $$
  update public.profiles set email_verified=true where id=auth.uid()
    and exists (select 1 from jsonb_array_elements(coalesce(auth.jwt()->'amr','[]'::jsonb)) a where a->>'method' in ('otp','magiclink')) $$;
revoke execute on function public.mark_email_verified() from public, anon;
grant execute on function public.mark_email_verified() to authenticated;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values ('avatars','avatars',true,524288,array['image/jpeg']);
create policy "own avatar read" on storage.objects for select to authenticated using (bucket_id='avatars' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()));
create policy "own avatar add" on storage.objects for insert to authenticated with check (bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text and not coalesce((auth.jwt()->>'is_anonymous')::boolean,false));
create policy "own avatar delete" on storage.objects for delete to authenticated using (bucket_id='avatars' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_admin()));

create or replace function public.partner_info(sid uuid) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('name', case when p.is_public then coalesce(nullif(p.display_name,''), p.username) end, 'avatar', case when p.is_public then p.avatar_url end, 'bio', case when p.is_public then p.bio end, 'country', p.country, 'languages', p.languages, 'interests', p.interests, 'looking_for', p.looking_for)
  from public.chat_sessions s join public.profiles p on p.id = case when s.a=auth.uid() then s.b else s.a end
  where s.id=sid and s.ended_at is null and auth.uid() in (s.a,s.b) $$;

do $do$
declare def text := pg_get_functiondef('public.admin_control(text,uuid,bigint,text)'::regprocedure);
begin
  execute replace(def, 'elsif act=''dismiss_report''', 'elsif act=''remove_photo'' then update public.profiles set avatar_url=null where id=target;
  elsif act=''dismiss_report''');
  def := pg_get_functiondef('public.admin_overview(text)'::regprocedure);
  execute replace(def, 'u.id, u.email,', 'u.id, u.email, p.avatar_url,');
end $do$;
