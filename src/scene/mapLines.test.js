import { describe, expect, it } from 'vitest'
import { destinations } from '../content/destinations.js'
import { getSceneDestinations } from './layout.js'
import { getGridAnchor, getGridRings, getOrbitOpacity } from './mapLines.js'
import { SCALE_LAYERS } from './scaleLayers.js'
import { getLayerView } from './scaleView.js'

const bodies = getSceneDestinations(destinations, new Date('2026-12-26T00:00:00Z'))
const byId = (id) => bodies.find((body) => body.id === id)
const layer = (id) => getLayerView(SCALE_LAYERS.find((item) => item.id === id), bodies)

describe('orbits', () => {
  it('start at the body and close on themselves', () => {
    for (const id of ['mercury', 'earth', 'pluto', 'moon', 'titan']) {
      const { position, parentId, orbitPath } = byId(id)
      const relative = position.map((value, axis) => value - byId(parentId).position[axis])
      const size = Math.hypot(...relative)
      expect(Math.hypot(...orbitPath[0].map((value, axis) => value - relative[axis])) / size).toBeLessThan(1e-9)
      expect(Math.hypot(...orbitPath.at(-1).map((value, axis) => value - relative[axis])) / size).toBeLessThan(1e-9)
    }
  })

  it('follow the real ellipse: Mercury goes from 0.307 to 0.467 AU', () => {
    const distances = byId('mercury').orbitPath.map((point) => Math.hypot(...point))
    expect(Math.min(...distances)).toBeCloseTo(0.307, 2)
    expect(Math.max(...distances)).toBeCloseTo(0.467, 2)
  })

  it('exist only for planets and moons', () => {
    expect(byId('sun').orbitPath).toBeNull()
    expect(byId('sirius').orbitPath).toBeNull()
  })

  it('show in their own layer and hide far inside or far outside it', () => {
    expect(getOrbitOpacity(1, 4.5)).toBe(1)
    expect(getOrbitOpacity(1, 0.0003)).toBe(0)
    expect(getOrbitOpacity(1, 1e5)).toBe(0)
  })
})

describe('distance grid', () => {
  it('measures from the body in view, and from its parent once it merges there', () => {
    const { position } = byId('earth')
    expect(getGridAnchor({ focus: position, span: 0.0003 }, bodies).id).toBe('earth')
    expect(getGridAnchor({ focus: position, span: 95 }, bodies).id).toBe('sun')
    expect(getGridAnchor(layer('galaxy'), bodies).id).toBe('sun')
  })

  it('uses round distances in the unit of the current layer', () => {
    expect(getGridRings(layer('earth-moon').span).map(({ label }) => label)).toContain('1.000.000 km')
    expect(getGridRings(layer('solar-system').span).map(({ label }) => label)).toContain('50 UA')
    expect(getGridRings(layer('nearby-stars').span).map(({ label }) => label)).toContain('10 anos-luz')
  })

  it('draws no ring inside the body it measures from', () => {
    const { realRadius } = byId('earth')
    const rings = getGridRings(realRadius * 5.8, realRadius)
    expect(rings.map(({ label }) => label)).toContain('10.000 km')
    for (const { radius } of rings) expect(radius).toBeGreaterThan(realRadius)
  })

  it('keeps a handful of visible rings at every scale', () => {
    for (let span = 1e-5; span < 2e10; span *= 1.7) {
      const rings = getGridRings(span)
      expect(rings.length).toBeGreaterThanOrEqual(3)
      expect(rings.length).toBeLessThanOrEqual(6)
      for (const { opacity } of rings) expect(opacity).toBeGreaterThan(0)
    }
  })
})
