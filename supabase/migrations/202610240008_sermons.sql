create table if not exists public.sermons (
  id uuid primary key,
  title text not null check (length(title) between 1 and 200),
  preacher text not null default '',
  preached_on date not null,
  bible_reference text not null default '',
  series text not null default '',
  description text not null default '',
  language text not null default 'PL' check (language in ('PL','UA','EN')),
  status text not null default 'Szkic' check (status in ('Szkic','Opublikowane','Archiwalne')),
  external_audio_url text not null default '',
  audio_path text not null default '',
  created_by uuid,
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_sermon_has_audio check (status <> 'Opublikowane' or (preacher <> '' and (audio_path <> '' or external_audio_url <> '')))
);
create index if not exists sermons_public_date_idx on public.sermons (status, preached_on desc);
alter table public.sermons enable row level security;
revoke all on public.sermons from anon, authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sermons','sermons',false,104857600,array['audio/mpeg'])
on conflict (id) do update set public=false, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
-- No public Storage policies: the audio route checks publication/session on every request.
notify pgrst, 'reload schema';
