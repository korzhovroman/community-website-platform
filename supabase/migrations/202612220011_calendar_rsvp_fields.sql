-- Published occurrences snapshot the selected RSVP fields; old events keep email only.
alter table public.church_calendar_occurrences add column if not exists rsvp_fields jsonb not null
 default '{"firstName":false,"lastName":false,"phone":false}'::jsonb;
alter table public.church_calendar_rsvps add column if not exists first_name text;
alter table public.church_calendar_rsvps add column if not exists last_name text;
alter table public.church_calendar_rsvps add column if not exists phone text;

create or replace function public.church_calendar_snapshot_rsvp_fields()
returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
declare fields jsonb;
declare field text;
begin
 select draft->'rsvpFields' into fields from public.church_calendar_events where id=new.event_id;
 if not new.rsvp_enabled or fields is null then
  new.rsvp_fields='{"firstName":false,"lastName":false,"phone":false}'::jsonb;
  return new;
 end if;
 if jsonb_typeof(fields)<>'object' or (fields - array['firstName','lastName','phone']) <> '{}'::jsonb then raise exception 'Invalid RSVP field settings'; end if;
 foreach field in array array['firstName','lastName','phone'] loop
  if jsonb_typeof(fields->field) is distinct from 'boolean' then raise exception 'Invalid RSVP field settings'; end if;
 end loop;
 new.rsvp_fields=fields;
 return new;
end;
$$;
drop trigger if exists church_calendar_snapshot_rsvp_fields on public.church_calendar_occurrences;
create trigger church_calendar_snapshot_rsvp_fields before insert on public.church_calendar_occurrences
 for each row execute function public.church_calendar_snapshot_rsvp_fields();

create or replace function public.register_church_calendar_rsvp_v2(p_occurrence uuid,p_contact text,p_token_hash text,p_details jsonb)
returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare occurrence public.church_calendar_occurrences;
declare field text;
declare field_value text;
begin
 if p_contact is null or char_length(p_contact)>254 or p_contact<>lower(btrim(p_contact)) or p_contact !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Invalid contact'; end if;
 if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then raise exception 'Invalid token hash'; end if;
 select * into occurrence from public.church_calendar_occurrences where id=p_occurrence for update;
 if not found or not occurrence.rsvp_enabled or occurrence.starts_at<=now() then return 'closed'; end if;
 if p_details is null or jsonb_typeof(p_details)<>'object' or (p_details - array['firstName','lastName','phone']) <> '{}'::jsonb then return 'invalid_fields'; end if;
 foreach field in array array['firstName','lastName','phone'] loop
  if occurrence.rsvp_fields->field = 'true'::jsonb then
   if jsonb_typeof(p_details->field) is distinct from 'string' then return 'invalid_fields'; end if;
   field_value=p_details->>field;
   if field='phone' then
    if field_value !~ '^\+?[0-9]{7,15}$' then return 'invalid_fields'; end if;
   elsif char_length(field_value) not between 1 and 80 or field_value<>btrim(field_value) or field_value ~ '[[:cntrl:]]' then return 'invalid_fields';
   end if;
  elsif p_details ? field then return 'invalid_fields';
  end if;
 end loop;
 if exists(select from public.church_calendar_rsvps where occurrence_id=p_occurrence and contact=p_contact and cancelled_at is null) then return 'already_registered'; end if;
 if (select count(*) from public.church_calendar_rsvps where occurrence_id=p_occurrence and cancelled_at is null) >= occurrence.capacity then return 'full'; end if;
 insert into public.church_calendar_rsvps(occurrence_id,contact,token_hash,first_name,last_name,phone)
 values(p_occurrence,p_contact,p_token_hash,p_details->>'firstName',p_details->>'lastName',p_details->>'phone');
 return 'registered';
end;
$$;

-- Older clients can still book an email-only event, but cannot bypass a newer form.
create or replace function public.register_church_calendar_rsvp(p_occurrence uuid,p_contact text,p_token_hash text)
returns text language sql security invoker set search_path=public,pg_temp as $$
 select public.register_church_calendar_rsvp_v2(p_occurrence,p_contact,p_token_hash,'{}'::jsonb);
$$;
revoke all on function public.church_calendar_snapshot_rsvp_fields(),public.register_church_calendar_rsvp_v2(uuid,text,text,jsonb),public.register_church_calendar_rsvp(uuid,text,text) from public,anon,authenticated;
grant execute on function public.church_calendar_snapshot_rsvp_fields(),public.register_church_calendar_rsvp_v2(uuid,text,text,jsonb),public.register_church_calendar_rsvp(uuid,text,text) to service_role;
notify pgrst,'reload schema';
