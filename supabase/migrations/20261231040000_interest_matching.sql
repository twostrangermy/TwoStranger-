do $do$
declare def text := pg_get_functiondef('public.find_match(text,text,text)'::regprocedure);
begin
  if position('order by random()' in def) = 0 then raise exception 'find_match changed'; end if;
  execute replace(def, 'order by random()', 'order by exists (select 1 from public.profiles x, public.profiles y where x.id=me and y.id=q.user_id and x.interests && y.interests) desc, random()');
end $do$;
