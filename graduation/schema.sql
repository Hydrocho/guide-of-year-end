begin;
create table public.graduation_wishlist (
  id uuid primary key,
  seq bigint generated always as identity,
  version bigint not null default 1,
  item jsonb
);
alter table public.graduation_wishlist enable row level security;
revoke all on public.graduation_wishlist from public, anon, authenticated;

create function public.graduation_sheet(changes jsonb default '[]')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  c jsonb;
  v jsonb;
  k text;
  row_id uuid;
  expected bigint;
begin
  if jsonb_array_length(changes)>500 or octet_length(changes::text)>2000000 then
    raise exception 'size_limit';
  end if;
  if jsonb_array_length(changes)>0 then
    perform pg_advisory_xact_lock(2026121401);
  end if;
  for c in select value from jsonb_array_elements(changes) loop
    row_id := (c->>'id')::uuid;
    expected := (c->>'version')::bigint;
    v := nullif(c->'item','null'::jsonb);
    if v is not null then
      if jsonb_typeof(v)<>'object' or octet_length(v::text)>8000
        or length(btrim(coalesce(v->>'name','')))=0
        or length(v->>'name')>200 or length(v->>'group')>40 or length(v->>'note')>500
        or length(v->>'url')>4096 or (v->>'url'<>'' and v->>'url' !~* '^https?://[^[:space:]]+$')
      then raise exception 'invalid_item'; end if;
      foreach k in array array['name','group','note','url'] loop
        if jsonb_typeof(v->k) is distinct from 'string' then raise exception 'invalid_text'; end if;
      end loop;
      foreach k in array array['price','qty','shipping'] loop
        if jsonb_typeof(v->k) is distinct from 'number' or v->>k !~ '^[0-9]{1,9}$'
        then raise exception 'invalid_number'; end if;
      end loop;
      if (v->>'qty')::int not between 1 and 9999 then raise exception 'invalid_qty'; end if;
    end if;
    if expected=0 and v is not null then
      insert into public.graduation_wishlist(id,item) values(row_id,v) on conflict do nothing;
    else
      update public.graduation_wishlist set version=version+1,item=v
       where id=row_id and version=expected and item is not null;
    end if;
    if not found then raise exception 'row_conflict'; end if;
  end loop;
  if (select count(*) from public.graduation_wishlist where item is not null)>500 then
    raise exception 'size_limit';
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('id',id,'version',version,'item',item) order by seq),'[]')
    from public.graduation_wishlist where item is not null);
end $$;
revoke all on function public.graduation_sheet(jsonb) from public;
grant execute on function public.graduation_sheet(jsonb) to anon, authenticated;
notify pgrst,'reload schema';
commit;
