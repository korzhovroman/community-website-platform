-- Extend the existing authenticated, versioned editor to meeting and contact pages.
-- Existing drafts/publications and storage policies stay intact.
alter table public.homepage_blocks drop constraint if exists homepage_blocks_id_check;
alter table public.homepage_blocks add constraint homepage_blocks_id_check check (
  id in ('hero','facts','sermons','community','events','news','newsletter','contact',
    'grupy-biblijne','spotkania-modlitewne','spotkania-mlodziezowe',
    'spotkania-studenckie','klub-dla-dzieci-i-mlodziezy','planszowki')
);
notify pgrst, 'reload schema';
