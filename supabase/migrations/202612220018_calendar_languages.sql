-- Stamp legacy content without changing revisions, dates or registrations.
alter table public.church_calendar_occurrences add column content_locale text not null default 'PL';
alter table public.church_calendar_occurrences add column translations jsonb not null default '{}'::jsonb;
do $$
declare source_language text;
begin
 select settings->>'defaultLocale' into source_language from public.platform_installation limit 1;
 source_language:=coalesce(source_language,'PL');
 update public.church_calendar_events set draft=draft||jsonb_build_object('contentLocale',source_language,'translations','{}'::jsonb) where not draft ? 'contentLocale';
 update public.church_calendar_occurrences o set content_locale=e.draft->>'contentLocale' from public.church_calendar_events e where e.id=o.event_id;
end $$;

create or replace function public.church_calendar_validate_languages() returns trigger
language plpgsql security invoker set search_path=public,pg_temp as $$
declare source_language text;
declare language_key text;
declare copy jsonb;
begin
 if tg_op='UPDATE' and old.draft ? 'contentLocale' then
  if new.draft ? 'contentLocale' and new.draft->>'contentLocale' is distinct from old.draft->>'contentLocale' then raise exception 'Source language is immutable'; end if;
  if old.draft->'translations'<>'{}'::jsonb and not new.draft ? 'translations' then raise exception 'Reload translations before saving'; end if;
  source_language:=old.draft->>'contentLocale';
 else
  select settings->>'defaultLocale' into source_language from public.platform_installation limit 1;
  source_language:=coalesce(source_language,'PL');
 end if;
 new.draft:=jsonb_build_object('contentLocale',source_language,'translations','{}'::jsonb)||new.draft;
 if jsonb_typeof(new.draft->'contentLocale') is distinct from 'string' or new.draft->>'contentLocale' not in ('PL','UA','EN','DE','ES') or jsonb_typeof(new.draft->'translations') is distinct from 'object' then raise exception 'Invalid calendar languages'; end if;
 for language_key,copy in select * from jsonb_each(new.draft->'translations') loop
  if language_key not in ('PL','UA','EN','DE','ES') or language_key=new.draft->>'contentLocale'
   or jsonb_typeof(copy) is distinct from 'object' or (copy-array['title','description','location'])<>'{}'::jsonb
   or jsonb_typeof(copy->'title') is distinct from 'string' or char_length(btrim(copy->>'title')) not between 1 and 120
   or jsonb_typeof(copy->'description') is distinct from 'string' or char_length(copy->>'description')>2000
   or jsonb_typeof(copy->'location') is distinct from 'string' or char_length(copy->>'location')>250
   then raise exception 'Invalid calendar translation'; end if;
 end loop;
 return new;
end $$;
create trigger church_calendar_validate_languages before insert or update on public.church_calendar_events for each row execute function public.church_calendar_validate_languages();
create or replace function public.church_calendar_snapshot_languages() returns trigger
language plpgsql security invoker set search_path=public,pg_temp as $$
begin
 select draft->>'contentLocale',draft->'translations' into new.content_locale,new.translations from public.church_calendar_events where id=new.event_id;
 return new;
end $$;
create trigger church_calendar_snapshot_languages before insert on public.church_calendar_occurrences for each row execute function public.church_calendar_snapshot_languages();
revoke all on function public.church_calendar_validate_languages(),public.church_calendar_snapshot_languages() from public,anon,authenticated;
grant execute on function public.church_calendar_validate_languages(),public.church_calendar_snapshot_languages() to service_role;

create or replace function public.update_church_calendar_metadata(p_id uuid,p_revision bigint,p_metadata jsonb,p_actor uuid)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare saved public.church_calendar_events;
declare cover uuid;
begin
 if p_id is null or p_revision is null or p_revision<1 or p_actor is null or jsonb_typeof(p_metadata) is distinct from 'object' then raise exception 'Invalid metadata update'; end if;
 if (p_metadata - array['title','description','location','coverId','contentLocale','translations']) <> '{}'::jsonb
 or jsonb_typeof(p_metadata->'title') is distinct from 'string'
 or char_length(btrim(p_metadata->>'title')) not between 1 and 120
 or jsonb_typeof(p_metadata->'description') is distinct from 'string'
 or char_length(p_metadata->>'description') > 2000
 or jsonb_typeof(p_metadata->'location') is distinct from 'string'
 or char_length(p_metadata->>'location') > 250
 or coalesce(jsonb_typeof(p_metadata->'coverId'),'missing') not in ('null','string')
 then raise exception 'Invalid metadata fields'; end if;
 cover=(p_metadata->>'coverId')::uuid;
 update public.church_calendar_events set
  draft=draft || p_metadata,
  revision=revision+1,updated_by=p_actor
 where id=p_id and revision=p_revision and published_at is not null returning * into saved;
 if not found then return null; end if;
 update public.church_calendar_occurrences set title=saved.draft->>'title',description=saved.draft->>'description',
  location=saved.draft->>'location',cover_id=cover,content_locale=saved.draft->>'contentLocale',translations=saved.draft->'translations' where event_id=p_id;
 if not found then raise exception 'Published calendar occurrences missing'; end if;
 return jsonb_build_object('id',saved.id,'draft',saved.draft,'revision',saved.revision,'published_at',saved.published_at);
end;
$$;
revoke all on function public.update_church_calendar_metadata(uuid,bigint,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.update_church_calendar_metadata(uuid,bigint,jsonb,uuid) to service_role;
notify pgrst,'reload schema';
