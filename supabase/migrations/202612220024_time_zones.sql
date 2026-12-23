create function public.platform_valid_time_zone(value text) returns boolean language sql stable set search_path=pg_catalog as $$
 select value is not null and length(value)<=80 and exists(select from pg_timezone_names where name=value);
$$;
revoke all on function public.platform_valid_time_zone(text) from public,anon,authenticated;
grant execute on function public.platform_valid_time_zone(text) to service_role;

-- Completed installations gain a default; pending setup payloads retain their exact fingerprint.
update public.platform_installation set settings=settings||'{"timeZone":"Europe/Warsaw"}',revision=revision+1 where installed_at is not null and not settings ? 'timeZone';
create function public.platform_validate_time_zone() returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
begin
 if new.installed_at is not null and not new.settings ? 'timeZone' then new.settings=new.settings||'{"timeZone":"Europe/Warsaw"}'; end if;
 if new.settings ? 'timeZone' and (jsonb_typeof(new.settings->'timeZone') is distinct from 'string' or not public.platform_valid_time_zone(new.settings->>'timeZone')) then raise exception 'Invalid installation timezone'; end if;
 return new;
end $$;
create trigger platform_validate_time_zone before insert or update on public.platform_installation for each row execute function public.platform_validate_time_zone();

-- Add only provenance. Existing UTC dates, revisions, bookings and consent are untouched.
update public.church_calendar_events set draft=draft||'{"timeZone":"Europe/Warsaw"}' where not draft ? 'timeZone';
alter table public.church_calendar_occurrences add column time_zone text not null default 'Europe/Warsaw' check(public.platform_valid_time_zone(time_zone));
create function public.church_calendar_capture_time_zone() returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
declare chosen text;
begin
 if tg_op='UPDATE' then
  chosen=old.draft->>'timeZone';
  if new.draft ? 'timeZone' and new.draft->>'timeZone' is distinct from chosen then raise exception 'Event timezone is immutable'; end if;
 else
  select settings->>'timeZone' into chosen from public.platform_installation where singleton;
  chosen=coalesce(new.draft->>'timeZone',chosen,'Europe/Warsaw');
 end if;
 if not public.platform_valid_time_zone(chosen) then raise exception 'Invalid event timezone'; end if;
 new.draft=new.draft||jsonb_build_object('timeZone',chosen);
 return new;
end $$;
create trigger church_calendar_capture_time_zone before insert or update on public.church_calendar_events for each row execute function public.church_calendar_capture_time_zone();
create function public.church_calendar_occurrence_time_zone() returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
begin
 if tg_op='UPDATE' then
  if new.time_zone is distinct from old.time_zone then raise exception 'Occurrence timezone is immutable'; end if;
 else
  select draft->>'timeZone' into strict new.time_zone from public.church_calendar_events where id=new.event_id;
 end if;
 return new;
end $$;
create trigger church_calendar_occurrence_time_zone before insert or update of time_zone on public.church_calendar_occurrences for each row execute function public.church_calendar_occurrence_time_zone();
revoke all on function public.platform_validate_time_zone(),public.church_calendar_capture_time_zone(),public.church_calendar_occurrence_time_zone() from public,anon,authenticated;
grant execute on function public.platform_validate_time_zone(),public.church_calendar_capture_time_zone(),public.church_calendar_occurrence_time_zone() to service_role;
notify pgrst,'reload schema';

create or replace function public.read_church_participant_data(p_mode text,p_cursor uuid,p_occurrence uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare config public.church_rsvp_retention; result jsonb;
begin
 if p_mode is null or p_mode not in ('all','expired') then raise exception 'Invalid mode'; end if;
 select * into strict config from public.church_rsvp_retention where id='site' for share;
 select coalesce(jsonb_agg(to_jsonb(page) order by page.id),'[]'::jsonb) into result from (
  select r.id,r.occurrence_id,r.contact,r.created_at,r.cancelled_at,r.first_name,r.last_name,r.phone,
   r.consent_policy_version,r.consent_settings_revision,r.consent_confirmed_at,r.consent_locale,r.consent_text_locale,r.consent_policy_locale,r.consent_text,
   o.title,o.content_locale,o.translations,o.starts_at,o.ends_at,o.time_zone,
   case when config.days is not null then o.ends_at+config.days*interval '1 day' end as expires_at
  from public.church_calendar_rsvps r join public.church_calendar_occurrences o on o.id=r.occurrence_id
  where (p_cursor is null or r.id>p_cursor) and (p_occurrence is null or r.occurrence_id=p_occurrence)
   and (p_mode='all' or (config.days is not null and o.ends_at+config.days*interval '1 day'<=now()))
  order by r.id limit 51
 ) page;
 return jsonb_build_object('retention',jsonb_build_object('settings',jsonb_build_object('days',config.days),'revision',config.revision),'records',result);
end $$;
notify pgrst,'reload schema';
