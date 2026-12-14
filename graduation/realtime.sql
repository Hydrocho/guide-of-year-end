-- Run after schema.sql. Changes are published only for the public purchase sheet.
begin;
grant select on public.graduation_wishlist to anon, authenticated;
create policy graduation_read on public.graduation_wishlist
  for select to anon, authenticated using (true);
alter publication supabase_realtime add table public.graduation_wishlist;

-- graduation_sheet takes an advisory lock before changing any rows.
create function public.graduation_check_duplicate() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.item is not null and exists (
    select 1 from public.graduation_wishlist where item=new.item and id<>new.id
  ) then
    raise exception 'duplicate_item';
  end if;
  return new;
end $$;
create trigger graduation_check_duplicate before insert or update on public.graduation_wishlist
  for each row execute function public.graduation_check_duplicate();
commit;
