alter table public.news_items add column if not exists slug text;
alter table public.news_items add column if not exists publish_at timestamptz;
alter table public.news_items add column if not exists unpublish_at timestamptz;
alter table public.news_items add column if not exists pinned_until timestamptz;
alter table public.news_items add column if not exists urgent_until timestamptz;
alter table public.news_items add column if not exists archived boolean not null default false;
alter table public.news_items add column if not exists image_url text not null default '';
alter table public.news_items add column if not exists image_credit text not null default '';
alter table public.news_items add column if not exists image_rights_confirmed boolean not null default false;

update public.news_items set slug = id::text where slug is null or slug = '';
alter table public.news_items alter column slug set not null;
create unique index if not exists news_items_slug_idx on public.news_items(slug);
create index if not exists news_items_publication_idx on public.news_items(status, audience, publish_at, unpublish_at) where archived = false;

alter table public.news_items drop constraint if exists news_items_status_check;
alter table public.news_items add constraint news_items_status_check check (status in ('Opublikowane', 'Zaplanowane', 'Szkic', 'Archiwalne'));

alter table public.news_translations add column if not exists body text not null default '';
alter table public.news_translations add column if not exists image_alt text not null default '';

create table if not exists public.news_versions (
  id bigint generated always as identity primary key,
  news_id uuid not null references public.news_items(id) on delete restrict,
  changed_by uuid not null,
  changed_at timestamptz not null default now(),
  snapshot jsonb not null
);

create index if not exists news_versions_news_changed_idx on public.news_versions(news_id, changed_at desc);
alter table public.news_versions enable row level security;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('news', 'news', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
