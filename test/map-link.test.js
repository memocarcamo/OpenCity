import assert from 'node:assert/strict'
import test from 'node:test'
import { isLocated, mapHref, resolveSelection, withSelection } from '../lib/map-link.ts'

const palace = { slug: 'palacio-nacional', latitude: 13.6977278, longitude: -89.19205 }
const theater = { slug: 'teatro-nacional-san-salvador', latitude: 13.6985972, longitude: -89.190375 }
const unlocated = { slug: 'no-coordinates', latitude: null, longitude: null }
const buildings = [palace, theater, unlocated]

test('map links encode the building slug', () => {
  assert.equal(mapHref('palacio-nacional'), '/map?building=palacio-nacional')
  assert.equal(mapHref('a b&c'), '/map?building=a%20b%26c')
})

test('selection resolves only published buildings with coordinates', () => {
  assert.equal(resolveSelection('teatro-nacional-san-salvador', buildings), theater)
  assert.equal(resolveSelection(['palacio-nacional', 'teatro-nacional-san-salvador'], buildings), palace)
  assert.equal(resolveSelection('no-coordinates', buildings), null)
  assert.equal(resolveSelection('unknown', buildings), null)
  assert.equal(resolveSelection('', buildings), null)
  assert.equal(resolveSelection(null, buildings), null)
  assert.equal(resolveSelection(undefined, buildings), null)
  assert.equal(isLocated({ slug: 'x', latitude: Number.NaN, longitude: 1 }), false)
})

test('selection URLs keep other parameters', () => {
  assert.equal(withSelection('https://example.com/map?view=list', 'palacio-nacional').search, '?view=list&building=palacio-nacional')
  assert.equal(withSelection('https://example.com/map?building=palacio-nacional', null).search, '')
})
