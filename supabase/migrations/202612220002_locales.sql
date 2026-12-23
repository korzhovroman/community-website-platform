alter table public.news_translations drop constraint news_translations_locale_check;
alter table public.news_translations add constraint news_translations_locale_check check (locale in ('PL','UA','EN','DE','ES'));
alter table public.event_translations drop constraint event_translations_locale_check;
alter table public.event_translations add constraint event_translations_locale_check check (locale in ('PL','UA','EN','DE','ES'));
alter table public.sermons drop constraint sermons_language_check;
alter table public.sermons add constraint sermons_language_check check (language in ('PL','UA','EN','DE','ES'));
