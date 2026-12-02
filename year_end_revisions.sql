begin;

create schema year_end_2026;
revoke all on schema year_end_2026 from public, anon, authenticated;

create table year_end_2026.revisions (
  version bigint primary key,
  editor_name text not null,
  saved_at timestamptz not null default now(),
  changes jsonb not null,
  state jsonb not null
);
alter table year_end_2026.revisions enable row level security;
revoke all on year_end_2026.revisions from public, anon, authenticated;

create function public.year_end_2026_read() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select jsonb_build_object('version', version, 'state', state)
    from year_end_2026.revisions order by version desc limit 1
  ), '{"version":0,"state":{}}'::jsonb)
$$;

create function public.year_end_2026_save(base_version bigint, editor text, delta jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  current_version bigint;
  current_state jsonb;
  clean_name text := regexp_replace(editor, '^[[:space:]]+|[[:space:]]+$', '', 'g');
begin
  if clean_name is null or length(clean_name) not between 1 and 60
     or base_version is null or base_version < 0
     or jsonb_typeof(delta) is distinct from 'object' or delta = '{}'::jsonb
     or octet_length(delta::text) > 500000 then
    raise exception 'Invalid year-end revision' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_each(delta) as field
    where field.key !~ '^(activity/20[0-9]{2}-[0-9]{2}-[0-9]{2}/[1-7]/(description|school|personal)|rule/(bottle|curling|bounce|rolling|cham|rps)/(title|goal|note|video|teams|record|methodText|operationsText|label[0-3]|fact[0-3]|step[0-5]|common[0-4])|prize/[01]/order|prize/(0/([0-9]|1[01])|1/([0-9]|1[0-6])|[01]/n[0-9a-f]{20})/([0-4]|row))$'
       or (field.key like 'prize/%/order' and field.value #>> '{}' !~ '^(([0-9]{1,2}|n[0-9a-f]{20})(,([0-9]{1,2}|n[0-9a-f]{20}))*)? and field.value #>> '{}' not in ('추가됨','삭제됨'))
       or jsonb_typeof(field.value) <> 'string'
       or length(field.value #>> '{}') > 16000) then
    raise exception 'Invalid year-end field' using errcode = '22023';
  end if;
  lock table year_end_2026.revisions in exclusive mode;
  select version, state into current_version, current_state
    from year_end_2026.revisions order by version desc limit 1;
  current_version := coalesce(current_version, 0);
  current_state := coalesce(current_state, '{}'::jsonb);
  if base_version <> current_version then
    raise exception 'year_end_version_conflict' using errcode = '40001';
  end if;
  insert into year_end_2026.revisions(version, editor_name, changes, state)
    values(current_version + 1, clean_name, delta, current_state || delta);
  return jsonb_build_object('version', current_version + 1);
end;
$$;

revoke all on function public.year_end_2026_read(), public.year_end_2026_save(bigint,text,jsonb) from public;
grant execute on function public.year_end_2026_read(), public.year_end_2026_save(bigint,text,jsonb) to anon, authenticated;
notify pgrst, 'reload schema';
commit;
)
       or (field.key like 'prize/%/row' and field.value #>> '{}' not in ('추가됨','삭제됨'))
       or jsonb_typeof(field.value) <> 'string'
       or length(field.value #>> '{}') > 16000) then
    raise exception 'Invalid year-end field' using errcode = '22023';
  end if;
  lock table year_end_2026.revisions in exclusive mode;
  select version, state into current_version, current_state
    from year_end_2026.revisions order by version desc limit 1;
  current_version := coalesce(current_version, 0);
  current_state := coalesce(current_state, '{}'::jsonb);
  if base_version <> current_version then
    raise exception 'year_end_version_conflict' using errcode = '40001';
  end if;
  insert into year_end_2026.revisions(version, editor_name, changes, state)
    values(current_version + 1, clean_name, delta, current_state || delta);
  return jsonb_build_object('version', current_version + 1);
end;
$$;

revoke all on function public.year_end_2026_read(), public.year_end_2026_save(bigint,text,jsonb) from public;
grant execute on function public.year_end_2026_read(), public.year_end_2026_save(bigint,text,jsonb) to anon, authenticated;
notify pgrst, 'reload schema';
commit;
