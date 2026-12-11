import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Building } from '../lib/catalog'
import { english } from '../lib/copy'

export function BuildingCard({ building }: { building: Building }) {
  const photo = [...building.building_images].sort((first, second) => first.position - second.position)[0]
  return <article className="building-card">
    <Link href={`/buildings/${building.slug}`} className="building-link">
      <div className="card-image">
        {photo && <Image src={photo.path} alt={photo.alt} fill sizes="(max-width: 640px) 100vw, 50vw" />}
      </div>
      <div className="building-name"><h3>{building.name}</h3><ArrowUpRight aria-hidden size={21} /></div>
    </Link>
    <p className="label">{[building.cities?.name, building.typology, building.style].filter(Boolean).join(' · ')}</p>
    <p>{english(building.summary)}</p>
  </article>
}
