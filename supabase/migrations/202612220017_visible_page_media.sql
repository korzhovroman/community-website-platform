-- Hidden blocks do not grant public media access; visible copies in any language still do.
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
  where b->'hidden' is distinct from 'true'::jsonb
    and ((b->>'type'='cover' and b->>'imageId'=p_id::text)
     or (b->>'type'='text' and position('src="/api/page-cover/'||p_id::text||'"' in b->>'html')>0))
 );
$$;
revoke all on function public.is_published_page_cover(uuid) from public,anon,authenticated;
grant execute on function public.is_published_page_cover(uuid) to service_role;
notify pgrst,'reload schema';
