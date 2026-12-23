-- A published occurrence snapshots the optional cover of its saved event.
alter table public.church_calendar_occurrences add column if not exists cover_id uuid;
create index if not exists church_calendar_occurrences_cover_idx on public.church_calendar_occurrences(cover_id) where cover_id is not null;
create or replace function public.church_calendar_snapshot_cover()
returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
begin
 select (draft->>'coverId')::uuid into new.cover_id from public.church_calendar_events where id=new.event_id;
 return new;
end;
$$;
drop trigger if exists church_calendar_snapshot_cover on public.church_calendar_occurrences;
create trigger church_calendar_snapshot_cover before insert on public.church_calendar_occurrences
 for each row execute function public.church_calendar_snapshot_cover();
revoke all on function public.church_calendar_snapshot_cover() from public,anon,authenticated;
grant execute on function public.church_calendar_snapshot_cover() to service_role;
notify pgrst,'reload schema';
