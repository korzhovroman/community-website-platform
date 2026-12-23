-- Existing dates, bookings, consent and default RSVP settings are preserved.
do $$ declare name text; begin
 for name in select conname from pg_constraint where conrelid='public.church_calendar_occurrences'::regclass and contype='c' and pg_get_constraintdef(oid) like '%rsvp_enabled%' and pg_get_constraintdef(oid) like '%capacity%' loop
  execute format('alter table public.church_calendar_occurrences drop constraint %I',name);
 end loop;
end $$;
alter table public.church_calendar_occurrences add constraint church_calendar_capacity check(capacity is null or capacity between 1 and 200);
alter table public.church_calendar_occurrences add column registration_closed boolean not null default false;

create function public.update_church_calendar_published(p_id uuid,p_revision bigint,p_metadata jsonb,p_registration jsonb,p_actor uuid)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare saved jsonb; current public.church_calendar_events; limit_places int; closed boolean;
begin
 if p_registration is not null then
  if jsonb_typeof(p_registration) is distinct from 'object' or not(p_registration ?& array['closed','capacity'])
   or (p_registration-array['closed','capacity'])<>'{}'::jsonb or jsonb_typeof(p_registration->'closed') is distinct from 'boolean'
   or jsonb_typeof(p_registration->'capacity') not in ('null','number') then raise exception 'Invalid registration settings'; end if;
  if p_registration->>'capacity' is not null and (p_registration->>'capacity') !~ '^[0-9]+$' then raise exception 'Invalid capacity'; end if;
  limit_places=(p_registration->>'capacity')::int;
  if limit_places is not null and limit_places not between 1 and 200 then raise exception 'Invalid capacity'; end if;
  closed=(p_registration->>'closed')::boolean;
 end if;
 -- Use the same occurrence lock order as participant deletion before counting active registrations.
 select * into current from public.church_calendar_events where id=p_id for update;
 if not found or current.published_at is null or current.revision<>p_revision then return null; end if;
 perform 1 from public.church_calendar_occurrences where event_id=p_id order by id for update;
 saved=public.update_church_calendar_metadata(p_id,p_revision,p_metadata,p_actor);
 if saved is null then return null; end if;
 select * into strict current from public.church_calendar_events where id=p_id;
 if p_registration is not null then
  if current.draft->'rsvpEnabled' is distinct from 'true'::jsonb then raise exception 'Registration was not configured'; end if;
  if limit_places is not null and exists(
   select from public.church_calendar_rsvps r join public.church_calendar_occurrences o on o.id=r.occurrence_id
   where o.event_id=p_id and r.cancelled_at is null group by o.id having count(*)>limit_places
  ) then raise exception 'Capacity below active registrations' using errcode='P0002'; end if;
  update public.church_calendar_occurrences set capacity=limit_places,registration_closed=closed where event_id=p_id;
  update public.church_calendar_events set draft=draft||jsonb_build_object('capacity',limit_places,'registrationClosed',closed) where id=p_id returning * into current;
 end if;
 return jsonb_build_object('id',current.id,'draft',current.draft,'revision',current.revision,'published_at',current.published_at);
