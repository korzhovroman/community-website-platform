-- Existing cards retain their rows, drafts, publications and media.
-- Custom cards use the same administrator-only, revision-checked save RPC.
alter table public.homepage_blocks drop constraint if exists homepage_blocks_id_check;
alter table public.homepage_blocks add constraint homepage_blocks_id_check check (
  id in ('hero','facts','sermons','community','events','news','newsletter','contact','footer','prayer','about','social-news',
    'grupy-biblijne','spotkania-modlitewne','spotkania-mlodziezowe',
    'spotkania-studenckie','klub-dla-dzieci-i-mlodziezy','planszowki')
  or (length(id) <= 80 and id ~ '^gathering-[a-z0-9]+(-[a-z0-9]+)*$')
);
notify pgrst, 'reload schema';
