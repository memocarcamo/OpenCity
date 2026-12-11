-- Retire the provisional directory API while retaining its existing migration and data.
revoke select (id, name, locality, description, category, latitude, longitude, status, created_at)
  on public.places from anon, authenticated;
revoke insert (name, locality, description, category, latitude, longitude)
  on public.places from authenticated;
revoke execute on function public.search_places(text, text) from anon, authenticated;

create table public.countries (
  code text primary key check (code ~ '^[A-Z]{2}$'),
  name text not null
);
create table public.cities (
  id uuid primary key default gen_random_uuid(),
  country_code text not null references public.countries(code),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  unique (country_code, slug)
);
create table public.buildings (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  neighborhood text,
  architect text,
  opened_year integer,
  style text,
  typology text not null,
  summary jsonb not null check (jsonb_typeof(summary) = 'object' and summary ? 'en'),
  story jsonb not null check (jsonb_typeof(story) = 'object' and story ? 'en'),
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  location gis.geometry(Point, 4326) generated always as
    (gis.st_setsrid(gis.st_makepoint(longitude, latitude), 4326)) stored,
  published boolean not null default false,
  check ((latitude is null) = (longitude is null))
);
create index buildings_city_idx on public.buildings(city_id);
create table public.building_images (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings(id) on delete cascade,
  path text not null,
  alt text not null,
  photographer text not null,
  license text not null,
  license_url text not null check (license_url like 'https://%'),
  source_url text not null check (source_url like 'https://%'),
  position integer not null default 0,
  published boolean not null default false,
  unique (building_id, position)
);
create table public.building_sources (
  id uuid primary key default gen_random_uuid(),
  building_id uuid not null references public.buildings(id) on delete cascade,
  title text not null,
  url text not null check (url like 'https://%'),
  unique (building_id, url)
);
create table public.saved_buildings (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  building_id uuid not null references public.buildings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, building_id)
);
create index saved_buildings_building_idx on public.saved_buildings(building_id);

alter table public.countries enable row level security;
alter table public.cities enable row level security;
alter table public.buildings enable row level security;
alter table public.building_images enable row level security;
alter table public.building_sources enable row level security;
alter table public.saved_buildings enable row level security;

revoke all on public.countries, public.cities, public.buildings, public.building_images,
  public.building_sources, public.saved_buildings from public, anon, authenticated;
grant select on public.countries, public.cities, public.buildings,
  public.building_images, public.building_sources to anon, authenticated;
grant select, delete on public.saved_buildings to authenticated;
grant insert (building_id) on public.saved_buildings to authenticated;

create policy "Anyone can read countries" on public.countries
  for select to anon, authenticated using (true);
create policy "Anyone can read cities" on public.cities
  for select to anon, authenticated using (true);
create policy "Anyone can read published buildings" on public.buildings
  for select to anon, authenticated using (published);
create policy "Anyone can read published building images" on public.building_images
  for select to anon, authenticated using (published and exists (
    select 1 from public.buildings where id = building_id and published
  ));
create policy "Anyone can read sources for published buildings" on public.building_sources
  for select to anon, authenticated using (exists (
    select 1 from public.buildings where id = building_id and published
  ));
create policy "Members can read their own saves" on public.saved_buildings
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Members can save published buildings" on public.saved_buildings
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and not coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false)
    and exists (select 1 from public.buildings where id = building_id and published)
  );
create policy "Members can remove their own saves" on public.saved_buildings
  for delete to authenticated using (user_id = (select auth.uid()));
