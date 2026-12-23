-- Singleton edited only through the administrator API with optimistic locking.
create table public.site_settings (
  id text primary key check (id = 'google'), settings jsonb not null,
  revision bigint not null default 0 check (revision >= 0),
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
revoke all on public.site_settings from public, anon, authenticated;
grant select, update on public.site_settings to service_role;
insert into public.site_settings (id, settings) values ('google', '{"googleSiteVerification":"","ga4MeasurementId":"","analyticsEnabled":false,"enhancedMeasurementDisabled":false}');
