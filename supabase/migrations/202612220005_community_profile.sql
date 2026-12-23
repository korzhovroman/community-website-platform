-- Profile belongs to one installation; only the application server can read drafts.
create table if not exists public.church_site_profile (
  id text primary key check (id = 'site'),
  draft jsonb not null check (jsonb_typeof(draft) = 'object'),
  published jsonb check (published is null or jsonb_typeof(published) = 'object'),
  revision bigint not null check (revision >= 1),
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.church_site_profile enable row level security;
revoke all on table public.church_site_profile from public, anon, authenticated;
grant select,insert,update on table public.church_site_profile to service_role;
create or replace function public.save_church_site_profile(p_profile jsonb,p_revision bigint,p_publish boolean,p_actor uuid)
returns jsonb language plpgsql security invoker set search_path = public, pg_temp as $$
declare saved public.church_site_profile;
begin
  if p_profile is null or jsonb_typeof(p_profile) <> 'object' or p_revision is null or p_revision < 0 or p_publish is null or p_actor is null then
    raise exception 'Invalid profile save';
  end if;
  if p_revision=0 then
    insert into public.church_site_profile(id,draft,published,revision,published_at,updated_by)
    values('site',p_profile,case when p_publish then p_profile end,1,case when p_publish then now() end,p_actor)
    on conflict(id) do nothing returning * into saved;
  else
    update public.church_site_profile set draft=p_profile,
      published=case when p_publish then p_profile else published end,
      published_at=case when p_publish then now() else published_at end,
      revision=revision+1,updated_at=now(),updated_by=p_actor
    where id='site' and revision=p_revision returning * into saved;
  end if;
  if saved.id is null then return null; end if;
  return jsonb_build_object('draft',saved.draft,'published',saved.published,'revision',saved.revision,'published_at',saved.published_at);
end;
$$;
revoke all on function public.save_church_site_profile(jsonb,bigint,boolean,uuid) from public,anon,authenticated;
grant execute on function public.save_church_site_profile(jsonb,bigint,boolean,uuid) to service_role;
notify pgrst, 'reload schema';

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('site-media','site-media',false,8388608,array['image/webp']) on conflict(id) do nothing;
do $$ begin
 if exists(select from storage.buckets where id='site-media' and public is distinct from false) then raise exception 'site-media must be private'; end if;
 if not exists(select from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='storage' and c.relname='objects' and c.relrowsecurity) then raise exception 'RLS must be enabled on storage.objects'; end if;
end $$;
create policy "profile logos are server only" on storage.objects
 as restrictive for all to anon,authenticated
 using (not (bucket_id='site-media' and name like 'profile-logos/%'))
 with check (not (bucket_id='site-media' and name like 'profile-logos/%'));
