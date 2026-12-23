create or replace function public.update_church_calendar_metadata(p_id uuid,p_revision bigint,p_metadata jsonb,p_actor uuid)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare saved public.church_calendar_events;
declare cover uuid;
begin
 if p_id is null or p_revision is null or p_revision<1 or p_actor is null or jsonb_typeof(p_metadata) is distinct from 'object' then raise exception 'Invalid metadata update'; end if;
 if (p_metadata - array['title','description','location','coverId']) <> '{}'::jsonb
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
  draft=draft || jsonb_build_object('title',p_metadata->>'title','description',p_metadata->>'description','location',p_metadata->>'location','coverId',cover),
  revision=revision+1,updated_by=p_actor
 where id=p_id and revision=p_revision and published_at is not null returning * into saved;
 if not found then return null; end if;
 update public.church_calendar_occurrences set title=saved.draft->>'title',description=saved.draft->>'description',
  location=saved.draft->>'location',cover_id=cover where event_id=p_id;
 if not found then raise exception 'Published calendar occurrences missing'; end if;
 return jsonb_build_object('id',saved.id,'draft',saved.draft,'revision',saved.revision,'published_at',saved.published_at);
end;
$$;
revoke all on function public.update_church_calendar_metadata(uuid,bigint,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.update_church_calendar_metadata(uuid,bigint,jsonb,uuid) to service_role;
notify pgrst,'reload schema';
