import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { buildingBySlug, images } from '../../../lib/catalog'
import { english } from '../../../lib/copy'
import { siteUrl } from '../../../lib/config'
import { Passport } from '../../../components/Passport'
import { isLocated, mapHref } from '../../../lib/map-link'
import { factsLine } from '../../../lib/presentation'

type Props = { params: Promise<{ slug: string }> }
export const revalidate = 60

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { building } = await buildingBySlug((await params).slug)
  if (!building) return {}
  const cover = images(building)[0]
  const path = `/buildings/${building.slug}`
  return {
    title: building.name,
    description: english(building.summary),
    ...(siteUrl ? {
      alternates: { canonical: path },
      openGraph: { title: building.name, description: english(building.summary), url: path, images: cover ? [cover.path] : [] },
    } : {}),
  }
}

export default async function Detail({ params }: Props) {
  const { building, unavailable } = await buildingBySlug((await params).slug)
  if (unavailable) return <section className="shell section"><h1>Catalog unavailable</h1><p>Try again shortly.</p><Link href="/">Back to Discover</Link></section>
  if (!building) notFound()
  const [cover, ...gallery] = images(building)
  const location = [building.neighborhood, building.cities?.name, building.cities?.countries?.name].filter(Boolean).join(', ')
  const located = isLocated(building)
  const directions = located
    ? `https://www.openstreetmap.org/?mlat=${building.latitude}&mlon=${building.longitude}#map=18/${building.latitude}/${building.longitude}`
    : null
  return <article className="shell section profile">
    <Link href="/#discover">← Discover</Link>
    <p className="label">{location}</p>
    <h1>{building.name}</h1>
    <p className="facts">{factsLine(building)}</p>
    <p className="intro">{english(building.summary)}</p>
    <div className="profile-actions">
      {located && <Link className="button" href={mapHref(building.slug)}><MapPin size={17} aria-hidden />View on the map</Link>}
      <Passport buildingId={building.id} />
    </div>
    {cover && <figure className="profile-plate">
      <div className="profile-image"><Image src={cover.path} alt={cover.alt} fill preload sizes="(max-width: 1400px) 100vw, 1400px" /></div>
      <figcaption><span>Photograph: <a href={cover.source_url}>{cover.photographer}</a></span><a href={cover.license_url}>{cover.license}</a></figcaption>
    </figure>}
    <div className="profile-grid">
      <div><h2>The story</h2><p>{english(building.story)}</p></div>
      <aside>
        <dl>
          <dt>Architect</dt><dd>{building.architect ?? 'Unverified'}</dd>
          <dt>Opened</dt><dd>{building.opened_year ?? 'Unverified'}</dd>
          <dt>Style</dt><dd>{building.style ?? 'Unverified'}</dd>
          <dt>Typology</dt><dd>{building.typology}</dd>
          <dt>Visitor access</dt><dd>Current access and hours are unverified.</dd>
        </dl>
        {directions && <a className="button" href={directions}>Directions on OpenStreetMap <ArrowUpRight size={17} aria-hidden /></a>}
      </aside>
    </div>
    {gallery.length > 0 && <div className="building-grid">{gallery.map(photo => <figure key={photo.path}>
      <div className="card-image"><Image src={photo.path} alt={photo.alt} fill sizes="50vw" /></div>
      <figcaption><span>Photograph: <a href={photo.source_url}>{photo.photographer}</a></span><a href={photo.license_url}>{photo.license}</a></figcaption>
    </figure>)}</div>}
    <section className="sources"><h2>Sources</h2><ul>{building.building_sources.map(source => <li key={source.url}><a href={source.url}>{source.title}</a></li>)}</ul></section>
  </article>
}
