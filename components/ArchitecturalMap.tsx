'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowUpRight, X } from 'lucide-react'
import type { Map as MapInstance, Marker } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { Building } from '../lib/catalog'
import { buildingParam, resolveSelection, withSelection } from '../lib/map-link'
import { coverImage, factsLine, placeLine } from '../lib/presentation'

export type MappedBuilding = Building & { latitude: number; longitude: number }
type View = 'map' | 'list'

const styleUrl = 'https://tiles.openfreemap.org/styles/positron'
// The bundler rewrites MapLibre's own import.meta.url lookup, which leaves the
// worker URL empty and loads the page as the worker. Reference the self-contained
// worker explicitly so it is emitted as a static asset.
const workerUrl = new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url)

function webglAvailable() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// On wider screens the selection card overlays the bottom of the map, so keep
// selected markers clear of it.
function cameraPadding() {
  const overlay = window.matchMedia('(min-width: 761px)').matches
  return { top: 48, right: 48, left: 48, bottom: overlay ? 240 : 48 }
}

export function ArchitecturalMap({ buildings }: { buildings: MappedBuilding[] }) {
  const root = useRef<HTMLDivElement>(null)
  const map = useRef<MapInstance | null>(null)
  const markers = useRef<Map<string, Marker>>(new Map())
  const [mapReady, setMapReady] = useState(false)
  const [mapFailed, setMapFailed] = useState(false)
  const [view, setView] = useState<View>('map')
  const [query, setQuery] = useState('')
  const [style, setStyle] = useState('')
  const [typology, setTypology] = useState('')

  // The URL is the source of truth for the selection, so links, reloads and
  // back/forward navigation all agree with the marker and the card.
  const params = useSearchParams()
  const requested = params.get(buildingParam)
  const selected = resolveSelection(requested, buildings)
  const invalidRequest = Boolean(requested) && !selected
  const initialSelection = useRef(selected)

  const results = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase()
    return buildings.filter(item =>
      (!style || item.style === style) && (!typology || item.typology === typology)
      && [item.name, item.neighborhood, item.cities?.name].some(value => value?.toLocaleLowerCase().includes(needle)))
  }, [buildings, query, style, typology])
  const preview = selected && results.some(item => item.slug === selected.slug) ? selected : null
  const styles = useMemo(() => [...new Set(buildings.flatMap(item => item.style ?? []))].sort(), [buildings])
  const typologies = useMemo(() => [...new Set(buildings.map(item => item.typology))].sort(), [buildings])

  const select = useCallback((slug: string | null) => {
    window.history.replaceState(null, '', withSelection(window.location.href, slug))
  }, [])

  // Load MapLibre only on the map page, and only when WebGL is available.
  useEffect(() => {
    let active = true
    const bySlug = markers.current
    if (!buildings.length) return
    const library = webglAvailable() ? import('maplibre-gl') : Promise.reject(new Error('WebGL is unavailable'))
    library.then(({ Map, Marker, NavigationControl, LngLatBounds, setWorkerUrl }) => {
      if (!active || !root.current) return
      setWorkerUrl(workerUrl.href)
      const start = initialSelection.current
      const instance = new Map({
        container: root.current,
        style: styleUrl,
        center: start ? [start.longitude, start.latitude] : [buildings[0].longitude, buildings[0].latitude],
        zoom: 15.5,
        cooperativeGestures: true,
        attributionControl: false,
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
        button.setAttribute('aria-label', `${building.name}, show on map`)
        button.setAttribute('aria-pressed', String(building.slug === start?.slug))
        button.addEventListener('click', () => select(building.slug))
        bySlug.set(building.slug, new Marker({ element: button }).setLngLat(point).addTo(instance))
      }
      if (start) instance.jumpTo({ center: [start.longitude, start.latitude], padding: cameraPadding() })
      else instance.fitBounds(bounds, { padding: cameraPadding(), maxZoom: 16, duration: 0 })
      instance.once('load', () => { if (active) setMapReady(true) })
      instance.on('error', () => { if (active && !instance.loaded()) setMapFailed(true) })
    }).catch(() => { if (active) setMapFailed(true) })
    return () => {
      active = false
      bySlug.clear()
      map.current?.remove()
      map.current = null
    }
  }, [buildings, select])

  // Keep markers in step with filters and the selection.
  useEffect(() => {
    for (const [slug, marker] of markers.current) {
      const element = marker.getElement()
      element.hidden = !results.some(item => item.slug === slug)
      element.setAttribute('aria-pressed', String(slug === preview?.slug))
    }
  }, [results, preview, mapReady])

  // Move the camera only when the selection itself changes.
  const selectedSlug = selected?.slug
  useEffect(() => {
    const target = buildings.find(item => item.slug === selectedSlug)
    if (!target || !map.current) return
    const center: [number, number] = [target.longitude, target.latitude]
    const padding = cameraPadding()
    if (reducedMotion()) map.current.jumpTo({ center, padding })
    else map.current.easeTo({ center, padding, duration: 450 })
  }, [selectedSlug, buildings, mapReady])

  useEffect(() => {
    if (view === 'map') map.current?.resize()
  }, [view])

  function locate(slug: string) {
    select(slug)
    setView('map')
  }

  const photo = preview && coverImage(preview)
  const layout = ['map-layout', mapFailed ? 'map-failed' : `view-${view}`].join(' ')

  return <>
    <div className="filters map-filters">
      <label><span>Search the map</span><input type="search" placeholder="Building, city or neighborhood" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label><span>Style</span><select value={style} onChange={event => setStyle(event.target.value)}><option value="">All styles</option>{styles.map(item => <option key={item}>{item}</option>)}</select></label>
      <label><span>Typology</span><select value={typology} onChange={event => setTypology(event.target.value)}><option value="">All typologies</option>{typologies.map(item => <option key={item}>{item}</option>)}</select></label>
    </div>
    <p className="sr-only" role="status">{results.length} {results.length === 1 ? 'building' : 'buildings'} on the map</p>
    {invalidRequest && <p className="map-notice" role="status">That building is not on the map yet. Showing every mapped building.</p>}
    {mapFailed && <p className="map-notice" role="status">The map could not load. Every building is listed below.</p>}
    {!mapFailed && <div className="view-switch" role="group" aria-label="Display">
      <button type="button" className="button" aria-pressed={view === 'map'} onClick={() => setView('map')}>Map</button>
      <button type="button" className="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>List · {results.length}</button>
    </div>}
    <div className={layout}>
      <div className="map-visual">
        <div className="map-canvas" ref={root} role="region" aria-label="Interactive architecture map" />
        <p className="map-credit">Tiles by <a href="https://openfreemap.org/">OpenFreeMap</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a></p>
        {preview && <article className="map-card" aria-label={`Selected: ${preview.name}`}>
          {photo && <div className="map-card-image"><Image src={photo.path} alt={photo.alt} fill sizes="112px" /></div>}
          <div className="map-card-text">
            <p className="label">{placeLine(preview)}</p>
            <h2>{preview.name}</h2>
            <p className="facts">{factsLine(preview)}</p>
            <Link href={`/buildings/${preview.slug}`} className="map-card-link">Read the profile <ArrowUpRight size={15} aria-hidden /></Link>
          </div>
          <button type="button" className="map-card-close" aria-label="Clear selection" onClick={() => select(null)}><X size={17} aria-hidden /></button>
        </article>}
      </div>
      <div className="map-list" aria-label="Mapped buildings">
        {results.map(item => {
          const thumb = coverImage(item)
          const current = item.slug === selected?.slug
          return <div key={item.id} className={current ? 'map-row current' : 'map-row'}>
            <div className="map-row-image">{thumb && <Image src={thumb.path} alt="" fill sizes="72px" />}</div>
            <div>
              <p className="label">{placeLine(item)}</p>
              <Link href={`/buildings/${item.slug}`} aria-current={current ? 'true' : undefined}>{item.name}</Link>
              <p className="facts">{factsLine(item)}</p>
            </div>
            {!mapFailed && <button type="button" className="button" aria-pressed={current} aria-label={`Locate ${item.name} on the map`} onClick={() => locate(item.slug)}>Locate</button>}
          </div>
        })}
        {results.length === 0 && <p className="empty">No buildings match these filters. <button type="button" className="text-button" onClick={() => { setQuery(''); setStyle(''); setTypology('') }}>Clear filters</button></p>}
      </div>
    </div>
  </>
}
