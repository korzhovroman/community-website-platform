alter table public.sermons
  add column if not exists has_ready_video boolean not null default false;

alter table public.sermons drop constraint if exists published_sermon_has_audio;
alter table public.sermons drop constraint if exists published_sermon_has_recording;
alter table public.sermons add constraint published_sermon_has_recording
  check (status <> 'Opublikowane' or
    (preacher <> '' and (audio_path <> '' or external_audio_url <> '' or has_ready_video)));

notify pgrst, 'reload schema';
