import { describe, expect, it } from 'vitest'
import { circleOutline } from './sphericalPatch.js'
import { toMapPath, unwrapOutline } from './surfacePaths.js'

describe('unwrapOutline', () => {
  it('keeps an outline continuous across the date line', () => {
    expect(unwrapOutline([[170, 0], [-170, 5], [175, 10]])).toEqual([[170, 0], [190, 5], [175, 10]])
  })
})

describe('toMapPath', () => {
  it('leaves an ordinary outline as it is', () => {
    const outline = [[0, 0], [10, 0], [5, 10]]
    expect(toMapPath(outline)).toEqual(outline)
  })

  it.each([[90, 14], [-90, 12]])('closes a cap over the pole at %i', (latitude, size) => {
    const path = toMapPath(circleOutline(0, latitude, size))
    const longitudes = path.map(([longitude]) => longitude)

    expect(Math.max(...longitudes) - Math.min(...longitudes)).toBeCloseTo(360, 0)
    expect(path.at(-1)[1]).toBe(latitude)
    expect(path.at(-2)[1]).toBe(latitude)
  })
})
