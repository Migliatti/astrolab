import { describe, expect, it } from 'vitest'
import { destinations } from '../content/destinations.js'
import {
  AU_PER_LIGHT_YEAR, GALACTIC_CENTER_DIRECTION, GALACTIC_POLE, getSceneDestinations, KM_PER_AU,
} from './layout.js'

const DATE = new Date('2026-12-26T00:00:00Z')
const bodies = Object.fromEntries(getSceneDestinations(destinations, DATE).map((body) => [body.id, body]))
const distance = (a, b) => Math.hypot(...bodies[a].position.map((value, i) => value - bodies[b].position[i]))

describe('scene layout', () => {
  it('keeps real distances between bodies', () => {
    expect(distance('earth', 'sun')).toBeCloseTo(0.983, 2)
    expect(distance('moon', 'earth') * KM_PER_AU).toBeCloseTo(384_400, -1)
    expect(distance('io', 'jupiter') * KM_PER_AU).toBeCloseTo(422_000, -1)
    expect(distance('sirius', 'sun') / AU_PER_LIGHT_YEAR).toBeCloseTo(8.6)
    expect(distance('galactic-center', 'sun') / AU_PER_LIGHT_YEAR).toBeCloseTo(27_000)
  })

  it('keeps real proportions between sizes', () => {
    expect(bodies.sun.realRadius / bodies.earth.realRadius).toBeCloseTo(110, 0)
    expect(bodies.moon.realRadius / bodies.earth.realRadius).toBeCloseTo(0.273, 2)
  })

  it('has the galactic centre lying on the galactic plane', () => {
    const dot = GALACTIC_CENTER_DIRECTION.reduce((sum, value, i) => sum + value * GALACTIC_POLE[i], 0)
    expect(Math.abs(dot)).toBeLessThan(0.01)
  })

  it('maps every catalogue destination without mutating its scientific content', () => {
    const original = structuredClone(destinations)
    expect(getSceneDestinations(destinations).map(({ id }) => id)).toEqual(destinations.map(({ id }) => id))
    expect(destinations).toEqual(original)
  })
})
