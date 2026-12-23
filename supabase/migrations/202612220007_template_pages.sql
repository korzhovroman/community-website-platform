create table public.template_pages (
 slug text primary key check (char_length(slug) <= 72 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 draft jsonb not null check (jsonb_typeof(draft) = 'object'),
 published jsonb check (jsonb_typeof(published) = 'object'),
 revision integer not null check (revision > 0),
 edited_at timestamptz not null default now(),
 edited_by uuid not null,
 published_at timestamptz
);
alter table public.template_pages enable row level security;
revoke all on table public.template_pages from public, anon, authenticated;
grant select,insert,update on table public.template_pages to service_role;

create function public.save_template_page(
 p_slug text, p_page jsonb, p_revision integer, p_publish boolean, p_editor uuid
) returns table(slug text,draft jsonb,published jsonb,revision integer)
language plpgsql security invoker set search_path = '' as $$
begin
 if p_revision = 0 then
  return query insert into public.template_pages as t
    (slug,draft,published,revision,edited_by,published_at)
    values(p_slug,p_page,case when p_publish then p_page else null end,1,p_editor,
      case when p_publish then now() else null end)
    on conflict on constraint template_pages_pkey do nothing
    returning t.slug,t.draft,t.published,t.revision;
 else
  return query update public.template_pages as t
    set draft=p_page,published=case when p_publish then p_page else t.published end,
      revision=t.revision+1,edited_by=p_editor,edited_at=now(),
      published_at=case when p_publish then now() else t.published_at end
    where t.slug=p_slug and t.revision=p_revision
    returning t.slug,t.draft,t.published,t.revision;
 end if;
end;
$$;
revoke all on function public.save_template_page(text,jsonb,integer,boolean,uuid) from public, anon, authenticated;
grant execute on function public.save_template_page(text,jsonb,integer,boolean,uuid) to service_role;
