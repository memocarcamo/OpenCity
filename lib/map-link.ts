// Shareable map selections: /map?building=<slug>. Pure functions so they can be
// tested without a browser (see test/map-link.test.js).

export const buildingParam = 'building'

type Locatable = { slug: string; latitude: number | null; longitude: number | null }

/** Link to the map with one building selected. */
export function mapHref(slug: string) {
  return `/map?${buildingParam}=${encodeURIComponent(slug)}`
}

/** True when a building can be placed on the map. */
export function isLocated<T extends Locatable>(building: T): building is T & { latitude: number; longitude: number } {
  return typeof building.latitude === 'number' && Number.isFinite(building.latitude)
    && typeof building.longitude === 'number' && Number.isFinite(building.longitude)
}

/**
 * Resolve a requested slug against published, located buildings.
 * Returns the building, or null when nothing (or something unknown) was requested.
 */
export function resolveSelection<T extends Locatable>(requested: string | string[] | null | undefined, buildings: readonly T[]) {
  const slug = Array.isArray(requested) ? requested[0] : requested
  if (!slug) return null
  return buildings.find(building => building.slug === slug && isLocated(building)) ?? null
}

/** Same URL with the selection replaced or cleared, keeping any other parameters. */
export function withSelection(href: string, slug: string | null) {
  const url = new URL(href)
  if (slug) url.searchParams.set(buildingParam, slug)
  else url.searchParams.delete(buildingParam)
  return url
}
