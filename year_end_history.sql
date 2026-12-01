begin;
create function public.year_end_2026_history(before_version bigint default null)
returns table(version bigint, editor_name text, saved_at timestamptz, field_count bigint)
language sql stable security definer set search_path = '' as $$
  select r.version, r.editor_name, r.saved_at,
         (select count(*) from jsonb_object_keys(r.changes))
  from year_end_2026.revisions r
  where before_version is null or r.version < before_version
  order by r.version desc limit 30
$$;

create function public.year_end_2026_detail(target_version bigint)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_object_agg(c.key, jsonb_build_object('before', p.state -> c.key, 'after', c.value)
    || case when c.key ~ '^rule/[^/]+/(methodText|operationsText)$' and not (coalesce(p.state,'{}') ? c.key)
       then jsonb_build_object('legacy', coalesce((
         select jsonb_object_agg(k,v) from jsonb_each(p.state) as old(k,v)
         where split_part(k,'/',2) = split_part(c.key,'/',2) and k like 'rule/%'
           and case split_part(c.key,'/',3) when 'methodText' then split_part(k,'/',3) ~ '^step[0-9]+$'
               else split_part(k,'/',3) ~ '^(common[0-9]+|record)$' end
       ), '{}'::jsonb)) else '{}'::jsonb end)
  from year_end_2026.revisions r
  left join year_end_2026.revisions p on p.version = r.version - 1
  cross join lateral jsonb_each(r.changes) c
  where r.version = target_version
$$;
revoke all on function public.year_end_2026_history(bigint), public.year_end_2026_detail(bigint) from public;
grant execute on function public.year_end_2026_history(bigint), public.year_end_2026_detail(bigint) to anon, authenticated;
notify pgrst, 'reload schema';
commit;
