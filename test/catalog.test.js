import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { postgis } from '@electric-sql/pglite-postgis'

const migrations = new URL('../supabase/migrations/', import.meta.url)
const member = 'ad7ac896-39b4-41bb-81cc-760114d78832'
const stranger = '524cf0ca-2252-4763-884f-c05f19c6f2cd'

test('catalog and passport preserve publication and ownership boundaries', async t => {
  const db = await PGlite.create({ extensions: { postgis } })
  t.after(() => db.close())
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.jwt() returns jsonb language sql stable as $$
      select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
    $$;
    create function auth.uid() returns uuid language sql stable as $$
      select (auth.jwt() ->> 'sub')::uuid
    $$;
    grant usage on schema auth to anon, authenticated;
    insert into auth.users values ('${member}'), ('${stranger}');
  `)
  for (const filename of (await readdir(migrations)).filter(name => name.endsWith('.sql')).sort()) {
    await db.exec(await readFile(new URL(filename, migrations), 'utf8'))
  }
  await db.exec(`
    insert into public.buildings (city_id, slug, name, typology, summary, story)
    select id, 'draft', 'Unpublished building', 'Test', '{"en":"Draft"}', '{"en":"Draft"}'
    from public.cities;
    insert into public.building_sources (building_id, title, url)
    select id, 'Private source', 'https://example.com/' from public.buildings where slug = 'draft';
    insert into public.building_images (building_id, path, alt, photographer, license, license_url, source_url, published)
    select id, '/photos/draft.jpg', 'Unpublished', 'Test', 'Test', 'https://example.com/', 'https://example.com/', true
    from public.buildings where slug = 'draft';
  `)
  const lookup = await db.query('select id, slug from public.buildings')
  const getId = slug => lookup.rows.find(row => row.slug === slug).id
  const palace = getId('palacio-nacional')
  const draft = getId('draft')
  const save = id => db.query('insert into public.saved_buildings (building_id) values ($1)', [id])
  const asMember = (id, isAnonymous = false) => db.exec(`set role authenticated;
    set request.jwt.claims = '{"sub":"${id}","is_anonymous":${isAnonymous}}'`)
  const readSaves = () => db.query('select building_id from public.saved_buildings')

  await t.test('visitors see the two published buildings and public media and sources only', async () => {
    await db.exec('set role anon')
    const { rows } = await db.query('select slug from public.buildings order by slug')
    assert.deepEqual(rows.map(row => row.slug), ['palacio-nacional', 'teatro-nacional-san-salvador'])
    assert.deepEqual((await db.query('select building_id from public.building_images where building_id = $1', [draft])).rows, [])
    assert.deepEqual((await db.query('select building_id from public.building_sources where building_id = $1', [draft])).rows, [])
    await assert.rejects(readSaves, { code: '42501' })
    await assert.rejects(save(palace), { code: '42501' })
  })

  await t.test('only the owner can read or remove a save', async () => {
    await asMember(member, true)
    await assert.rejects(save(palace), { code: '42501' })
    await asMember(member)
    await assert.rejects(save(draft), { code: '42501' })
    await assert.rejects(db.query('insert into public.saved_buildings (user_id, building_id) values ($1, $2)', [stranger, palace]), { code: '42501' })
    await save(palace)
    assert.deepEqual((await readSaves()).rows, [{ building_id: palace }])
    await asMember(stranger)
    assert.deepEqual((await readSaves()).rows, [])
    await db.query('delete from public.saved_buildings where building_id = $1', [palace])
    await asMember(member)
    assert.deepEqual((await readSaves()).rows, [{ building_id: palace }])
    await db.query('delete from public.saved_buildings where building_id = $1', [palace])
    assert.deepEqual((await readSaves()).rows, [])
  })

  await t.test('retired provisional directory can no longer be called publicly', async () => {
    await db.exec('set role anon')
    await assert.rejects(db.query('select * from public.search_places()'), { code: '42501' })
  })
})
