update storage.buckets set public = false where id = 'news';

drop policy if exists "news private objects" on storage.objects;
create policy "news private objects" on storage.objects as restrictive for all to anon, authenticated
  using (bucket_id <> 'news') with check (bucket_id <> 'news');
