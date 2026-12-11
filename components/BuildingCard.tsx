import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Building } from '../lib/catalog'
import { english } from '../lib/copy'
import { coverImage, factsLine, placeLine } from '../lib/presentation'

export function BuildingCard({ building }: { building: Building }) {
  const photo = coverImage(building)
  return <article className="building-card">
    <Link href={`/buildings/${building.slug}`} className="building-link">
      <div className="card-image">
        {photo && <Image src={photo.path} alt={photo.alt} fill sizes="(max-width: 470px) 100vw, 50vw" />}
      </div>
      <p className="label">{placeLine(building)}</p>
      <div className="building-name"><h3>{building.name}</h3><ArrowUpRight aria-hidden size={21} /></div>
    </Link>
    <p className="facts">{factsLine(building)}</p>
    <p>{english(building.summary)}</p>
  </article>
}
