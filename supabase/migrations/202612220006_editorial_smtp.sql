do $$ begin
 if to_regprocedure('public.editorial_email_session_valid(uuid,uuid)') is null then
  raise exception 'Apply 202612200001_editorial_email_auth.sql before SMTP settings';
 end if;
end $$;
create table public.editorial_smtp (
 id boolean primary key default true check(id),
 revision integer not null default 0,
 config jsonb, secret text,
 enabled boolean not null default false,
 verified_revision integer,
 test_id uuid, test_actor uuid, test_at timestamptz, delivered boolean not null default false,
 attempts integer not null default 0
);
insert into public.editorial_smtp(id) values(true);
alter table public.editorial_smtp enable row level security;
revoke all on public.editorial_smtp from public,anon,authenticated;
grant select,update on public.editorial_smtp to service_role;
create function public.editorial_smtp_change(p_action text,p_revision integer,p_actor uuid,p_data jsonb default '{}')
returns jsonb language plpgsql set search_path=public,pg_temp as $$
declare s public.editorial_smtp;
begin
 select * into s from public.editorial_smtp where id for update;
 if s.revision<>p_revision then return null; end if;
 case p_action
 when 'save' then
  update public.editorial_email_challenges set consumed=true where not consumed;
  delete from public.editorial_email_sessions where user_id is not null;
  update public.editorial_smtp set config=p_data->'config',secret=p_data->>'secret',revision=revision+1,
   enabled=false,verified_revision=null,test_id=null,delivered=false,attempts=0 where id returning * into s;
 when 'test' then
  if s.config is null or (s.test_at is not null and s.test_at>now()-interval '60 seconds') then return null; end if;
  update public.editorial_smtp set test_id=gen_random_uuid(),test_actor=p_actor,test_at=now(),delivered=false,attempts=0 where id returning * into s;
 when 'sent' then
  if s.test_id::text is distinct from p_data->>'testId' or s.test_actor<>p_actor then return null; end if;
  update public.editorial_smtp set delivered=true where id returning * into s;
 when 'attempt' then
  if s.test_id::text is distinct from p_data->>'testId' or s.test_actor<>p_actor or not s.delivered or s.attempts>=5 or s.test_at<=now()-interval '5 minutes' then return null; end if;
  update public.editorial_smtp set attempts=attempts+1 where id returning * into s;
 when 'verified' then
  if s.test_id::text is distinct from p_data->>'testId' or s.test_actor<>p_actor or not s.delivered or s.attempts<1 or s.attempts>5 or s.test_at<=now()-interval '5 minutes' then return null; end if;
  update public.editorial_smtp set verified_revision=revision, test_id=null where id returning * into s;
 when 'enable' then
  if s.config is null or s.verified_revision is distinct from s.revision then return null; end if;
  -- Consume challenges before deleting proofs to serialize with an in-flight finish.
  update public.editorial_email_challenges set consumed=true where not consumed;
  delete from public.editorial_email_sessions where user_id is not null;
  update public.editorial_smtp set enabled=true where id returning * into s;
 when 'disable' then
  update public.editorial_email_challenges set consumed=true where not consumed;
  delete from public.editorial_email_sessions where user_id is not null;
  update public.editorial_smtp set enabled=false where id returning * into s;
 else raise exception 'Unknown SMTP action';
 end case;
 return to_jsonb(s);
end $$;
revoke all on function public.editorial_smtp_change(text,integer,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.editorial_smtp_change(text,integer,uuid,jsonb) to service_role;
