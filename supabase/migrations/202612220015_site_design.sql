-- Singleton for a single church installation. Editors and public reads use the server API.
create table if not exists public.church_site_design (
  id text primary key check (id = 'site'),
  draft jsonb not null check (jsonb_typeof(draft) = 'object'),
  published jsonb check (published is null or jsonb_typeof(published) = 'object'),
  revision bigint not null check (revision >= 1),
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.church_site_design enable row level security;
revoke all on table public.church_site_design from public, anon, authenticated;
grant select,insert,update on table public.church_site_design to service_role;
create or replace function public.save_church_site_design(p_design jsonb,p_revision bigint,p_publish boolean,p_actor uuid)
returns jsonb language plpgsql security invoker set search_path = public, pg_temp as $$
declare saved public.church_site_design;
begin
  perform pg_advisory_xact_lock(612220015);
  if p_design is null or jsonb_typeof(p_design) <> 'object' or p_revision is null or p_revision < 0 or p_publish is null or p_actor is null then
    raise exception 'Invalid design save';
  end if;
  if p_revision=0 then
    insert into public.church_site_design(id,draft,published,revision,published_at,updated_by)
    values('site',p_design,case when p_publish then p_design end,1,case when p_publish then now() end,p_actor)
    on conflict(id) do nothing returning * into saved;
  else
    update public.church_site_design set draft=p_design,
      published=case when p_publish then p_design else published end,
      published_at=case when p_publish then now() else published_at end,
      revision=revision+1,updated_at=now(),updated_by=p_actor
    where id='site' and revision=p_revision returning * into saved;
  end if;
  if saved.id is null then return null; end if;
  return jsonb_build_object('draft',saved.draft,'published',saved.published,'revision',saved.revision,'published_at',saved.published_at);
end;
$$;
revoke all on function public.save_church_site_design(jsonb,bigint,boolean,uuid) from public,anon,authenticated;
grant execute on function public.save_church_site_design(jsonb,bigint,boolean,uuid) to service_role;
notify pgrst, 'reload schema';

-- A legacy theme write cannot race the creation of a unified design document.
create or replace function public.save_church_site_theme(p_theme jsonb,p_revision bigint,p_publish boolean,p_actor uuid)
returns jsonb language plpgsql security invoker set search_path = public, pg_temp as $$
declare saved public.church_site_theme;
begin
  perform pg_advisory_xact_lock(612220015);
  if exists(select from public.church_site_design where id='site') then return null; end if;
  if p_theme is null or jsonb_typeof(p_theme) <> 'object' or p_revision is null or p_revision < 0 or p_publish is null or p_actor is null then
    raise exception 'Invalid theme save';
  end if;
  if p_revision=0 then
    insert into public.church_site_theme(id,draft,published,revision,published_at,updated_by)
    values('site',p_theme,case when p_publish then p_theme end,1,case when p_publish then now() end,p_actor)
    on conflict(id) do nothing returning * into saved;
  else
    update public.church_site_theme set draft=p_theme,
      published=case when p_publish then p_theme else published end,
      published_at=case when p_publish then now() else published_at end,
      revision=revision+1,updated_at=now(),updated_by=p_actor
    where id='site' and revision=p_revision returning * into saved;
  end if;
  if saved.id is null then return null; end if;
  return jsonb_build_object('draft',saved.draft,'published',saved.published,'revision',saved.revision,'published_at',saved.published_at);
end;
$$;

notify pgrst, 'reload schema';
