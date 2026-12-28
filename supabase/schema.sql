-- Run once in Supabase: SQL Editor -> paste -> Run. Safe to re-run.
create table if not exists worlds (
  id text primary key, name text not null, night text not null, acc text not null, rgb text not null,
  pat text not null default 'p', cap text default '', cheer text default '', "table" text default '', lead text default '',
  sort int default 100, active boolean default true, created_at timestamptz default now()
);
create table if not exists dishes (
  id text primary key, world text not null references worlds(id) on update cascade,
  category text not null check (category in ('starter','main','dessert','drink')),
  name text not null, kind text not null default 'pareve' check (kind in ('dairy','meat','fish','pareve')),
  diet text[] default '{}', allergens text[] default '{}',
  work_min int default 0, wait_min int default 0, make_ahead boolean default false,
  cost_per_guest numeric not null default 0, finish_at_serving boolean default false,
  serving_style text default 'plate', ingredients jsonb default '[]', steps jsonb default '[]',
  blurb text default '', active boolean default true, created_at timestamptz default now()
);
create table if not exists events (
  id bigint generated always as identity primary key, created_at timestamptz default now(),
  session_id text not null, name text not null, path text, label text, world text, props jsonb default '{}'
);
create index if not exists events_created on events (created_at desc);
create table if not exists admins (email text primary key);

create or replace function is_admin() returns boolean language sql security definer stable as $$
  select exists (select 1 from admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')))
$$;

alter table worlds enable row level security;
alter table dishes enable row level security;
alter table events enable row level security;
alter table admins enable row level security;

drop policy if exists worlds_read on worlds;  create policy worlds_read on worlds for select using (active or is_admin());
drop policy if exists worlds_admin on worlds; create policy worlds_admin on worlds for all using (is_admin()) with check (is_admin());
drop policy if exists dishes_read on dishes;  create policy dishes_read on dishes for select using (active or is_admin());
drop policy if exists dishes_admin on dishes; create policy dishes_admin on dishes for all using (is_admin()) with check (is_admin());
-- anyone may add an event, only admins may read them
drop policy if exists events_insert on events; create policy events_insert on events for insert with check (length(name) < 80 and length(session_id) < 64);
drop policy if exists events_read on events;   create policy events_read on events for select using (is_admin());
drop policy if exists admins_read on admins;   create policy admins_read on admins for select using (is_admin());

-- Add yourself as admin (change the email, run once):
-- insert into admins (email) values ('you@example.com') on conflict do nothing;

-- API access (needed when "Grant API access to new tables automatically" is off). RLS above still decides who sees what.
grant usage on schema public to anon, authenticated;
grant select on worlds, dishes to anon, authenticated;
grant insert, update, delete on worlds, dishes to authenticated;
grant insert on events to anon, authenticated;
grant select on events, admins to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant execute on function is_admin() to anon, authenticated;


-- Saved parties (one row per plan, owned by the signed-in user)
create table if not exists parties (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  plan_id text not null,
  world int not null default 0,
  party_date date,
  place text not null default '',
  guests int not null default 0,
  plan jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, plan_id)
);
alter table parties enable row level security;
drop policy if exists parties_own on parties;
create policy parties_own on parties for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on parties to authenticated;


-- One editable table for the whole site (worlds, dishes, decor). Baseline is data/table.json; rows here override it.
create table if not exists content (
  entity text not null, row_id text not null, field text not null, value text not null default '',
  updated_at timestamptz not null default now(), primary key (entity, row_id, field)
);
alter table content enable row level security;
drop policy if exists content_read on content;  create policy content_read on content for select using (true);
drop policy if exists content_admin on content; create policy content_admin on content for all using (is_admin()) with check (is_admin());
grant select on content to anon, authenticated;
grant insert, update, delete on content to authenticated;

-- Pictures and PDFs uploaded from the admin page (public read, admin write).
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do update set public = true;
drop policy if exists media_read on storage.objects;  create policy media_read on storage.objects for select using (bucket_id = 'media');
drop policy if exists media_write on storage.objects; create policy media_write on storage.objects for all using (bucket_id = 'media' and is_admin()) with check (bucket_id = 'media' and is_admin());
