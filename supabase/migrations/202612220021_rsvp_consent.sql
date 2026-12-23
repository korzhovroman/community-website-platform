-- Published policy snapshots are immutable; existing published content is retained.
create table if not exists public.church_privacy_versions (
 id uuid primary key default gen_random_uuid(), document jsonb not null check(jsonb_typeof(document)='object'),
 published_at timestamptz not null default now()
);
alter table public.church_privacy_versions enable row level security;
revoke all on public.church_privacy_versions from public,anon,authenticated,service_role;
grant select,insert on public.church_privacy_versions to service_role;
alter table public.church_site_privacy add column if not exists published_version uuid references public.church_privacy_versions(id) deferrable initially deferred;
do $$ declare policy public.church_site_privacy; version uuid; begin
 for policy in select * from public.church_site_privacy where published is not null and published_version is null for update loop
  insert into public.church_privacy_versions(document,published_at) values(policy.published,coalesce(policy.published_at,now())) returning id into version;
  update public.church_site_privacy set published_version=version where id=policy.id;
 end loop;
end $$;
create or replace function public.church_snapshot_privacy_version() returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
begin
 if new.published is not null and (tg_op='INSERT' or new.published is distinct from old.published or new.published_at is distinct from old.published_at) then
  new.published_version=gen_random_uuid();
 elsif tg_op='UPDATE' then new.published_version=old.published_version;
 end if;
 return new;
end $$;
drop trigger if exists church_snapshot_privacy_version on public.church_site_privacy;
create trigger church_snapshot_privacy_version before insert or update on public.church_site_privacy for each row execute function public.church_snapshot_privacy_version();
create or replace function public.church_store_privacy_version() returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
begin
 if new.published_version is not null and (tg_op='INSERT' or new.published_version is distinct from old.published_version) then
  insert into public.church_privacy_versions(id,document,published_at) values(new.published_version,new.published,coalesce(new.published_at,now()));
 end if;
 return new;
end $$;
drop trigger if exists church_store_privacy_version on public.church_site_privacy;
create trigger church_store_privacy_version after insert or update on public.church_site_privacy for each row execute function public.church_store_privacy_version();
create or replace function public.church_keep_privacy_version() returns trigger language plpgsql set search_path=public,pg_temp as $$
begin raise exception 'Published policy versions are immutable'; end $$;
drop trigger if exists church_keep_privacy_version on public.church_privacy_versions;
create trigger church_keep_privacy_version before update or delete on public.church_privacy_versions for each row execute function public.church_keep_privacy_version();
revoke all on function public.church_snapshot_privacy_version(),public.church_store_privacy_version(),public.church_keep_privacy_version() from public,anon,authenticated;
grant execute on function public.church_snapshot_privacy_version(),public.church_store_privacy_version(),public.church_keep_privacy_version() to service_role;

create table if not exists public.church_rsvp_consent (
 id text primary key check(id='site'), settings jsonb not null check(jsonb_typeof(settings)='object'), revision bigint not null check(revision>=0),
 updated_at timestamptz not null default now(), updated_by uuid references auth.users(id) on delete set null
);
insert into public.church_rsvp_consent(id,settings,revision) values('site','{"enabled":false,"sourceLocale":"PL","texts":{"PL":"","UA":"","EN":"","DE":"","ES":""}}',0) on conflict(id) do nothing;
alter table public.church_rsvp_consent enable row level security;
revoke all on public.church_rsvp_consent from public,anon,authenticated,service_role;
grant select,update on public.church_rsvp_consent to service_role;
create or replace function public.save_church_rsvp_consent(p_settings jsonb,p_revision bigint,p_actor uuid)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare current public.church_rsvp_consent; fallback text;
begin
 if p_settings is null or jsonb_typeof(p_settings)<>'object' or jsonb_typeof(p_settings->'enabled') is distinct from 'boolean' or p_revision is null or p_revision<0 or p_actor is null then raise exception 'Invalid consent settings'; end if;
 select * into current from public.church_rsvp_consent where id='site' for update;
 if not found or current.revision<>p_revision then return null; end if;
 if p_settings->'enabled'='true'::jsonb then
  select settings->>'defaultLocale' into fallback from public.platform_installation where singleton and installed_at is not null for share;
  if fallback is null or nullif(btrim(p_settings->'texts'->>fallback),'') is null then raise exception 'Default consent text required'; end if;
  perform 1 from public.church_site_privacy where id='site' and published is not null and published_version is not null for share;
  if not found then raise exception 'Published policy required'; end if;
 end if;
 update public.church_rsvp_consent set settings=p_settings,revision=revision+1,updated_at=now(),updated_by=p_actor where id='site' returning * into current;
 return jsonb_build_object('settings',current.settings,'revision',current.revision);
