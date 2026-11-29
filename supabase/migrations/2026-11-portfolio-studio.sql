begin;
create table if not exists public.portfolio_entries (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('video','experiment','desk','related','comparison','grid')),
 title text not null check(length(title) between 1 and 160),
 description text not null default '',
 category text not null default '',
 target_path text not null default '',
 url text not null default '',
 cover_url text not null default '',
 before_url text not null default '',
 images text[] not null default '{}',
 published boolean not null default false,
 publish_at timestamptz,
 order_index integer not null default 0,
 created_at timestamptz not null default now()
);
alter table public.portfolio_entries enable row level security;
revoke all on public.portfolio_entries from anon, authenticated;
grant select on public.portfolio_entries to anon, authenticated;
grant all on public.portfolio_entries to service_role;
drop policy if exists portfolio_entries_public on public.portfolio_entries;
create policy portfolio_entries_public on public.portfolio_entries for select to anon, authenticated using (published and (publish_at is null or publish_at <= now()));
create index if not exists portfolio_entries_kind_order on public.portfolio_entries(kind,order_index);
create table if not exists public.media_assets (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 url text not null unique,
 created_at timestamptz not null default now()
);
alter table public.media_assets enable row level security;
revoke all on public.media_assets from anon, authenticated;
grant all on public.media_assets to service_role;
alter table public.site_settings add column if not exists reply_time text not null default '';
grant select(reply_time) on public.site_settings to anon, authenticated;
-- Restrictive policies combine with existing publication policies, including direct REST reads.
alter table public.projects add column if not exists publish_at timestamptz;
alter table public.designs add column if not exists publish_at timestamptz;
grant select(publish_at) on public.projects, public.designs to anon, authenticated;
drop policy if exists projects_schedule_guard on public.projects;
create policy projects_schedule_guard on public.projects as restrictive for select to anon, authenticated using(published and (publish_at is null or publish_at <= now()));
drop policy if exists designs_schedule_guard on public.designs;
create policy designs_schedule_guard on public.designs as restrictive for select to anon, authenticated using(published and (publish_at is null or publish_at <= now()));
notify pgrst, 'reload schema';
commit;
