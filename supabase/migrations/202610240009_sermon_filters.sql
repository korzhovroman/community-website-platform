alter table public.sermons
  add column if not exists topic text not null default '',
  add column if not exists bible_book text not null default '';

notify pgrst, 'reload schema';
