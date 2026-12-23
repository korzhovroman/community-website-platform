alter table public.event_items
  add column if not exists recurrence text not null default 'none',
  add column if not exists recurrence_count integer not null default 1;

alter table public.event_items
  drop constraint if exists event_items_recurrence_check,
  drop constraint if exists event_items_recurrence_count_check;

alter table public.event_items
  add constraint event_items_recurrence_check check (recurrence in ('none', 'weekly', 'monthly')),
  add constraint event_items_recurrence_count_check check (
    (recurrence = 'none' and recurrence_count = 1)
    or (recurrence <> 'none' and recurrence_count between 2 and 52)
  );
