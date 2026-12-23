create table if not exists public.church_calendar_events (
 id uuid primary key default gen_random_uuid(), draft jsonb not null check(jsonb_typeof(draft)='object'),
 revision bigint not null check(revision>=1), published_at timestamptz, updated_by uuid references auth.users(id) on delete set null
);
create table if not exists public.church_calendar_occurrences (
 id uuid primary key default gen_random_uuid(), event_id uuid not null references public.church_calendar_events(id),
 title text not null, description text not null, location text not null,
 starts_at timestamptz not null, ends_at timestamptz not null check(ends_at>starts_at),
 rsvp_enabled boolean not null, capacity int check((rsvp_enabled and capacity is not null and capacity between 1 and 200) or (not rsvp_enabled and capacity is null)),
 unique(event_id,starts_at)
);
create index if not exists church_calendar_occurrences_start_idx on public.church_calendar_occurrences(starts_at);
create table if not exists public.church_calendar_rsvps (
 id uuid primary key default gen_random_uuid(), occurrence_id uuid not null references public.church_calendar_occurrences(id),
 contact text not null check(char_length(contact) between 3 and 254 and contact=lower(btrim(contact))),
 token_hash text not null unique check(token_hash ~ '^[0-9a-f]{64}$'),
 created_at timestamptz not null default now(), cancelled_at timestamptz
);
create unique index if not exists church_calendar_active_rsvps_idx on public.church_calendar_rsvps(occurrence_id,contact) where cancelled_at is null;
alter table public.church_calendar_events enable row level security;
alter table public.church_calendar_occurrences enable row level security;
alter table public.church_calendar_rsvps enable row level security;
revoke all on public.church_calendar_events,public.church_calendar_occurrences,public.church_calendar_rsvps from public,anon,authenticated;
grant select,insert,update on public.church_calendar_events,public.church_calendar_occurrences,public.church_calendar_rsvps to service_role;
create or replace function public.save_church_calendar_event(p_id uuid,p_revision bigint,p_event jsonb,p_occurrences jsonb,p_publish boolean,p_actor uuid)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare saved public.church_calendar_events;
begin
 if p_revision is null or p_revision<0 or p_publish is null or p_actor is null or p_event is null or jsonb_typeof(p_event)<>'object'
  or p_occurrences is null or jsonb_typeof(p_occurrences)<>'array' then raise exception 'Invalid calendar save'; end if;
 if jsonb_array_length(p_occurrences) not between 1 and 52 then raise exception 'Invalid occurrence count'; end if;
 if p_id is null and p_revision=0 then
  insert into public.church_calendar_events(draft,revision,published_at,updated_by)
  values(p_event,1,case when p_publish then now() end,p_actor) returning * into saved;
 elsif p_id is not null and p_revision>0 then
  update public.church_calendar_events set draft=p_event,revision=revision+1,updated_by=p_actor,published_at=case when p_publish then now() end
  where id=p_id and revision=p_revision and published_at is null returning * into saved;
 end if;
 if saved.id is null then return null; end if;
 if p_publish then
  insert into public.church_calendar_occurrences(event_id,title,description,location,starts_at,ends_at,rsvp_enabled,capacity)
  select saved.id,p_event->>'title',p_event->>'description',p_event->>'location',x."startsAt",x."endsAt",
   (p_event->>'rsvpEnabled')::boolean,(p_event->>'capacity')::int
  from jsonb_to_recordset(p_occurrences) x("startsAt" timestamptz,"endsAt" timestamptz);
 end if;
 return jsonb_build_object('id',saved.id,'draft',saved.draft,'revision',saved.revision,'published_at',saved.published_at);
end;
$$;
create or replace function public.register_church_calendar_rsvp(p_occurrence uuid,p_contact text,p_token_hash text)
returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare occurrence public.church_calendar_occurrences;
begin
 if p_contact is null or char_length(p_contact)>254 or p_contact<>lower(btrim(p_contact)) or p_contact !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Invalid contact'; end if;
 if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then raise exception 'Invalid token hash'; end if;
 select * into occurrence from public.church_calendar_occurrences where id=p_occurrence for update;
 if not found or not occurrence.rsvp_enabled or occurrence.starts_at<=now() then return 'closed'; end if;
 if exists(select from public.church_calendar_rsvps where occurrence_id=p_occurrence and contact=p_contact and cancelled_at is null) then return 'already_registered'; end if;
 if (select count(*) from public.church_calendar_rsvps where occurrence_id=p_occurrence and cancelled_at is null) >= occurrence.capacity then return 'full'; end if;
 insert into public.church_calendar_rsvps(occurrence_id,contact,token_hash) values(p_occurrence,p_contact,p_token_hash);
 return 'registered';
end;
$$;
create or replace function public.cancel_church_calendar_rsvp(p_token_hash text)
returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare occ uuid;
begin
 if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then return 'not_found'; end if;
 select occurrence_id into occ from public.church_calendar_rsvps where token_hash=p_token_hash and cancelled_at is null;
 if not found then return 'not_found'; end if;
 perform 1 from public.church_calendar_occurrences where id=occ for update;
 update public.church_calendar_rsvps set cancelled_at=now() where token_hash=p_token_hash and occurrence_id=occ and cancelled_at is null;
 if found then return 'cancelled'; else return 'not_found'; end if;
end;
$$;
revoke all on function public.save_church_calendar_event(uuid,bigint,jsonb,jsonb,boolean,uuid) from public,anon,authenticated;
revoke all on function public.register_church_calendar_rsvp(uuid,text,text) from public,anon,authenticated;
revoke all on function public.cancel_church_calendar_rsvp(text) from public,anon,authenticated;
grant execute on function public.save_church_calendar_event(uuid,bigint,jsonb,jsonb,boolean,uuid),public.register_church_calendar_rsvp(uuid,text,text),public.cancel_church_calendar_rsvp(text) to service_role;
notify pgrst,'reload schema';
