import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Building } from '../lib/catalog'
import { mapHref } from '../lib/map-link'

type Located = Building & { latitude: number; longitude: number }

const width = 640
const height = 400
const padding = 56
// Minimum span in degrees so a small cluster does not stretch to the corners.
const minimumSpan = 0.006

/**
 * A static, editorial preview of the mapped buildings. It draws the verified
 * coordinates as a plan and links to the interactive map without loading MapLibre.
 */
export function MapPreview({ buildings }: { buildings: Located[] }) {
  const lats = buildings.map(item => item.latitude)
  const lngs = buildings.map(item => item.longitude)
  const middleLat = (Math.min(...lats) + Math.max(...lats)) / 2
  const middleLng = (Math.min(...lngs) + Math.max(...lngs)) / 2
  const cosine = Math.cos(middleLat * Math.PI / 180)
  const spanX = Math.max((Math.max(...lngs) - Math.min(...lngs)) * cosine, minimumSpan)
  const spanY = Math.max(Math.max(...lats) - Math.min(...lats), minimumSpan)
  const scale = Math.min((width - padding * 2) / spanX, (height - padding * 2) / spanY)
  const project = (item: Located) => ({
    x: width / 2 + (item.longitude - middleLng) * cosine * scale,
    y: height / 2 - (item.latitude - middleLat) * scale,
  })
  const columns = Array.from({ length: 7 }, (_, index) => (index + 1) * width / 8)
  const rows = Array.from({ length: 4 }, (_, index) => (index + 1) * height / 5)

  return <figure className="map-preview-plate">
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Plan of ${buildings.length} mapped buildings`}>
      <rect width={width} height={height} className="plan-paper" />
      {columns.map(x => <line key={`x${x}`} x1={x} x2={x} y1={0} y2={height} className="plan-rule" />)}
      {rows.map(y => <line key={`y${y}`} x1={0} x2={width} y1={y} y2={y} className="plan-rule" />)}
      {buildings.map(item => {
        const { x, y } = project(item)
        // Label to the right unless the name would run off the plan.
        const right = x + 18 + item.name.length * 8.4 < width - 12
        return <g key={item.id}>
          <circle cx={x} cy={y} r={9} className="plan-pin" />
          <text x={right ? x + 18 : x - 18} y={y + 5} textAnchor={right ? 'start' : 'end'} className="plan-label">{item.name}</text>
        </g>
      })}
      <text x={width - 16} y={height - 14} textAnchor="end" className="plan-north">N ↑</text>
    </svg>
    <figcaption>
      <ul className="plan-links">
        {buildings.map(item => <li key={item.id}><Link href={mapHref(item.slug)}>{item.name} on the map <ArrowUpRight size={14} aria-hidden /></Link></li>)}
      </ul>
    </figcaption>
  </figure>
}
