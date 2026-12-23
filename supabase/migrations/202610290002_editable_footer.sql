-- Shared footer uses the same authenticated drafts, uploads, CAS and publication.
alter table public.homepage_blocks drop constraint if exists homepage_blocks_id_check;
alter table public.homepage_blocks add constraint homepage_blocks_id_check check (
  id in ('hero','facts','sermons','community','events','news','newsletter','contact','footer',
    'grupy-biblijne','spotkania-modlitewne','spotkania-mlodziezowe',
    'spotkania-studenckie','klub-dla-dzieci-i-mlodziezy','planszowki')
);
notify pgrst, 'reload schema';
