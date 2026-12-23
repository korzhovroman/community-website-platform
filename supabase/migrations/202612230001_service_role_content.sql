-- Tables created by postgres do not inherit service_role grants on every self-hosted stack.
-- Browser-role grants and RLS policies remain unchanged.
grant select, insert, update, delete on table
  public.news_items,
  public.news_translations,
  public.news_versions,
  public.event_items,
  public.event_translations,
  public.appointment_hosts,
  public.sermons
  to service_role;
grant usage, select on sequence public.news_versions_id_seq to service_role;
