-- Run after realtime.sql. Only the changed row identifier is public.
begin;
revoke execute on function public.graduation_sheet(jsonb) from public, anon, authenticated;
revoke select on public.graduation_wishlist from anon, authenticated;
drop policy graduation_read on public.graduation_wishlist;
alter publication supabase_realtime drop table public.graduation_wishlist;

create table public.graduation_notice (
  singleton boolean primary key default true check(singleton),
  changed_id uuid not null
);
alter table public.graduation_notice enable row level security;
revoke all on public.graduation_notice from public, anon, authenticated;
grant select on public.graduation_notice to anon, authenticated;
create policy graduation_notice_read on public.graduation_notice for select to anon, authenticated using(true);
alter publication supabase_realtime add table public.graduation_notice;
create function public.notify_graduation_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  insert into public.graduation_notice(changed_id) values (new.id)
  on conflict (singleton) do update set changed_id=excluded.changed_id;
  return new;
end $$;
create trigger notify_graduation_change after insert or update on public.graduation_wishlist
for each row execute function public.notify_graduation_change();

create function public.graduation_access(access_password text,changes jsonb default '[]',changed_id uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if encode(sha256(convert_to(access_password,'UTF8')),'hex') is distinct from
    '23b0cc711cca646227414df7e7acb15e878b93723280f388f33f24b5dab92b0b' then
    raise exception 'invalid_password' using errcode='42501';
  end if;
  if changed_id is not null then
    return (select jsonb_build_object('id',id,'version',version,'item',item)
      from public.graduation_wishlist where id=changed_id);
  end if;
  return public.graduation_sheet(changes);
end $$;
revoke all on function public.graduation_access(text,jsonb,uuid) from public;
grant execute on function public.graduation_access(text,jsonb,uuid) to anon, authenticated;
notify pgrst,'reload schema';
commit;
