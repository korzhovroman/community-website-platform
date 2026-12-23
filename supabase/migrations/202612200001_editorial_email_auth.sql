-- Only the server may grant proof of the password + email-code flow.
create table public.editorial_email_challenges (
  token_hash text primary key check (token_hash ~ '^[a-f0-9]{64}$'),
  user_id uuid not null,
  email text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '5 minutes',
  attempts integer not null default 0 check (attempts between 0 and 5),
  consumed boolean not null default false
);
create index editorial_email_challenges_user_created on public.editorial_email_challenges(user_id,created_at);
create table public.editorial_email_sessions (
  session_id uuid primary key,
  user_id uuid not null,
  expires_at timestamptz not null default now() + interval '8 hours'
);
create table public.editorial_login_limits (
  key text primary key check (key ~ '^[a-f0-9]{64}$'),
  attempts integer not null,
  expires_at timestamptz not null
);
alter table public.editorial_email_challenges enable row level security;
alter table public.editorial_email_sessions enable row level security;
alter table public.editorial_login_limits enable row level security;
revoke all on public.editorial_email_challenges, public.editorial_email_sessions, public.editorial_login_limits from public,anon,authenticated;
grant all on public.editorial_email_challenges, public.editorial_email_sessions, public.editorial_login_limits to service_role;

create function public.editorial_login_reserve(p_key text) returns boolean language plpgsql set search_path = '' as $$
declare n integer;
begin
  delete from public.editorial_login_limits where expires_at <= now();
  insert into public.editorial_login_limits(key,attempts,expires_at) values(p_key,1,now()+interval '15 minutes')
    on conflict(key) do update set attempts=public.editorial_login_limits.attempts+1
    returning attempts into n;
  return n <= 10;
end $$;

create function public.editorial_begin_email_challenge(p_hash text,p_user uuid,p_email text) returns boolean language plpgsql set search_path = '' as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user::text,0));
  delete from public.editorial_email_challenges where created_at < now()-interval '1 day';
  delete from public.editorial_email_sessions where expires_at <= now();
  if exists(select 1 from public.editorial_email_challenges where user_id=p_user and created_at > now()-interval '60 seconds')
     or (select count(*) from public.editorial_email_challenges where user_id=p_user and created_at > now()-interval '15 minutes') >= 3 then return false; end if;
  update public.editorial_email_challenges set consumed=true where user_id=p_user;
  insert into public.editorial_email_challenges(token_hash,user_id,email) values(p_hash,p_user,p_email);
  return true;
end $$;

create function public.editorial_email_attempt(p_hash text) returns jsonb language plpgsql set search_path = '' as $$
declare result jsonb;
begin
  update public.editorial_email_challenges set attempts=attempts+1
    where token_hash=p_hash and expires_at > now() and attempts < 5 and not consumed
    returning jsonb_build_object('userId',user_id,'email',email) into result;
  return result;
end $$;

create function public.editorial_finish_email_challenge(p_hash text,p_user uuid,p_session uuid) returns boolean language plpgsql set search_path = '' as $$
declare found_user uuid;
begin
  update public.editorial_email_challenges set consumed=true
    where token_hash=p_hash and user_id=p_user and expires_at > now() and not consumed and attempts between 1 and 5
    returning user_id into found_user;
  if found_user is null then return false; end if;
  insert into public.editorial_email_sessions(session_id,user_id) values(p_session,p_user);
  return true;
end $$;

create function public.editorial_email_session_valid(p_user uuid,p_session uuid) returns boolean language sql stable set search_path = '' as $$
  select exists(select 1 from public.editorial_email_sessions where user_id=p_user and session_id=p_session and expires_at > now());
$$;

revoke all on function public.editorial_login_reserve(text), public.editorial_begin_email_challenge(text,uuid,text), public.editorial_email_attempt(text), public.editorial_finish_email_challenge(text,uuid,uuid), public.editorial_email_session_valid(uuid,uuid) from public,anon,authenticated;
grant execute on function public.editorial_login_reserve(text), public.editorial_begin_email_challenge(text,uuid,text), public.editorial_email_attempt(text), public.editorial_finish_email_challenge(text,uuid,uuid), public.editorial_email_session_valid(uuid,uuid) to service_role;
