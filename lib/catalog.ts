import { createClient, type QueryData } from '@supabase/supabase-js'
import { supabaseKey, supabaseUrl } from './config'
import type { Database } from './database.types'

const columns = 'id, slug, name, neighborhood, architect, opened_year, style, typology, summary, story, latitude, longitude, cities(name, slug, countries(name)), building_images(path, alt, photographer, license, license_url, source_url, position), building_sources(title, url)' as const

function client() {
  if (!supabaseUrl || !supabaseKey) return null
  return createClient<Database>(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 60 } }) },
  })
}

function select(db: NonNullable<ReturnType<typeof client>>) {
  return db.from('buildings').select(columns)
}

export type Building = QueryData<ReturnType<typeof select>>[number]
export function images(building: Building) {
  return [...building.building_images].sort((first, second) => first.position - second.position)
}

export async function catalog() {
  const db = client()
  if (!db) return { buildings: [], unavailable: true }
  const { data, error } = await select(db).order('opened_year').order('name')
  return { buildings: data ?? [], unavailable: Boolean(error) }
}

export async function buildingBySlug(slug: string) {
  const db = client()
  if (!db) return { building: null, unavailable: true }
  const { data, error } = await select(db).eq('slug', slug).maybeSingle()
  return { building: data, unavailable: Boolean(error) }
}
