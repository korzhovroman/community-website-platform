create table if not exists public.event_items (
  id uuid primary key,
  slug text not null unique,
  status text not null default 'Szkic' check (status in ('Opublikowane', 'Szkic', 'Archiwalne')),
  audience text not null default 'publiczne' check (audience in ('publiczne', 'zalogowani', 'członkowie')),
  featured boolean not null default true,
  archived boolean not null default false,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location_name text not null default '',
  address text not null default '',
  registration_url text not null default '',
  created_by uuid not null,
  updated_by uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint event_items_dates_check check (ends_at is null or ends_at > starts_at)
);

create table if not exists public.event_translations (
  event_id uuid not null references public.event_items(id) on delete cascade,
  locale text not null check (locale in ('PL', 'UA', 'EN')),
  title text not null default '',
  summary text not null default '',
  description text not null default '',
  translation_status text not null default 'brak' check (translation_status in ('gotowe', 'robocze', 'brak')),
  primary key (event_id, locale)
);

create index if not exists event_items_public_start_idx
  on public.event_items(starts_at)
  where status = 'Opublikowane' and audience = 'publiczne' and archived = false;

alter table public.event_items enable row level security;
alter table public.event_translations enable row level security;

create policy "public reads published events" on public.event_items for select using (
  status = 'Opublikowane' and audience = 'publiczne' and archived = false
);

create policy "public reads published event translations" on public.event_translations for select using (
  exists (
    select 1 from public.event_items
    where id = event_id and status = 'Opublikowane' and audience = 'publiczne' and archived = false
  )
);
