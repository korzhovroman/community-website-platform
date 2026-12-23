-- Aggregate participation, without names, account IDs or IP addresses.
create table public.weekly_prayer_marks (
  prayer_id uuid not null references public.weekly_prayers(id) on delete cascade,
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  primary key (prayer_id, token_hash)
);
alter table public.weekly_prayer_marks enable row level security;
revoke all on public.weekly_prayer_marks from public, anon, authenticated;
grant all on public.weekly_prayer_marks to service_role;

create function public.set_weekly_prayer_mark(p_id uuid, p_hash text, p_marked boolean)
returns boolean language plpgsql set search_path = public as $$
declare available boolean;
begin
  -- Serialize with archive/delete/date changes and other participation writes.
  select status = 'Opublikowane'
    and (now() at time zone 'Europe/Warsaw')::date between starts_on and ends_on
    into available from public.weekly_prayers where id = p_id for update;
  if p_marked then
    if available is distinct from true then raise exception 'Prayer unavailable' using errcode = 'P0002'; end if;
    insert into public.weekly_prayer_marks values (p_id, p_hash) on conflict do nothing;
  else
    delete from public.weekly_prayer_marks where prayer_id = p_id and token_hash = p_hash;
  end if;
  return p_marked;
end $$;
create function public.weekly_prayer_counts()
returns table (prayer_id uuid, marks bigint) language sql stable set search_path = public as $$
  select prayer_id, count(*) from public.weekly_prayer_marks group by prayer_id
$$;
revoke all on function public.set_weekly_prayer_mark(uuid,text,boolean) from public, anon, authenticated;
revoke all on function public.weekly_prayer_counts() from public, anon, authenticated;
grant execute on function public.set_weekly_prayer_mark(uuid,text,boolean) to service_role;
grant execute on function public.weekly_prayer_counts() to service_role;
notify pgrst, 'reload schema';
