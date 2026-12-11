'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import type { Map as MapInstance, Marker } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { Building } from '../lib/catalog'

type MappedBuilding = Building & { latitude: number; longitude: number }

export function ArchitecturalMap({ buildings }: { buildings: MappedBuilding[] }) {
  const root = useRef<HTMLDivElement>(null)
  const map = useRef<MapInstance | null>(null)
  const markers = useRef<Map<string, Marker>>(new Map())
  const [mapReady, setMapReady] = useState(false)
  const [mapError, setMapError] = useState(false)
  const [listView, setListView] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [style, setStyle] = useState('')
  const [typology, setTypology] = useState('')
  const results = buildings.filter(item =>
    (!style || item.style === style) && (!typology || item.typology === typology)
    && [item.name, item.neighborhood, item.cities?.name].some(value => value?.toLowerCase().includes(query.trim().toLowerCase())),
  )
  const preview = results.find(item => item.id === selected)

  useEffect(() => {
    let active = true
    const byId = markers.current
    if (!buildings.length) return
    void import('maplibre-gl').then(({ Map, Marker, NavigationControl, LngLatBounds }) => {
      if (!active || !root.current) return
      const instance = new Map({
        container: root.current,
        style: 'https://tiles.openfreemap.org/styles/positron',
        center: [buildings[0].longitude, buildings[0].latitude],
        zoom: 15,
        cooperativeGestures: true,
      })
      map.current = instance
      instance.addControl(new NavigationControl({ showCompass: false }))
      const bounds = new LngLatBounds()
      for (const building of buildings) {
        const point: [number, number] = [building.longitude, building.latitude]
        bounds.extend(point)
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'map-pin'
        button.setAttribute('aria-label', building.name)
        button.setAttribute('aria-pressed', 'false')
        button.addEventListener('click', () => setSelected(building.id))
        byId.set(building.id, new Marker({ element: button }).setLngLat(point).addTo(instance))
      }
      instance.fitBounds(bounds, { padding: 64, maxZoom: 16, duration: 0 })
      instance.once('load', () => { if (active) setMapReady(true) })
      instance.on('error', () => { if (active && !instance.loaded()) setMapError(true) })
    }).catch(() => { if (active) setMapError(true) })
    return () => {
      active = false
      byId.clear()
      map.current?.remove()
      map.current = null
    }
  }, [buildings])

  useEffect(() => {
    for (const [id, marker] of markers.current) {
      const element = marker.getElement()
      element.hidden = !results.some(item => item.id === id)
      element.setAttribute('aria-pressed', String(id === preview?.id))
    }
    if (preview) map.current?.jumpTo({ center: [preview.longitude, preview.latitude] })
  }, [results, preview, mapReady])

  useEffect(() => {
    if (!listView) map.current?.resize()
  }, [listView])

  return <>
    <div className="filters map-filters">
      <label><span>Search the map</span><input type="search" placeholder="Building, city or neighborhood" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label><span>Style</span><select value={style} onChange={event => setStyle(event.target.value)}><option value="">All styles</option>{[...new Set(buildings.flatMap(item => item.style ?? []))].sort().map(item => <option key={item}>{item}</option>)}</select></label>
      <label><span>Typology</span><select value={typology} onChange={event => setTypology(event.target.value)}><option value="">All typologies</option>{[...new Set(buildings.map(item => item.typology))].sort().map(item => <option key={item}>{item}</option>)}</select></label>
    </div>
    <button className="button map-toggle" onClick={() => setListView(current => !current)}>{listView ? 'Show map' : 'Show list'}</button>
    {(mapError && !mapReady) && <p role="status">The map could not load. You can still browse the buildings below.</p>}
    <div className={listView ? 'map-layout list-only' : 'map-layout'}>
      <div className="map-visual">
        <div className="map-canvas" ref={root} aria-label="Interactive architecture map" />
        <p className="map-credit">Tiles by <a href="https://openfreemap.org/">OpenFreeMap</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a></p>
        {preview && <div className="map-preview"><p className="label">{preview.typology}</p><Link href={`/buildings/${preview.slug}`}>{preview.name} ↗</Link></div>}
      </div>
      <div className="map-list">
        {results.map(item => <div key={item.id} className="map-row">
          <Link href={`/buildings/${item.slug}`}>{item.name}</Link>
          <button className="button" aria-pressed={selected === item.id} onClick={() => { setSelected(item.id); setListView(false) }}>Locate</button>
          <p className="label">{item.neighborhood ?? item.cities?.name}</p>
        </div>)}
        {results.length === 0 && <p>No buildings match these filters.</p>}
      </div>
    </div>
  </>
}
