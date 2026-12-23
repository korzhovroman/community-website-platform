do $$ begin
 if not exists(select from storage.buckets where id='site-media' and public=false) then raise exception 'Apply community_profile migration first'; end if;
end $$;
create policy "page cover objects are server only" on storage.objects
 as restrictive for all to anon,authenticated
 using(not(bucket_id='site-media' and name like 'page-covers/%'))
 with check(not(bucket_id='site-media' and name like 'page-covers/%'));
create function public.is_published_page_cover(p_id uuid) returns boolean
language sql stable security invoker set search_path=public,pg_temp as $$
 select exists(select 1 from public.template_pages p,
 jsonb_array_elements(coalesce(p.published->'blocks','[]'::jsonb)) b
 where (b->>'type'='cover' and b->>'imageId'=p_id::text)
 or (b->>'type'='text' and position('src="/api/page-cover/' || p_id::text || '"' in b->>'html')>0));
$$;
revoke all on function public.is_published_page_cover(uuid) from public,anon,authenticated;
grant execute on function public.is_published_page_cover(uuid) to service_role;
notify pgrst,'reload schema';
