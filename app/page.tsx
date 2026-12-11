import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { Discovery } from '../components/Discovery'
import { MapPreview } from '../components/MapPreview'
import { catalog, images, type Building } from '../lib/catalog'
import { copy } from '../lib/copy'
import { siteUrl } from '../lib/config'
import { isLocated } from '../lib/map-link'

export const revalidate = 60
export const metadata: Metadata = siteUrl ? { alternates: { canonical: '/' } } : {}

/** Largest straight-line distance between two mapped buildings, in metres. */
function span(buildings: (Building & { latitude: number; longitude: number })[]) {
  const radians = (value: number) => value * Math.PI / 180
  let longest = 0
  for (const first of buildings) for (const second of buildings) {
    const dLat = radians(second.latitude - first.latitude)
    const dLng = radians(second.longitude - first.longitude)
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(first.latitude)) * Math.cos(radians(second.latitude)) * Math.sin(dLng / 2) ** 2
    longest = Math.max(longest, 2 * 6371000 * Math.asin(Math.sqrt(a)))
  }
  return longest
}

export default async function Home() {
  const { buildings, unavailable } = await catalog()
  const featured = buildings.find(building => images(building).length)
  const cover = featured && images(featured)[0]
  const city = featured?.cities
  const cityBuildings = buildings.filter(building => building.cities?.name === city?.name)
  const located = cityBuildings.filter(isLocated)
  const years = cityBuildings.flatMap(building => building.opened_year ?? [])
  const neighborhoods = [...new Set(cityBuildings.flatMap(building => building.neighborhood ?? []))]
  const distance = located.length > 1 ? Math.round(span(located) / 50) * 50 : 0

  return <>
    <section className="shell opener">
      <div className="hero-copy">
        {city && <p className="label">{city.name}, {city.countries?.name}</p>}
        <h1>{copy.tagline}</h1>
        <p className="intro">{copy.introduction}</p>
        <div className="actions">
          <a className="button primary" href="#discover">Explore your city <ArrowDown size={17} aria-hidden /></a>
          <Link className="button" href="/map">Open the map <ArrowUpRight size={17} aria-hidden /></Link>
        </div>
      </div>
      {featured && cover && <figure className="hero-figure">
        <Link href={`/buildings/${featured.slug}`} className="hero-image" aria-label={featured.name}>
          <Image src={cover.path} alt={cover.alt} fill preload sizes="(max-width: 760px) 100vw, 62vw" />
        </Link>
        <figcaption><Link href={`/buildings/${featured.slug}`}>{featured.name}</Link><span>Photograph: <a href={cover.source_url}>{cover.photographer}</a> · {cover.license}</span></figcaption>
      </figure>}
    </section>
    {city && located.length > 0 && <section className="shell section edition" aria-labelledby="edition-title">
      <div className="edition-copy">
        <p className="label">First edition</p>
        <h2 id="edition-title">{city.name}</h2>
        <p className="intro">
          {cityBuildings.length === 1 ? 'One landmark' : `${cityBuildings.length} landmarks`}
          {neighborhoods.length === 1 ? ` of the ${neighborhoods[0]}` : ''}
          {years.length > 1 ? `, opened between ${Math.min(...years)} and ${Math.max(...years)}` : ''}, each with sources and licensed photographs.
          {distance > 0 ? ` The furthest two stand about ${distance} m apart.` : ''}
        </p>
        <p>Choose a building on the map and follow it to its story.</p>
        <Link className="button primary" href="/map">Open the map <ArrowUpRight size={17} aria-hidden /></Link>
      </div>
      <MapPreview buildings={located} />
    </section>}
    <section id="discover" className="shell section">
      <h2>{city ? `Explore ${city.name}` : 'Discover architecture'}</h2>
      {unavailable ? <p>The architecture catalog is temporarily unavailable.</p> : <Discovery buildings={buildings} />}
    </section>
  </>
}
