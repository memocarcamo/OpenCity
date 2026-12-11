import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { Discovery } from '../components/Discovery'
import { catalog, images } from '../lib/catalog'
import { copy } from '../lib/copy'
import { siteUrl } from '../lib/config'

export const revalidate = 60
export const metadata: Metadata = siteUrl ? { alternates: { canonical: '/' } } : {}

export default async function Home() {
  const { buildings, unavailable } = await catalog()
  const featured = buildings.find(building => images(building).length)
  const cover = featured && images(featured)[0]
  const city = featured?.cities
  return <>
    <section className="shell opener">
      <div className="hero-copy">
        {city && <p className="label">{city.name}, {city.countries?.name}</p>}
        <h1>{copy.tagline}</h1>
        <p className="intro">{copy.introduction}</p>
        <div className="actions">
          <a className="button primary" href="#discover">Explore your city <ArrowDown size={17} aria-hidden /></a>
          <Link className="button" href="/map">Discover the map <ArrowUpRight size={17} aria-hidden /></Link>
        </div>
      </div>
      {featured && cover && <figure className="hero-figure">
        <Link href={`/buildings/${featured.slug}`} className="hero-image">
          <Image src={cover.path} alt={cover.alt} fill preload sizes="(max-width: 760px) 100vw, 57vw" />
        </Link>
        <figcaption><span>{featured.name}</span><a href={cover.source_url}>{cover.photographer}</a></figcaption>
      </figure>}
    </section>
    <section id="discover" className="shell section">
      <h2>{city ? `Explore ${city.name}` : 'Discover architecture'}</h2>
      {unavailable ? <p>The architecture catalog is temporarily unavailable.</p> : <Discovery buildings={buildings} />}
    </section>
  </>
}
