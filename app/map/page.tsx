import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { ArchitecturalMap } from '../../components/ArchitecturalMap'
import { catalog } from '../../lib/catalog'
import { isLocated, resolveSelection } from '../../lib/map-link'
import { siteUrl } from '../../lib/config'

type Props = { searchParams: Promise<{ building?: string | string[] }> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { buildings } = await catalog()
  const selected = resolveSelection((await searchParams).building, buildings.filter(isLocated))
  return {
    title: selected ? `${selected.name} on the architecture map` : 'Architecture map',
    ...(siteUrl ? { alternates: { canonical: '/map' } } : {}),
  }
}

export default async function MapPage() {
  const { buildings, unavailable } = await catalog()
  const located = buildings.filter(isLocated)
  return <section className="shell section map-page">
    <h1>Architecture map</h1>
    {unavailable ? <p>The architecture catalog is temporarily unavailable.</p> : located.length
      ? <Suspense fallback={<ul className="map-fallback">{located.map(item => <li key={item.id}><Link href={`/buildings/${item.slug}`}>{item.name}</Link></li>)}</ul>}>
        <ArchitecturalMap buildings={located} />
      </Suspense> : <p>No mapped buildings are available yet.</p>}
  </section>
}
