insert into public.countries (code, name) values ('SV', 'El Salvador') on conflict (code) do nothing;
insert into public.cities (country_code, slug, name)
values ('SV', 'san-salvador', 'San Salvador') on conflict (country_code, slug) do nothing;

insert into public.buildings (
  city_id, slug, name, neighborhood, architect, opened_year, style, typology,
  summary, story, latitude, longitude, published
)
select city.id, entry.*
from public.cities city
cross join (values
  (
    'palacio-nacional', 'Palacio Nacional', 'Centro Histórico', null, 1911, null, 'Civic building',
    '{"en":"A former seat of government on the edge of Plaza Gerardo Barrios.","es":"Antigua sede de gobierno junto a la plaza Gerardo Barrios."}'::jsonb,
    '{"en":"The Palacio Nacional opened in 1911 and once housed all three branches of El Salvador’s government. Today the Ministry of Culture administers it as a national monument. The façade facing Plaza Gerardo Barrios still anchors the civic center of San Salvador.","es":"El Palacio Nacional se inauguró en 1911 y albergó los tres poderes del Estado. Hoy el Ministerio de Cultura lo administra como monumento nacional."}'::jsonb,
    13.6977278, -89.19205, true
  ),
  (
    'teatro-nacional-san-salvador', 'Teatro Nacional de San Salvador', 'Centro Histórico',
    'Daniel Beylard', 1917, 'Neoclassical', 'Theater',
    '{"en":"A national stage overlooking Plaza Francisco Morazán.","es":"Un escenario nacional frente a la plaza Francisco Morazán."}'::jsonb,
    '{"en":"Designed by French architect Daniel Beylard, the theater opened in 1917. Its reinforced-concrete construction used the Hennebique system. The stage remains an important venue for Salvadoran performing arts, with work by national ensembles and independent groups.","es":"Diseñado por el arquitecto francés Daniel Beylard, el teatro se inauguró en 1917. Su estructura de hormigón armado utilizó el sistema Hennebique."}'::jsonb,
    13.6985972, -89.190375, true
  )
) as entry(slug, name, neighborhood, architect, opened_year, style, typology, summary, story, latitude, longitude, published)
where city.country_code = 'SV' and city.slug = 'san-salvador'
on conflict (slug) do nothing;

insert into public.building_images (
  building_id, path, alt, photographer, license, license_url, source_url, position, published
)
select building.id, entry.path, entry.alt, entry.photographer, entry.license, entry.license_url, entry.source_url, 0, true
from public.buildings building
join (values
  ('palacio-nacional', '/photos/palacio.jpg', 'The ornamented façade of Palacio Nacional in San Salvador', 'Tomás Serllic',
    'CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/', 'https://commons.wikimedia.org/wiki/File:Palacio_Nacional_de_El_Salvador.JPG'),
  ('teatro-nacional-san-salvador', '/photos/teatro.jpg', 'The front elevation of Teatro Nacional de San Salvador', 'Glenda Peña',
    'CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/', 'https://commons.wikimedia.org/wiki/File:TeatroNacionalSV.JPG')
) as entry(slug, path, alt, photographer, license, license_url, source_url) using (slug)
on conflict (building_id, position) do nothing;

insert into public.building_sources (building_id, title, url)
select building.id, entry.title, entry.url
from public.buildings building
join (values
  ('palacio-nacional', 'Ministerio de Cultura · Palacio y Teatro Nacional', 'https://www.cultura.gob.sv/los-centenarios-palacio-y-teatro-nacional-estan-de-aniversario/'),
  ('palacio-nacional', 'Wikidata · Palacio Nacional location', 'https://www.wikidata.org/wiki/Q6057757'),
  ('teatro-nacional-san-salvador', 'Ministerio de Cultura · Palacio y Teatro Nacional', 'https://www.cultura.gob.sv/los-centenarios-palacio-y-teatro-nacional-estan-de-aniversario/'),
  ('teatro-nacional-san-salvador', 'Ministerio de Cultura · Neoclassicism in El Salvador', 'https://www.cultura.gob.sv/analizan-fuerte-huella-del-neoclasicismo-en-bicentenario-de-la-independencia/'),
  ('teatro-nacional-san-salvador', 'Universidad de El Salvador · Teatro Nacional research', 'https://repositorio.ues.edu.sv/bitstreams/46f6c76a-2b70-450f-a94c-c2fde470ab2c/download')
) as entry(slug, title, url) using (slug)
on conflict (building_id, url) do nothing;
