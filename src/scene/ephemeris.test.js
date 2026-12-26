import { describe, expect, it } from 'vitest'
import { getMoonLongitude, getPlanetPosition } from './ephemeris.js'

// Referência: JPL Horizons, 26/12/2026 00:00, eclíptica J2000, em UA.
const DATE = new Date('2026-12-26T00:00:00Z')
const HORIZONS = {
  earth: [-0.06573, 0.9813, -0.00006],
  mars: [-0.96063, 1.33177, 0.05146],
  jupiter: [-3.96061, 3.57202, 0.07378],
  pluto: [20.19424, -29.27815, -2.70777],
}

describe('ephemeris', () => {
  it.each(Object.entries(HORIZONS))('puts %s where JPL Horizons does, within 0.5%%', (id, [x, y, z]) => {
    const position = getPlanetPosition(id, DATE)
    const error = Math.hypot(position[0] - x, position[1] - z, position[2] + y)

    expect(error / Math.hypot(x, y, z)).toBeLessThan(0.005)
  })

  it('puts the Moon in the right direction, within 3 degrees', () => {
    const expected = Math.atan2(2.050008, -1.249388) * 180 / Math.PI
    const difference = ((getMoonLongitude(DATE) - expected + 540) % 360 + 360) % 360 - 180

    expect(Math.abs(difference)).toBeLessThan(3)
  })
})
