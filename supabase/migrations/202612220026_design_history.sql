create table public.church_site_design_history (
 version bigint generated always as identity primary key,
 design jsonb not null check(jsonb_typeof(design)='object'),
 revision bigint,
 published_at timestamptz not null
);
alter table public.church_site_design_history enable row level security;
revoke all on public.church_site_design_history from public,anon,authenticated,service_role;
grant select,insert on public.church_site_design_history to service_role;
grant usage,select on sequence public.church_site_design_history_version_seq to service_role;
-- The first archive records the current published snapshot, without claiming its original revision.
insert into public.church_site_design_history(design,revision,published_at)
 select published,null,coalesce(published_at,now()) from public.church_site_design where published is not null;
create function public.church_archive_site_design() returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
begin
 if new.published is not null and (tg_op='INSERT' or new.published is distinct from old.published or new.published_at is distinct from old.published_at) then
  insert into public.church_site_design_history(design,revision,published_at) values(new.published,new.revision,new.published_at);
 end if;
 return new;
end $$;
create trigger church_archive_site_design after insert or update of published,published_at on public.church_site_design for each row execute function public.church_archive_site_design();
create function public.church_keep_design_history() returns trigger language plpgsql set search_path=public,pg_temp as $$
begin raise exception 'Published design history is immutable'; end $$;
create trigger church_keep_design_history before update or delete on public.church_site_design_history for each row execute function public.church_keep_design_history();
revoke all on function public.church_archive_site_design(),public.church_keep_design_history() from public,anon,authenticated;
grant execute on function public.church_archive_site_design(),public.church_keep_design_history() to service_role;
notify pgrst,'reload schema';
