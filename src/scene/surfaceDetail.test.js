import { expect, it } from 'vitest'
import { getBodySurface, SURFACE_IDS } from './bodySurfaces.js'
import { getSurfaceDetail } from './surfaceDetail.js'

it('gives every surface its fine texture, and craters only where the data allows', () => {
  for (const id of SURFACE_IDS) {
    const detail = getSurfaceDetail(id)
    expect(detail, id).toBeDefined()
    if (getBodySurface(id).bands) expect(detail.craters, id).toBe(0)
  }
  expect(getSurfaceDetail('europa').craters).toBe(0)
  expect(getSurfaceDetail('mercury').craters).toBeGreaterThan(0)
})
