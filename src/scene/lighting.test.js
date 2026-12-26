import { describe, expect, it } from 'vitest'
import { getLightDirection } from './lighting.js'

describe('getLightDirection', () => {
  it('lights a body from the side where the Sun is', () => {
    expect(getLightDirection([5, 0, 0])[0]).toBeLessThan(0)
    expect(getLightDirection([-30, 0, -7])[0]).toBeGreaterThan(0)
  })

  it('keeps part of the lit face towards the visitor, as a unit vector', () => {
    for (const position of [[0, 0, 0], [35, 0.5, 18], [0, 0, 30], [0, 0, -1]]) {
      const direction = getLightDirection(position)
      expect(direction[2]).toBeGreaterThan(0)
      expect(Math.hypot(...direction)).toBeCloseTo(1)
    }
  })
})
