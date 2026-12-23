-- Additive: older event content and rollback applications remain compatible.
alter table public.event_items
  add column if not exists image_url text not null default '',
  add column if not exists image_credit text not null default '',
  add column if not exists image_rights_confirmed boolean not null default false;
alter table public.event_translations add column if not exists image_alt text not null default '';

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('event-media','event-media',false,8388608,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "private event media" on storage.objects;
create policy "private event media" on storage.objects as restrictive for all to anon,authenticated
  using (bucket_id <> 'event-media') with check (bucket_id <> 'event-media');

-- Content, image assignment and all translations publish as one transaction.
create or replace function public.save_event_content(p_item jsonb, p_translations jsonb)
returns void language plpgsql security invoker set search_path=public,pg_temp as $$
begin
  if jsonb_typeof(p_item) <> 'object' or jsonb_typeof(p_translations) <> 'array' or jsonb_array_length(p_translations) <> 3
     or (select count(distinct t->>'locale') from jsonb_array_elements(p_translations) t where t->>'locale' in ('PL','UA','EN')) <> 3
     or exists(select 1 from jsonb_array_elements(p_translations) t where t->>'event_id' is distinct from p_item->>'id') then
    raise exception 'Invalid event content';
  end if;
  insert into public.event_items(id,slug,status,audience,featured,archived,starts_at,ends_at,location_name,address,recurrence,recurrence_count,registration_enabled,registration_url,image_url,image_credit,image_rights_confirmed,created_by,updated_by)
  values((p_item->>'id')::uuid,p_item->>'slug',p_item->>'status',p_item->>'audience',(p_item->>'featured')::boolean,(p_item->>'archived')::boolean,(p_item->>'starts_at')::timestamptz,(p_item->>'ends_at')::timestamptz,p_item->>'location_name',p_item->>'address',p_item->>'recurrence',(p_item->>'recurrence_count')::integer,(p_item->>'registration_enabled')::boolean,p_item->>'registration_url',p_item->>'image_url',p_item->>'image_credit',(p_item->>'image_rights_confirmed')::boolean,(p_item->>'created_by')::uuid,(p_item->>'updated_by')::uuid)
  on conflict(id) do update set status=excluded.status,audience=excluded.audience,featured=excluded.featured,archived=excluded.archived,starts_at=excluded.starts_at,ends_at=excluded.ends_at,location_name=excluded.location_name,address=excluded.address,recurrence=excluded.recurrence,recurrence_count=excluded.recurrence_count,registration_enabled=excluded.registration_enabled,registration_url=excluded.registration_url,image_url=excluded.image_url,image_credit=excluded.image_credit,image_rights_confirmed=excluded.image_rights_confirmed,updated_by=excluded.updated_by,updated_at=now();
  insert into public.event_translations(event_id,locale,title,summary,description,image_alt,translation_status)
  select (t->>'event_id')::uuid,t->>'locale',t->>'title',t->>'summary',t->>'description',t->>'image_alt',t->>'translation_status'
  from jsonb_array_elements(p_translations) t
  on conflict(event_id,locale) do update set title=excluded.title,summary=excluded.summary,description=excluded.description,image_alt=excluded.image_alt,translation_status=excluded.translation_status;
end;
$$;
revoke all on function public.save_event_content(jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.save_event_content(jsonb,jsonb) to service_role;
notify pgrst,'reload schema';
