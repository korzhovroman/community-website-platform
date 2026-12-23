alter table public.event_items
  add column if not exists registration_enabled boolean not null default false;

update public.event_items
set registration_enabled = true
where registration_url <> '' and registration_enabled = false;
