-- Standalone visibility and heading use the existing homepage editor/CAS path.
alter table public.homepage_blocks drop constraint if exists homepage_blocks_id_check;
alter table public.homepage_blocks add constraint homepage_blocks_id_check check (
  id in ('hero','facts','sermons','community','events','news','newsletter','contact','footer','prayer',
    'grupy-biblijne','spotkania-modlitewne','spotkania-mlodziezowe',
    'spotkania-studenckie','klub-dla-dzieci-i-mlodziezy','planszowki')
);

-- Only the current published prayer has a public aggregate; no token data is returned.
create or replace function public.public_weekly_prayer_count(p_id uuid)
returns bigint language sql stable set search_path = public as $$
  select (select count(*) from public.weekly_prayer_marks m where m.prayer_id = p.id)
  from public.weekly_prayers p
  where p.id = p_id and p.status = 'Opublikowane'
    and (now() at time zone 'Europe/Warsaw')::date between p.starts_on and p.ends_on
$$;
revoke all on function public.public_weekly_prayer_count(uuid) from public, anon, authenticated;
grant execute on function public.public_weekly_prayer_count(uuid) to service_role;
notify pgrst, 'reload schema';
