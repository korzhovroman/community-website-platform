-- Application API is the sole access path. Drafts and audit information are never public.
create table if not exists public.homepage_blocks (
  id text primary key check (id in ('hero','facts','sermons','community','events','news','newsletter')),
  draft jsonb not null check (coalesce(jsonb_typeof(draft) = 'object' and draft->>'id' = id, false)),
  published jsonb check (published is null or coalesce(jsonb_typeof(published) = 'object' and published->>'id' = id, false)),
  revision bigint not null default 1 check (revision >= 1),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.homepage_blocks enable row level security;
revoke all on public.homepage_blocks from public, anon, authenticated;
grant all on public.homepage_blocks to service_role;

-- One statement implements compare-and-swap, including concurrent first inserts.
create or replace function public.save_homepage_block(p_block jsonb, p_revision bigint, p_publish boolean, p_actor uuid)
returns jsonb language plpgsql security invoker set search_path = public, pg_temp as $$
declare saved public.homepage_blocks;
begin
  if p_revision is null or p_revision < 0 or p_actor is null or p_publish is null or p_block is null or jsonb_typeof(p_block) <> 'object' then
    raise exception 'Invalid homepage save';
  end if;
  if p_revision = 0 then
    insert into public.homepage_blocks(id,draft,published,revision,published_at,created_by,updated_by)
    values(p_block->>'id',p_block,case when p_publish then p_block else null end,1,case when p_publish then now() else null end,p_actor,p_actor)
    on conflict(id) do nothing returning * into saved;
  else
    update public.homepage_blocks set draft=p_block,
      published=case when p_publish then p_block else published end,
      published_at=case when p_publish then now() else published_at end,
      revision=revision+1, updated_at=now(), updated_by=p_actor
    where id=p_block->>'id' and revision=p_revision returning * into saved;
  end if;
  if saved.id is null then return null; end if;
  return jsonb_build_object('id',saved.id,'draft',saved.draft,'published',saved.published,'revision',saved.revision,'published_at',saved.published_at);
end;
$$;
revoke all on function public.save_homepage_block(jsonb,bigint,boolean,uuid) from public, anon, authenticated;
grant execute on function public.save_homepage_block(jsonb,bigint,boolean,uuid) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('homepage','homepage',false,8388608,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
-- Restrictive policy also protects this bucket if broad permissive storage policies exist.
drop policy if exists "homepage private objects" on storage.objects;
create policy "homepage private objects" on storage.objects as restrictive for all to anon,authenticated
  using (bucket_id <> 'homepage') with check (bucket_id <> 'homepage');
notify pgrst, 'reload schema';
