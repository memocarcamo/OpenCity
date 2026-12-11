'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'
import { BuildingCard } from './BuildingCard'
import type { Building } from '../lib/catalog'

export function Discovery({ buildings }: { buildings: Building[] }) {
  const [query, setQuery] = useState('')
  const [style, setStyle] = useState('')
  const [typology, setTypology] = useState('')
  const [city, setCity] = useState('')
  const styles = [...new Set(buildings.flatMap(building => building.style ?? []))].sort()
  const typologies = [...new Set(buildings.map(building => building.typology))].sort()
  const cities = [...new Set(buildings.flatMap(building => building.cities?.name ?? []))].sort()
  const results = buildings.filter(building =>
    (!style || building.style === style)
    && (!typology || building.typology === typology)
    && (!city || building.cities?.name === city)
    && [building.name, building.neighborhood, building.architect, building.cities?.name]
      .some(value => value?.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())),
  )
  return <>
    <div className="filters">
      <label><span>Search architecture</span><div className="search"><Search aria-hidden size={18} /><input type="search" placeholder="Building, architect, neighborhood" value={query} onChange={event => setQuery(event.target.value)} /></div></label>
      <label><span>City</span><select value={city} onChange={event => setCity(event.target.value)}><option value="">All cities</option>{cities.map(item => <option key={item}>{item}</option>)}</select></label>
      <label><span>Style</span><select value={style} onChange={event => setStyle(event.target.value)}><option value="">All styles</option>{styles.map(item => <option key={item}>{item}</option>)}</select></label>
      <label><span>Typology</span><select value={typology} onChange={event => setTypology(event.target.value)}><option value="">All typologies</option>{typologies.map(item => <option key={item}>{item}</option>)}</select></label>
    </div>
    <p className="sr-only" role="status">{results.length} buildings found</p>
    {results.length > 0 ? <div className="building-grid">{results.map(item => <BuildingCard key={item.id} building={item} />)}</div>
      : <p>No buildings match these filters.</p>}
  </>
}
