-- Preserve the language of pre-existing documents before the default can change.
do $$
declare source_language text;
begin
 select settings->>'defaultLocale' into source_language from public.platform_installation limit 1;
 source_language:=coalesce(source_language,'PL');
 update public.template_pages set
 draft=case when draft ? 'contentLocale' then draft else draft||jsonb_build_object('contentLocale',source_language,'translations','{}'::jsonb) end,
 published=case when published is null or published ? 'contentLocale' then published else published||jsonb_build_object('contentLocale',source_language,'translations','{}'::jsonb) end;
 update public.church_site_design set
 draft=case when draft ? 'contentLocale' then draft else draft||jsonb_build_object('contentLocale',source_language,'translations','{}'::jsonb) end,
 published=case when published is null or published ? 'contentLocale' then published else published||jsonb_build_object('contentLocale',source_language,'translations','{}'::jsonb) end;
end $$;

create or replace function public.is_published_page_cover(p_id uuid) returns boolean
language sql stable security invoker set search_path=public,pg_temp as $$
 select exists(
  select 1 from public.template_pages p
  cross join lateral (
   select p.published as document
   union all
   select value from jsonb_each(coalesce(p.published->'translations','{}'::jsonb))
  ) copies
  cross join lateral jsonb_array_elements(coalesce(copies.document->'blocks','[]'::jsonb)) b
  where (b->>'type'='cover' and b->>'imageId'=p_id::text)
     or (b->>'type'='text' and position('src="/api/page-cover/'||p_id::text||'"' in b->>'html')>0)
 );
$$;
revoke all on function public.is_published_page_cover(uuid) from public,anon,authenticated;
grant execute on function public.is_published_page_cover(uuid) to service_role;
notify pgrst,'reload schema';
