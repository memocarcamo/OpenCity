create schema if not exists gis;
create extension if not exists postgis with schema gis;

create table public.places (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid default auth.uid() references auth.users(id) on delete set null,
  name text not null check (char_length(btrim(name)) between 2 and 120),
  locality text not null check (char_length(btrim(locality)) between 2 and 120),
  description text not null check (char_length(btrim(description)) between 10 and 1000),
  category text not null check (category in ('park', 'plaza', 'culture', 'trail')),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  location gis.geometry(Point, 4326) generated always as
    (gis.st_setsrid(gis.st_makepoint(longitude, latitude), 4326)) stored,
  status text not null default 'pending' check (status in ('pending', 'published')),
  created_at timestamptz not null default now()
);

create index places_submitted_by_idx on public.places (submitted_by);
create index places_published_idx on public.places (created_at desc, id) where status = 'published';

alter table public.places enable row level security;
revoke all on public.places from public, anon, authenticated;
grant select (id, name, locality, description, category, latitude, longitude, status, created_at)
  on public.places to anon, authenticated;
grant insert (name, locality, description, category, latitude, longitude)
  on public.places to authenticated;

create policy "Anyone can read published places"
  on public.places for select to anon, authenticated
  using (status = 'published');

create policy "Members can submit pending places as themselves"
  on public.places for insert to authenticated
  with check (
    submitted_by = (select auth.uid())
    and status = 'pending'
    and not coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false)
  );

create function public.search_places(query text default '', category_filter text default null)
returns table (
  id uuid, name text, locality text, description text, category text,
  latitude double precision, longitude double precision
)
language sql stable security invoker set search_path = ''
as $$
  select p.id, p.name, p.locality, p.description, p.category, p.latitude, p.longitude
  from public.places as p
  where p.status = 'published'
    and (category_filter is null or p.category = category_filter)
    and (
      strpos(lower(p.name), lower(btrim(query))) > 0
      or strpos(lower(p.locality), lower(btrim(query))) > 0
      or strpos(lower(p.description), lower(btrim(query))) > 0
    )
  order by p.created_at desc, p.id
  limit 50;
$$;

revoke all on function public.search_places(text, text) from public;
grant execute on function public.search_places(text, text) to anon, authenticated;
