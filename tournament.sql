begin;
-- Keep the original endpoint available for older pages.
create or replace function public.year_end_2026_names(room integer)
returns table(name text)
language sql stable security definer set search_path = '' as $$
  select trim(s.student_name)
  from public.student_accounts s
  where room between 1 and 10
    and s.student_number::text ~ '^3[0-9]{4}$'
    and left(s.student_number::text,3) = (300 + room)::text
  order by trim(s.student_name);
$$;
revoke all on function public.year_end_2026_names(integer) from public;
grant execute on function public.year_end_2026_names(integer) to anon, authenticated;

-- Preserve gaps in attendance numbers without returning full student IDs.
create or replace function public.year_end_2026_participants(room integer)
returns table(num integer, name text)
language sql stable security definer set search_path = '' as $$
  select right(s.student_number::text,2)::integer, trim(s.student_name)
  from public.student_accounts s
  where room between 1 and 10
    and s.student_number::text ~ '^3[0-9]{4}$'
    and left(s.student_number::text,3) = (300 + room)::text
  order by 1;
$$;
revoke all on function public.year_end_2026_participants(integer) from public;
grant execute on function public.year_end_2026_participants(integer) to anon, authenticated;
commit;
