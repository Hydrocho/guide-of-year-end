-- Run after access.sql. Preserve the private RPC's grants and existing rows.
begin;
do $$
declare
  source text := pg_get_functiondef('public.graduation_sheet(jsonb)'::regprocedure);
begin
  if strpos(source, 'octet_length(v::text)>8000')=0 or strpos(source, 'length(v->>''url'')>4096')=0 then
    raise exception 'unexpected_graduation_sheet_version';
  end if;
  source := replace(source,'octet_length(v::text)>8000','octet_length((v - ''url'')::text)>8000');
  source := replace(source,'length(v->>''url'')>4096','length(v->>''url'')>65536');
  execute source;
end $$;

create or replace function public.graduation_check_duplicate() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.item is null then return new; end if;
  if not (new.item ? 'submitted') then
    -- Older clients editing the product cannot reset its submission state.
    new.item := new.item || jsonb_build_object('submitted',coalesce(old.item->'submitted','false'::jsonb));
  elsif jsonb_typeof(new.item->'submitted') <> 'boolean' then
    raise exception 'invalid_submission';
  end if;
  if exists (
    select 1 from public.graduation_wishlist
    where id<>new.id and (item - 'submitted')=(new.item - 'submitted')
  ) then raise exception 'duplicate_item'; end if;
  return new;
end $$;

-- Direct links allow public use through the version-checked RPC only.
create or replace function public.graduation_public_sheet(changes jsonb default '[]',changed_id uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if changed_id is not null then
    return (select jsonb_build_object('id',id,'version',version,'item',item)
      from public.graduation_wishlist where id=changed_id);
  end if;
  return public.graduation_sheet(changes);
end $$;
revoke all on function public.graduation_public_sheet(jsonb,uuid) from public;
grant execute on function public.graduation_public_sheet(jsonb,uuid) to anon, authenticated;
notify pgrst,'reload schema';
commit;
