-- New friend requests need the current consent and are limited per hour.
create function public.check_friend_request() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if not exists (select 1 from public.user_consents where user_id=new.from_id and terms_version='2027-01-01') then raise exception 'please accept the terms first'; end if;
  if (select count(*) from public.friend_requests where from_id=new.from_id and created_at > now() - interval '1 hour') >= 20 then raise exception 'too many friend requests'; end if;
  return new;
end $$;
revoke execute on function public.check_friend_request() from public, anon, authenticated;
create trigger check_friend_request before insert on public.friend_requests for each row execute function public.check_friend_request();
