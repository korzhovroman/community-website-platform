-- Publishing no longer requires a Polish translation on every installation.
alter table public.weekly_prayers drop constraint weekly_prayer_polish_title;
alter table public.weekly_prayers add constraint weekly_prayer_has_title check (
  coalesce(length(translations->'PL'->>'title'),0) between 1 and 200 or
  coalesce(length(translations->'UA'->>'title'),0) between 1 and 200 or
  coalesce(length(translations->'EN'->>'title'),0) between 1 and 200 or
  coalesce(length(translations->'DE'->>'title'),0) between 1 and 200 or
  coalesce(length(translations->'ES'->>'title'),0) between 1 and 200
);
