import { describe, expect, it } from 'vitest'
import {
  averageDirection,
  circleOutline,
  ellipseOutline,
  latLonToVector3,
  maxAngularRadius,
  outlineToVectors,
} from './sphericalPatch.js'

describe('latLonToVector3', () => {
  it('puts the north pole on +Y and the prime meridian on +Z', () => {
    const pole = latLonToVector3(0, 90)
    expect(pole.y).toBeCloseTo(1)

    const greenwich = latLonToVector3(0, 0)
    expect(greenwich.z).toBeCloseTo(1)

    const east = latLonToVector3(90, 0)
    expect(east.x).toBeCloseTo(1)
  })

  it('returns unit vectors', () => {
    expect(latLonToVector3(137, -42).length()).toBeCloseTo(1)
  })
})

describe('maxAngularRadius', () => {
  it('measures the farthest vertex from the centre of the outline', () => {
    const vectors = outlineToVectors(circleOutline(20, -30, 15))
    const centre = averageDirection(vectors)

    expect(centre.angleTo(latLonToVector3(20, -30))).toBeCloseTo(0, 5)
    expect(maxAngularRadius(vectors, centre)).toBeCloseTo((15 * Math.PI) / 180, 2)
  })
})

describe('ellipseOutline', () => {
  it('spans the requested extent around its centre', () => {
    const outline = ellipseOutline(30, 10, 20, 6, 0, 32)
    const vectors = outlineToVectors(outline)
    const centre = latLonToVector3(30, 10)

    expect(maxAngularRadius(vectors, centre)).toBeCloseTo((10 * Math.PI) / 180, 2)
  })

  it('is deterministic', () => {
    expect(ellipseOutline(12, -4, 9, 3, 25)).toEqual(ellipseOutline(12, -4, 9, 3, 25))
  })
})
