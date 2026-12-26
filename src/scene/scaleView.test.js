import { describe, expect, it } from 'vitest'
import { destinations } from '../content/destinations.js'
import { getSceneDestinations } from './layout.js'
import { SCALE_LAYERS } from './scaleLayers.js'
import {
  clampSpan, formatSpan, getActiveLayerId, getLayerView, MAX_SPAN, placeBody, VIEW_DISTANCE,
} from './scaleView.js'

const bodies = getSceneDestinations(destinations, new Date('2026-12-26T00:00:00Z'))
const byId = (id) => bodies.find((body) => body.id === id)
const camera = [0, 0, VIEW_DISTANCE]
const layer = (id) => getLayerView(SCALE_LAYERS.find((item) => item.id === id), bodies)
const place = (id, view, options) => placeBody({
  body: byId(id), parent: bodies.find((body) => body.id === byId(id).parentId), view, camera, ...options,
})
const visible = (view) => bodies.filter(({ id }) => place(id, view).presence > 0.5).map(({ id }) => id)

describe('scale view', () => {
  it('draws a nearby body at its true size and position', () => {
    const earth = byId('earth')
    const placed = place('earth', { focus: earth.position, span: earth.realRadius * 6 })

    expect(placed.position.every((value) => Math.abs(value) < 1e-6)).toBe(true)
    expect(placed.radius).toBeCloseTo(VIEW_DISTANCE / 6)
  })

  it('peels off in layers as the visitor zooms out', () => {
    expect(visible(layer('earth-moon'))).toEqual(expect.arrayContaining(['earth', 'moon']))

    const solar = visible(layer('solar-system'))
    expect(solar).toEqual(expect.arrayContaining(['sun', 'jupiter', 'neptune', 'pluto']))
    expect(solar).not.toContain('moon')
    expect(solar).not.toContain('earth')
    expect(solar).not.toContain('sirius')

    const stars = visible(layer('nearby-stars'))
    expect(stars).toEqual(expect.arrayContaining(['sun', 'sirius', 'alpha-centauri']))
    expect(stars).not.toContain('pluto')

    const galaxy = visible(layer('galaxy'))
    expect(galaxy).toEqual(expect.arrayContaining(['sun', 'milky-way', 'galactic-center']))
    expect(galaxy).not.toContain('sirius')
  })

  it('hides the galaxy and the nebulae while the visitor is inside them', () => {
    expect(visible(layer('solar-system'))).not.toContain('milky-way')
    const { position, realRadius } = byId('sagittarius-a-star')
    const near = visible({ focus: position, span: realRadius * 6 })
    expect(near).toContain('sagittarius-a-star')
    expect(near).not.toContain('galactic-center')
  })

  it('keeps every body finite and in front of the star background at any scale', () => {
    for (const { id } of bodies) {
      for (const item of SCALE_LAYERS) {
        const { position, radius } = place(id, getLayerView(item, bodies))
        expect(Number.isFinite(radius)).toBe(true)
        expect(Math.hypot(...position.map((value, axis) => value - camera[axis]))).toBeLessThanOrEqual(120.001)
      }
    }
  })

  it('never lets the camera enter the focused body or leave the map', () => {
    const { position, realRadius } = byId('jupiter')
    expect(clampSpan({ focus: position, span: 0 }, bodies)).toBeCloseTo(realRadius * 2.5)
    expect(clampSpan({ focus: position, span: Infinity }, bodies)).toBe(MAX_SPAN)
  })

  it('names the current layer, and none around a distant body', () => {
    for (const item of SCALE_LAYERS) {
      expect(getActiveLayerId(getLayerView(item, bodies), SCALE_LAYERS, bodies)).toBe(item.id)
    }
    expect(getActiveLayerId({ focus: byId('jupiter').position, span: 0.01 }, SCALE_LAYERS, bodies)).toBeNull()
    expect(getActiveLayerId({ focus: byId('sagittarius-a-star').position, span: 1.6 }, SCALE_LAYERS, bodies)).toBeNull()
  })

  it('writes the size of the view in the unit that fits', () => {
    expect(formatSpan(0.009)).toBe('1.200.000 km')
    expect(formatSpan(95)).toBe('85 UA')
    expect(formatSpan(layer('galaxy').span)).toBe('120.000 anos-luz')
  })
})
