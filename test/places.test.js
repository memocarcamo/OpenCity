import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { postgis } from '@electric-sql/pglite-postgis'

const migrations = new URL('../supabase/migrations/', import.meta.url)
const userId = 'ad7ac896-39b4-41bb-81cc-760114d78832'
const insert = `insert into public.places
  (name, locality, description, category, latitude, longitude)
  values ('River Park', 'Riverside', 'A public riverside park.', 'park', 13, -89)`

test('places migration enforces submission and publication boundaries', async t => {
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
    insert into auth.users values ('${userId}');
  `)
  for (const filename of (await readdir(migrations)).filter(name => name.endsWith('_places.sql')).sort()) {
    await db.exec(await readFile(new URL(filename, migrations), 'utf8'))
  }

  await t.test('anonymous users can search but cannot submit', async () => {
    await db.exec('set role anon')
    assert.deepEqual((await db.query('select * from public.search_places()')).rows, [])
    await assert.rejects(db.exec(insert), { code: '42501' })
  })

  await t.test('authenticated submissions stay private and cannot self-publish', async () => {
    await db.exec(`set role authenticated;
      set request.jwt.claims = '{"sub":"${userId}","is_anonymous":true}'`)
    await assert.rejects(db.exec(insert), { code: '42501' })
    await db.exec(`set request.jwt.claims = '{"sub":"${userId}","is_anonymous":false}'`)
    await db.exec(insert)
    assert.deepEqual((await db.query('select name from public.places')).rows, [])
    assert.deepEqual((await db.query('select * from public.search_places()')).rows, [])
    await assert.rejects(db.exec("update public.places set status = 'published'"), { code: '42501' })
    await assert.rejects(db.exec(`insert into public.places
      (name, locality, description, category, latitude, longitude, status)
      values ('Fake Park', 'Riverside', 'A public riverside park.', 'park', 13, -89, 'published')`),
      { code: '42501' })
    await assert.rejects(db.exec(insert.replace('13, -89', '91, -89')), { code: '23514' })
  })

  await t.test('published places are searchable without exposing submitter identifiers', async () => {
    await db.exec('reset role')
    const { rows } = await db.query(`select submitted_by, gis.st_x(location) as longitude,
      gis.st_y(location) as latitude from public.places`)
    assert.deepEqual(rows, [{ submitted_by: userId, longitude: -89, latitude: 13 }])
    await db.exec("update public.places set status = 'published'; set role anon")
    const search = (query, category) => db.query(
      'select name from public.search_places($1, $2)', [query, category],
    )
    assert.deepEqual((await search('RIVERSIDE', 'park')).rows, [{ name: 'River Park' }])
    assert.deepEqual((await search('Riverside', 'trail')).rows, [])
    assert.deepEqual((await search('%', null)).rows, [])
    await assert.rejects(db.query('select submitted_by from public.places'), { code: '42501' })
  })
})
