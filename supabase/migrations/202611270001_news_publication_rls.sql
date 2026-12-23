-- Keep direct PostgREST reads consistent with the public application routes.
-- No content or existing publication dates are modified.
drop policy if exists "public reads published news" on public.news_items;
create policy "public reads published news" on public.news_items for select using (
  status = 'Opublikowane'
  and audience = 'publiczne'
  and not archived
  and (publish_at is null or publish_at <= now())
  and (unpublish_at is null or unpublish_at > now())
);

drop policy if exists "public reads published translations" on public.news_translations;
create policy "public reads published translations" on public.news_translations for select using (
  -- The caller's news_items RLS applies here too: one publication rule for both reads.
  exists (select 1 from public.news_items where id = news_id)
);

notify pgrst, 'reload schema';
