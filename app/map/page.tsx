import type { Metadata } from 'next'
import { ArchitecturalMap } from '../../components/ArchitecturalMap'
import { catalog, type Building } from '../../lib/catalog'

export const metadata: Metadata = { title: 'Architecture map' }

export default async function MapPage() {
  const { buildings, unavailable } = await catalog()
  const located = buildings.filter((item): item is Building & { latitude: number; longitude: number } => item.latitude !== null && item.longitude !== null)
  return <section className="shell section">
    <h1>Architecture map</h1>
    {unavailable ? <p>The architecture catalog is temporarily unavailable.</p> : located.length
      ? <ArchitecturalMap buildings={located} /> : <p>No mapped buildings are available yet.</p>}
  </section>
}