end $$;
revoke all on function public.update_church_calendar_published(uuid,bigint,jsonb,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.update_church_calendar_published(uuid,bigint,jsonb,jsonb,uuid) to service_role;

create or replace function public.register_church_calendar_rsvp_v3(p_occurrence uuid,p_contact text,p_token_hash text,p_details jsonb,p_consent jsonb)
returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare occurrence public.church_calendar_occurrences; config public.church_rsvp_consent; policy public.church_site_privacy;
declare field text; field_value text; fallback text; chosen text; lang text; text_lang text; policy_lang text; label text; confirmed timestamptz;
begin
 if p_contact is null or char_length(p_contact)>254 or p_contact<>lower(btrim(p_contact)) or p_contact !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Invalid contact'; end if;
 if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then raise exception 'Invalid token hash'; end if;
 -- Shared locks pin the displayed configuration and policy until the place is booked.
 select * into config from public.church_rsvp_consent where id='site' for share;
 if not found then return 'consent_unavailable'; end if;
 if config.settings->'enabled'='true'::jsonb then
  if p_consent is null then return 'consent_required'; end if;
  if jsonb_typeof(p_consent)<>'object' or (p_consent-array['accepted','revision','policyVersion','locale','textLocale','policyLocale'])<>'{}'::jsonb or not (p_consent ?& array['accepted','revision','policyVersion','locale','textLocale','policyLocale']) then return 'consent_required'; end if;
  if p_consent->'accepted' is distinct from 'true'::jsonb then return 'consent_required'; end if;
  if p_consent->>'revision' is distinct from config.revision::text then return 'consent_changed'; end if;
  lang=p_consent->>'locale';
  if lang is null or lang not in ('PL','UA','EN','DE','ES') then return 'consent_required'; end if;
  select settings->>'defaultLocale' into fallback from public.platform_installation where singleton and installed_at is not null for share;
  select * into policy from public.church_site_privacy where id='site' for share;
  if not found or policy.published_version is null or policy.published is null then return 'consent_unavailable'; end if;
  if p_consent->>'policyVersion' is distinct from policy.published_version::text then return 'consent_changed'; end if;
  foreach chosen in array array[lang,fallback,config.settings->>'sourceLocale'] loop
   if text_lang is null and nullif(config.settings->'texts'->>chosen,'') is not null then text_lang=chosen;label=config.settings->'texts'->>chosen; end if;
  end loop;
  foreach chosen in array array[lang,fallback,policy.published->>'sourceLocale'] loop
   if policy_lang is null and nullif(policy.published->'translations'->chosen->>'title','') is not null and nullif(policy.published->'translations'->chosen->>'body','') is not null then policy_lang=chosen; end if;
  end loop;
  if text_lang is null or policy_lang is null then return 'consent_unavailable'; end if;
  if p_consent->>'textLocale' is distinct from text_lang or p_consent->>'policyLocale' is distinct from policy_lang then return 'consent_changed'; end if;
  confirmed=clock_timestamp();
 elsif p_consent is not null then return 'consent_changed';
 end if;
 select * into occurrence from public.church_calendar_occurrences where id=p_occurrence for update;
 if not found or not occurrence.rsvp_enabled or occurrence.registration_closed or occurrence.starts_at<=now() then return 'closed'; end if;
 if p_details is null or jsonb_typeof(p_details)<>'object' or (p_details - array['firstName','lastName','phone']) <> '{}'::jsonb then return 'invalid_fields'; end if;
 foreach field in array array['firstName','lastName','phone'] loop
  if occurrence.rsvp_fields->field = 'true'::jsonb then
   if jsonb_typeof(p_details->field) is distinct from 'string' then return 'invalid_fields'; end if;
   field_value=p_details->>field;
   if field='phone' then
    if field_value !~ '^\+?[0-9]{7,15}$' then return 'invalid_fields'; end if;
   elsif char_length(field_value) not between 1 and 80 or field_value<>btrim(field_value) or field_value ~ '[[:cntrl:]]' then return 'invalid_fields';
   end if;
  elsif p_details ? field then return 'invalid_fields'; end if;
 end loop;
 if exists(select from public.church_calendar_rsvps where occurrence_id=p_occurrence and contact=p_contact and cancelled_at is null) then return 'already_registered'; end if;
 if occurrence.capacity is not null and (select count(*) from public.church_calendar_rsvps where occurrence_id=p_occurrence and cancelled_at is null) >= occurrence.capacity then return 'full'; end if;
 if confirmed is not null then confirmed=clock_timestamp(); end if;
 insert into public.church_calendar_rsvps(occurrence_id,contact,token_hash,first_name,last_name,phone,consent_policy_version,consent_settings_revision,consent_confirmed_at,consent_locale,consent_text_locale,consent_policy_locale,consent_text)
 values(p_occurrence,p_contact,p_token_hash,p_details->>'firstName',p_details->>'lastName',p_details->>'phone',case when confirmed is not null then policy.published_version end,case when confirmed is not null then config.revision end,confirmed,case when confirmed is not null then lang end,text_lang,policy_lang,label);
 return 'registered';
end $$;

create function public.church_calendar_snapshot_registration() returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
begin
 select coalesce((draft->>'registrationClosed')::boolean,false) into new.registration_closed from public.church_calendar_events where id=new.event_id;
 return new;
end $$;
create trigger church_calendar_snapshot_registration before insert on public.church_calendar_occurrences for each row execute function public.church_calendar_snapshot_registration();
revoke all on function public.church_calendar_snapshot_registration() from public,anon,authenticated;
grant execute on function public.church_calendar_snapshot_registration() to service_role;
notify pgrst,'reload schema';
