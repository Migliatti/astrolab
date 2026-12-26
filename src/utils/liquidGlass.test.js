import { describe, expect, it } from 'vitest'
import { buildLensPixels } from './liquidGlass.js'

const lens = { width: 60, height: 40, radius: 20, bezel: 10 }
const at = (x, y) => {
  const index = (y * lens.width + x) * 4
  return [...buildLensPixels(lens).slice(index, index + 2)]
}

describe('buildLensPixels', () => {
  it('leaves the middle of the glass undistorted', () => {
    expect(at(30, 20)).toEqual([128, 128])
  })

  it('bends each edge inwards, and only across that edge', () => {
    expect(at(0, 20)[0]).toBeGreaterThan(160)
    expect(at(59, 20)[0]).toBeLessThan(96)
    expect(at(30, 0)[1]).toBeGreaterThan(160)
    expect(at(30, 39)[1]).toBeLessThan(96)
    expect(at(30, 0)[0]).toBe(128)
  })

  it('gets stronger towards the rim', () => {
    expect(at(1, 20)[0]).toBeGreaterThan(at(6, 20)[0])
  })
})
