create table public.church_rsvp_attempts (
 action text not null check(action in ('register','cancel','invalid')),
 kind text not null check(kind in ('global','target','client')),
 key_hash text not null check(key_hash ~ '^[0-9a-f]{64}$'),
 hits int not null check(hits between 1 and 241), window_end timestamptz not null,
 primary key(action,kind,key_hash)
);
create index church_rsvp_attempt_expiry_idx on public.church_rsvp_attempts(action,window_end);
alter table public.church_rsvp_attempts enable row level security;
revoke all on public.church_rsvp_attempts from public,anon,authenticated,service_role;
create or replace function public.consume_church_rsvp_attempt(p_action text,p_target text,p_client text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare attempt_time timestamptz; expires timestamptz; blocked_until timestamptz; count_now int; bucket record;
begin
 if p_action is null or p_action not in ('register','cancel','invalid') or (p_target is not null and p_target !~ '^[0-9a-f]{64}$') or (p_client is not null and p_client !~ '^[0-9a-f]{64}$') then raise exception 'Invalid attempt'; end if;
 -- A short, per-action transaction serializes counters across application replicas.
 perform pg_advisory_xact_lock(hashtext('church-rsvp-attempt:'||p_action));
 attempt_time=clock_timestamp();
 delete from public.church_rsvp_attempts where action=p_action and window_end<=attempt_time;
 for bucket in select * from (values
  ('global',repeat('0',64),case p_action when 'register' then 120 when 'cancel' then 240 else 30 end,60),
  ('target',p_target,case p_action when 'register' then 5 else 10 end,600),
  ('client',p_client,case p_action when 'register' then 20 else 30 end,60)
 ) b(kind,key_hash,budget,seconds) loop
  if bucket.key_hash is null then continue; end if;
  if blocked_until is not null then
   select window_end into expires from public.church_rsvp_attempts where action=p_action and kind=bucket.kind and key_hash=bucket.key_hash and hits>=bucket.budget;
   if found then blocked_until=greatest(blocked_until,expires); end if;
   continue;
  end if;
  insert into public.church_rsvp_attempts(action,kind,key_hash,hits,window_end) values(p_action,bucket.kind,bucket.key_hash,1,attempt_time+bucket.seconds*interval '1 second')
   on conflict(action,kind,key_hash) do update set hits=least(church_rsvp_attempts.hits+1,bucket.budget+1)
   returning hits,window_end into count_now,expires;
  if count_now>bucket.budget then blocked_until=expires; end if;
 end loop;
 return jsonb_build_object('allowed',blocked_until is null,'retryAfter',case when blocked_until is null then 0 else greatest(1,ceil(extract(epoch from blocked_until-attempt_time))::int) end);
end $$;
revoke all on function public.consume_church_rsvp_attempt(text,text,text) from public,anon,authenticated;
grant execute on function public.consume_church_rsvp_attempt(text,text,text) to service_role;
notify pgrst,'reload schema';
