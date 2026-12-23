create table if not exists public.news_items (
  id uuid primary key,
  category text not null default 'Aktualność',
  date_label text not null default 'Szkic',
  status text not null check (status in ('Opublikowane', 'Zaplanowane', 'Szkic')),
  audience text not null default 'publiczne' check (audience in ('publiczne', 'zalogowani', 'członkowie')),
  featured boolean not null default true,
  urgent boolean not null default false,
  created_by uuid not null,
  updated_by uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.news_translations (
  news_id uuid not null references public.news_items(id) on delete cascade,
  locale text not null check (locale in ('PL', 'UA', 'EN')),
  title text not null default '',
  excerpt text not null default '',
  translation_status text not null default 'brak' check (translation_status in ('gotowe', 'robocze', 'brak')),
  primary key (news_id, locale)
);

create index if not exists news_items_status_updated_idx on public.news_items(status, updated_at desc);
alter table public.news_items enable row level security;
alter table public.news_translations enable row level security;

create policy "public reads published news" on public.news_items for select using (status = 'Opublikowane' and audience = 'publiczne');
create policy "public reads published translations" on public.news_translations for select using (
  exists (select 1 from public.news_items where id = news_id and status = 'Opublikowane' and audience = 'publiczne')
);
