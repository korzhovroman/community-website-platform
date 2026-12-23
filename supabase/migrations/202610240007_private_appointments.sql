create table if not exists public.appointment_hosts (
  id uuid primary key,
  display_name text not null,
  role_label text not null default '',
  description text not null default '',
  booking_url text not null,
  active boolean not null default false,
  sort_order integer not null default 0,
  created_by uuid not null,
  updated_by uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointment_hosts_name_check check (char_length(trim(display_name)) between 2 and 100),
  constraint appointment_hosts_booking_url_check check (booking_url ~ '^https://')
);

create index if not exists appointment_hosts_active_order_idx
  on public.appointment_hosts(active, sort_order, display_name);

alter table public.appointment_hosts enable row level security;

-- No anon/authenticated policy is intentional. The application verifies the Supabase session
-- first and then returns a minimal DTO through its server-side service-role connection.
revoke all on public.appointment_hosts from anon, authenticated;
