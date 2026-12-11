// Shared display helpers for cards, the map and profiles. Keep this module free of
// server-only imports so client components can use it.

type Place = {
  neighborhood: string | null
  cities: { name: string; countries?: { name: string } | null } | null
}

type Facts = {
  opened_year: number | null
  typology: string
  style: string | null
}

type Photographed = {
  building_images: { path: string; alt: string; photographer: string; source_url: string; position: number }[]
}

/** Neighborhood and city, e.g. "Centro Histórico, San Salvador". */
export function placeLine(building: Place) {
  return [building.neighborhood, building.cities?.name].filter(Boolean).join(', ')
}

/** Verified facts only: unknown values stay out of the line. */
export function factsLine(building: Facts) {
  return [building.opened_year && `Opened ${building.opened_year}`, building.typology, building.style].filter(Boolean).join(' · ')
}

/** The first published photograph by position, used everywhere a building has a single image. */
export function coverImage<T extends Photographed>(building: T): T['building_images'][number] | undefined {
  return [...building.building_images].sort((first, second) => first.position - second.position)[0]
}
