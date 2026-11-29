begin;
alter table public.site_settings add column if not exists hidden_pages jsonb not null default '["/courses"]'::jsonb;
alter table public.site_settings add column if not exists homepage_features jsonb not null default '[]'::jsonb;
grant select (hidden_pages, homepage_features) on public.site_settings to anon, authenticated;
notify pgrst, 'reload schema';
commit;
