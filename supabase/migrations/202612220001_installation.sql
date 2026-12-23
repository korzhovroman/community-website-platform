-- A dedicated instance has one owner-controlled installation. No public writes.
create table public.platform_installation (
  singleton boolean primary key default true check(singleton),
  attempt uuid not null unique default gen_random_uuid(),
  owner_email text not null,
  settings jsonb not null,
  revision integer not null default 1 check(revision > 0),
  installed_at timestamptz,
  administrator_id uuid references auth.users(id),
  check (jsonb_typeof(settings->'siteLanguages') = 'array'),
  check (settings->>'adminLocale' in ('PL','UA','EN','DE','ES')),
  check (settings->>'defaultLocale' in ('PL','UA','EN','DE','ES')),
  check ((settings->'siteLanguages') ? (settings->>'defaultLocale'))
);
alter table public.platform_installation enable row level security;
revoke all on public.platform_installation from anon, authenticated;
grant all on public.platform_installation to service_role;

create function public.platform_setup_reserve(p_email text, p_settings jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare current public.platform_installation; pending_user uuid;
begin
  perform pg_advisory_xact_lock(128372, 1);
  select * into current from public.platform_installation where singleton;
  if found then
    if current.installed_at is not null then raise exception 'Installation is complete'; end if;
    if current.owner_email <> p_email or current.settings <> p_settings then raise exception 'Resume the pending installation with the same settings'; end if;
  else
    -- Refuse to adopt a database containing pre-existing accounts.
    if exists(select 1 from auth.users) then raise exception 'Use a clean dedicated database'; end if;
    insert into public.platform_installation(owner_email, settings) values(p_email, p_settings) returning * into current;
  end if;
  select id into pending_user from auth.users where email=current.owner_email and raw_app_meta_data->>'platform_setup' = current.attempt::text;
  return jsonb_build_object('attempt', current.attempt, 'pendingUser', pending_user);
end $$;

create function public.platform_setup_complete(p_attempt uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare current public.platform_installation; owner_id uuid;
begin
  perform pg_advisory_xact_lock(128372, 1);
  select * into current from public.platform_installation where singleton for update;
  if not found or current.attempt <> p_attempt then raise exception 'Invalid installation'; end if;
  if current.installed_at is not null then return true; end if;
  select id into owner_id from auth.users where email=current.owner_email and raw_app_meta_data->>'platform_setup'=p_attempt::text;
  if owner_id is null then raise exception 'Pending account missing'; end if;
  update auth.users set raw_app_meta_data=(coalesce(raw_app_meta_data,'{}'::jsonb)-'platform_setup') || '{"church_role":"administrator"}'::jsonb where id=owner_id;
  update public.platform_installation set administrator_id=owner_id, installed_at=now() where singleton;
  return true;
end $$;
revoke all on function public.platform_setup_reserve(text,jsonb), public.platform_setup_complete(uuid) from public, anon, authenticated;
grant execute on function public.platform_setup_reserve(text,jsonb), public.platform_setup_complete(uuid) to service_role;