end $$;
revoke all on function public.save_church_rsvp_consent(jsonb,bigint,uuid) from public,anon,authenticated;
grant execute on function public.save_church_rsvp_consent(jsonb,bigint,uuid) to service_role;

alter table public.church_calendar_rsvps add column if not exists consent_policy_version uuid references public.church_privacy_versions(id);
alter table public.church_calendar_rsvps add column if not exists consent_settings_revision bigint;
alter table public.church_calendar_rsvps add column if not exists consent_confirmed_at timestamptz;
alter table public.church_calendar_rsvps add column if not exists consent_locale text;
alter table public.church_calendar_rsvps add column if not exists consent_text_locale text;
alter table public.church_calendar_rsvps add column if not exists consent_policy_locale text;
alter table public.church_calendar_rsvps add column if not exists consent_text text;
alter table public.church_calendar_rsvps add constraint church_calendar_consent_complete check (
 (consent_policy_version is null and consent_settings_revision is null and consent_confirmed_at is null and consent_locale is null and consent_text_locale is null and consent_policy_locale is null and consent_text is null)
 or (consent_policy_version is not null and consent_settings_revision is not null and consent_locale is not null and consent_text_locale is not null and consent_policy_locale is not null and consent_text is not null and consent_settings_revision>0 and consent_confirmed_at is not null and consent_locale in ('PL','UA','EN','DE','ES') and consent_text_locale in ('PL','UA','EN','DE','ES') and consent_policy_locale in ('PL','UA','EN','DE','ES') and char_length(consent_text) between 1 and 1000)
);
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
  elsif p_details ? field then return 'invalid_fields'; end if;
 end loop;
 if exists(select from public.church_calendar_rsvps where occurrence_id=p_occurrence and contact=p_contact and cancelled_at is null) then return 'already_registered'; end if;
 if (select count(*) from public.church_calendar_rsvps where occurrence_id=p_occurrence and cancelled_at is null) >= occurrence.capacity then return 'full'; end if;
 if confirmed is not null then confirmed=clock_timestamp(); end if;
 insert into public.church_calendar_rsvps(occurrence_id,contact,token_hash,first_name,last_name,phone,consent_policy_version,consent_settings_revision,consent_confirmed_at,consent_locale,consent_text_locale,consent_policy_locale,consent_text)
 values(p_occurrence,p_contact,p_token_hash,p_details->>'firstName',p_details->>'lastName',p_details->>'phone',case when confirmed is not null then policy.published_version end,case when confirmed is not null then config.revision end,confirmed,case when confirmed is not null then lang end,text_lang,policy_lang,label);
 return 'registered';
end $$;
create or replace function public.register_church_calendar_rsvp_v2(p_occurrence uuid,p_contact text,p_token_hash text,p_details jsonb)
returns text language sql security invoker set search_path=public,pg_temp as $$
 select public.register_church_calendar_rsvp_v3(p_occurrence,p_contact,p_token_hash,p_details,null);
$$;
revoke all on function public.register_church_calendar_rsvp_v3(uuid,text,text,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.register_church_calendar_rsvp_v3(uuid,text,text,jsonb,jsonb) to service_role;
notify pgrst,'reload schema';
