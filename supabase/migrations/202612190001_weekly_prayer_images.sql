alter table public.weekly_prayers
  add column if not exists image_url text not null default '',
  add column if not exists image_alt text not null default '',
  add column if not exists image_position text not null default 'left' check (image_position in ('left','right'));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('prayer-media','prayer-media',false,8388608,array['image/webp'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "private prayer media" on storage.objects;
create policy "private prayer media" on storage.objects as restrictive for all to anon,authenticated
  using (bucket_id <> 'prayer-media') with check (bucket_id <> 'prayer-media');
notify pgrst, 'reload schema';
