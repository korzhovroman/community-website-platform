create table if not exists public.weekly_prayers (
  id uuid primary key,
  starts_on date not null,
  ends_on date not null,
  status text not null default 'Szkic' check (status in ('Szkic','Opublikowane','Archiwalne')),
  translations jsonb not null check (jsonb_typeof(translations) = 'object'),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint weekly_prayer_dates check (ends_on >= starts_on),
  constraint weekly_prayer_polish_title check (coalesce(length(translations->'PL'->>'title'),0) between 1 and 200),
  constraint weekly_prayer_no_overlap exclude using gist (daterange(starts_on, ends_on, '[]') with &&)
    where (status = 'Opublikowane')
);
alter table public.weekly_prayers enable row level security;
revoke all on public.weekly_prayers from anon, authenticated;
grant all on public.weekly_prayers to service_role;
-- A fresh installation starts without published prayer content.
notify pgrst, 'reload schema';
