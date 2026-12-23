alter table public.news_versions
  drop constraint if exists news_versions_news_id_fkey;

alter table public.news_versions
  add constraint news_versions_news_id_fkey
  foreign key (news_id) references public.news_items(id) on delete cascade;
