-- Read-only pagination; existing event dates, revisions, bookings and consent are untouched.
create index if not exists church_calendar_occurrences_page_idx on public.church_calendar_occurrences(starts_at,id);
create index if not exists church_calendar_occurrences_end_idx on public.church_calendar_occurrences(ends_at);
create index if not exists church_calendar_occurrences_month_idx on public.church_calendar_occurrences(date_trunc('month',starts_at at time zone time_zone),starts_at,id);

create or replace function public.calendar_public_page(p_since timestamptz,p_month date default null,p_day date default null,p_after_start timestamptz default null,p_after_id uuid default null)
returns setof public.church_calendar_occurrences language sql stable security invoker set search_path=public as $$
 select o.* from public.church_calendar_occurrences o
 where o.ends_at>=p_since
 and (p_month is null or date_trunc('month',o.starts_at at time zone o.time_zone)=p_month::timestamp)
 and (p_day is null or (o.starts_at at time zone o.time_zone)::date=p_day)
 and (p_after_start is null or (o.starts_at,o.id)>(p_after_start,p_after_id))
 order by o.starts_at,o.id limit 101;
$$;
create or replace function public.calendar_public_days(p_since timestamptz,p_month date)
returns table(day date,count bigint) language sql stable security invoker set search_path=public as $$
 select (o.starts_at at time zone o.time_zone)::date,count(*)
 from public.church_calendar_occurrences o
 where o.ends_at>=p_since and date_trunc('month',o.starts_at at time zone o.time_zone)=p_month::timestamp
 group by 1 order by 1;
$$;
revoke all on function public.calendar_public_page(timestamptz,date,date,timestamptz,uuid) from public,anon,authenticated;
revoke all on function public.calendar_public_days(timestamptz,date) from public,anon,authenticated;
grant execute on function public.calendar_public_page(timestamptz,date,date,timestamptz,uuid) to service_role;
grant execute on function public.calendar_public_days(timestamptz,date) to service_role;
