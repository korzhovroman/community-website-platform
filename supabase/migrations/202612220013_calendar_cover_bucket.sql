-- Local/pilot calendar covers reuse the Church Platform private-event bucket convention.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('event-media','event-media',false,8388608,array['image/webp'])
on conflict (id) do nothing;
do $$
begin
 if exists(select from storage.buckets where id='event-media' and public is distinct from false) then
  raise exception 'event-media must be a private bucket for calendar covers';
 end if;
 if not exists(
   select from pg_catalog.pg_class c
   join pg_catalog.pg_namespace s on s.oid=c.relnamespace
   where s.nspname='storage' and c.relname='objects' and c.relrowsecurity
 ) then
  raise exception 'RLS must be enabled on storage.objects for calendar covers';
 end if;
end $$;
drop policy if exists "calendar cover objects are server only" on storage.objects;
create policy "calendar cover objects are server only" on storage.objects
 as restrictive for all to anon,authenticated
 using (not (bucket_id='event-media' and name like 'calendar-covers/%'))
 with check (not (bucket_id='event-media' and name like 'calendar-covers/%'));
