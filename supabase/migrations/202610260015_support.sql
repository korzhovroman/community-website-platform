-- Additive migration: application API is the only reader/writer.
create table if not exists public.support_documents (
  id text primary key check (id in ('general','homepage') or id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'),
  draft jsonb not null check (jsonb_typeof(draft) = 'object' and draft->>'id' = id),
  published jsonb check (published is null or (jsonb_typeof(published) = 'object' and published->>'id' = id)),
  revision bigint not null default 1 check (revision > 0),
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
create unique index if not exists support_published_slug on public.support_documents ((published->>'slug')) where published is not null and id not in ('general','homepage');
create table if not exists public.support_audit (
  id bigint generated always as identity primary key,
  document_id text not null,
  action text not null,
  before_value jsonb,
  after_value jsonb,
  actor uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.support_assets (
  file text primary key,
  document_id text not null references public.support_documents(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.support_documents enable row level security;
alter table public.support_audit enable row level security;
alter table public.support_assets enable row level security;
revoke all on public.support_documents, public.support_audit, public.support_assets from public, anon, authenticated;
grant all on public.support_documents, public.support_audit, public.support_assets to service_role;
grant usage, select on sequence public.support_audit_id_seq to service_role;

create or replace function public.save_support_document(p_document jsonb, p_revision bigint, p_action text, p_actor uuid, p_author_only boolean)
returns jsonb language plpgsql security invoker set search_path = public, pg_temp as $$
declare current_row public.support_documents; saved public.support_documents; doc_id text := p_document->>'id'; source public.support_documents;
begin
  if p_actor is null or p_revision is null or p_revision < 0 or p_author_only is null or p_action is null or p_action not in ('draft','publish','archive','delete') then raise exception 'Invalid support save'; end if;
  -- Serialize related source/publication changes, including first insert and homepage selection.
  perform pg_advisory_xact_lock(260015);
  select * into current_row from public.support_documents where id=doc_id for update;
  if (current_row.id is null and p_revision <> 0) or (current_row.id is not null and current_row.revision <> p_revision) then return null; end if;
  if p_author_only then
    if doc_id in ('general','homepage') or p_action <> 'draft' then raise exception 'Support permission denied'; end if;
    if coalesce(p_document->'payment','null'::jsonb) <> coalesce(current_row.draft->'payment', '{"recipient":"","address":"","bank":"","account":"","reference":"","blik":"","confirmed":false}'::jsonb)
      or coalesce(p_document->>'projectStatus','') <> coalesce(current_row.draft->>'projectStatus','active')
      or coalesce(p_document->>'publishAt','') <> coalesce(current_row.draft->>'publishAt','')
      or coalesce((p_document->>'pinned')::boolean,false) <> coalesce((current_row.draft->>'pinned')::boolean,false) then raise exception 'Payment or publication fields are administrator only'; end if;
  end if;
  if p_action in ('archive','delete') and doc_id in ('general','homepage') then raise exception 'Permanent support block'; end if;
  if p_action in ('archive','delete') and current_row.id is null then return null; end if;
  if p_action='publish' and doc_id='homepage' and (p_document->>'enabled')::boolean then
    select * into source from public.support_documents where id=p_document->>'sourceId';
    if source.published is null or source.id='homepage' or source.published->>'projectStatus' <> 'active'
      or (coalesce(source.published->>'publishAt','') <> '' and (source.published->>'publishAt')::timestamptz > now()) then raise exception 'Selected support source unavailable'; end if;
  end if;
  if p_action='publish' and doc_id <> 'homepage' and not coalesce((p_document->'payment'->>'confirmed')::boolean,false) then raise exception 'Payment confirmation required'; end if;
  if p_action='delete' then
    delete from public.support_documents where id=doc_id;
    insert into public.support_audit(document_id,action,before_value,actor) values(doc_id,p_action,to_jsonb(current_row),p_actor);
    return jsonb_build_object('deleted',true);
  end if;
  insert into public.support_documents(id,draft,published,revision,published_at,updated_by)
  values(doc_id,p_document,case when p_action='publish' then p_document when p_action='archive' then null else current_row.published end,
    coalesce(current_row.revision,0)+1,case when p_action='publish' then now() when p_action='archive' then null else current_row.published_at end,p_actor)
  on conflict(id) do update set draft=excluded.draft,published=excluded.published,revision=excluded.revision,published_at=excluded.published_at,updated_at=now(),updated_by=p_actor
  returning * into saved;
  insert into public.support_audit(document_id,action,before_value,after_value,actor) values(doc_id,p_action,to_jsonb(current_row),to_jsonb(saved),p_actor);
  return jsonb_build_object('id',saved.id,'draft',saved.draft,'published',saved.published,'revision',saved.revision,'published_at',saved.published_at);
end;
$$;
revoke all on function public.save_support_document(jsonb,bigint,text,uuid,boolean) from public,anon,authenticated;
grant execute on function public.save_support_document(jsonb,bigint,text,uuid,boolean) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('support','support',false,8388608,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "support private objects" on storage.objects;
create policy "support private objects" on storage.objects as restrictive for all to anon,authenticated
using(bucket_id <> 'support') with check(bucket_id <> 'support');
notify pgrst, 'reload schema';
