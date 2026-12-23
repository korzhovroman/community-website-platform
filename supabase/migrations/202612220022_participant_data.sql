create index if not exists church_calendar_rsvp_occurrence_idx on public.church_calendar_rsvps(occurrence_id,id);
create index if not exists church_calendar_occurrence_end_idx on public.church_calendar_occurrences(ends_at);
create table public.church_rsvp_retention (
 id text primary key check(id='site'), days int check(days between 1 and 3650), revision bigint not null default 0 check(revision>=0),
 updated_at timestamptz not null default now(), updated_by uuid references auth.users(id) on delete set null
);
insert into public.church_rsvp_retention(id) values('site');
alter table public.church_rsvp_retention enable row level security;
revoke all on public.church_rsvp_retention from public,anon,authenticated,service_role;
grant select on public.church_rsvp_retention to service_role;
create or replace function public.save_church_rsvp_retention(p_days int,p_revision bigint,p_actor uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare saved public.church_rsvp_retention;
begin
 if p_revision is null or p_revision<0 or p_actor is null or (p_days is not null and p_days not between 1 and 3650) then raise exception 'Invalid retention'; end if;
 update public.church_rsvp_retention set days=p_days,revision=revision+1,updated_at=now(),updated_by=p_actor where id='site' and revision=p_revision returning * into saved;
 if not found then return null; end if;
 return jsonb_build_object('settings',jsonb_build_object('days',saved.days),'revision',saved.revision);
end $$;
create or replace function public.read_church_participant_data(p_mode text,p_cursor uuid,p_occurrence uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare config public.church_rsvp_retention; result jsonb;
begin
 if p_mode is null or p_mode not in ('all','expired') then raise exception 'Invalid mode'; end if;
 select * into strict config from public.church_rsvp_retention where id='site' for share;
 select coalesce(jsonb_agg(to_jsonb(page) order by page.id),'[]'::jsonb) into result from (
  select r.id,r.occurrence_id,r.contact,r.created_at,r.cancelled_at,r.first_name,r.last_name,r.phone,
   r.consent_policy_version,r.consent_settings_revision,r.consent_confirmed_at,r.consent_locale,r.consent_text_locale,r.consent_policy_locale,r.consent_text,
   o.title,o.content_locale,o.translations,o.starts_at,o.ends_at,
   case when config.days is not null then o.ends_at+config.days*interval '1 day' end as expires_at
  from public.church_calendar_rsvps r join public.church_calendar_occurrences o on o.id=r.occurrence_id
  where (p_cursor is null or r.id>p_cursor) and (p_occurrence is null or r.occurrence_id=p_occurrence)
   and (p_mode='all' or (config.days is not null and o.ends_at+config.days*interval '1 day'<=now()))
  order by r.id limit 51
 ) page;
 return jsonb_build_object('retention',jsonb_build_object('settings',jsonb_build_object('days',config.days),'revision',config.revision),'records',result);
end $$;
create or replace function public.delete_church_participant_data(p_ids uuid[],p_mode text,p_revision bigint)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare config public.church_rsvp_retention; affected int;
begin
 if p_ids is null or cardinality(p_ids) not between 1 and 50 or array_position(p_ids,null) is not null or (select count(distinct x) from unnest(p_ids) x)<>cardinality(p_ids) or p_mode is null or p_mode not in ('selected','expired') then raise exception 'Invalid deletion'; end if;
 select * into strict config from public.church_rsvp_retention where id='site' for share;
 if p_revision is null or config.revision<>p_revision then return jsonb_build_object('status','conflict'); end if;
 -- Use the same occurrence locks as booking/cancellation, in stable order for batches.
 perform 1 from public.church_calendar_occurrences where id in (select occurrence_id from public.church_calendar_rsvps where id=any(p_ids)) order by id for update;
 select count(*) into affected from public.church_calendar_rsvps where id=any(p_ids);
 if affected<>cardinality(p_ids) then return jsonb_build_object('status','not_found'); end if;
 if p_mode='expired' and (config.days is null or exists(select from public.church_calendar_rsvps r join public.church_calendar_occurrences o on o.id=r.occurrence_id where r.id=any(p_ids) and o.ends_at+config.days*interval '1 day'>now())) then return jsonb_build_object('status','conflict'); end if;
 delete from public.church_calendar_rsvps where id=any(p_ids);
 get diagnostics affected=row_count;
 return jsonb_build_object('status','deleted','count',affected);
end $$;
revoke all on function public.save_church_rsvp_retention(int,bigint,uuid),public.read_church_participant_data(text,uuid,uuid),public.delete_church_participant_data(uuid[],text,bigint) from public,anon,authenticated;
grant execute on function public.save_church_rsvp_retention(int,bigint,uuid),public.read_church_participant_data(text,uuid,uuid),public.delete_church_participant_data(uuid[],text,bigint) to service_role;
notify pgrst,'reload schema';
