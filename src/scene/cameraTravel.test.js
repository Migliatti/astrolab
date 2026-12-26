import { describe, expect, it } from 'vitest'
import {
  ARRIVAL_DIRECTION, getArrivalView, getFlightView, getTravelDurationMs, TRAVEL_DURATIONS_MS,
} from './cameraTravel.js'

const steps = Array.from({ length: 101 }, (_, i) => i / 100)

describe('camera travel', () => {
  const earth = { focus: [1, 0, 0], span: 0.0003 }
  const sirius = { focus: [540_000, 0, 0], span: 0.05 }

  it('starts at the origin and ends exactly at the destination', () => {
    expect(getFlightView(earth, sirius, 0)).toBe(earth)
    expect(getFlightView(earth, sirius, 1)).toBe(sirius)
  })

  it('zooms out far enough to see both ends before moving', () => {
    const peak = Math.max(...steps.map((progress) => getFlightView(earth, sirius, progress).span))
    expect(peak).toBeGreaterThan(540_000)
  })

  it('never loses the destination: when zoomed in again, it is already centred', () => {
    for (const progress of steps.filter((value) => value > 0.65)) {
      const { focus, span } = getFlightView(earth, sirius, progress)
      expect(Math.abs(focus[0] - sirius.focus[0])).toBeLessThan(span)
    }
  })

  it('zooms in and out in place without a detour', () => {
    const wide = { focus: earth.focus, span: 100 }
    for (const [from, to] of [[earth, wide], [wide, earth]]) {
      const spans = steps.map((progress) => getFlightView(from, to, progress).span)
      expect(Math.max(...spans)).toBeLessThanOrEqual(100.0001)
      expect(Math.min(...spans)).toBeGreaterThanOrEqual(0.000299)
    }
  })

  it('frames a destination by its real size', () => {
    expect(getArrivalView({ position: [1, 2, 3], realRadius: 2 })).toEqual({
      focus: [1, 2, 3], span: 2 * Math.sqrt(34),
    })
    expect(Math.hypot(...ARRIVAL_DIRECTION)).toBeCloseTo(1)
  })
})

describe('travel durations', () => {
  it('keeps one duration per travel mode, with the full trip unchanged', () => {
    expect(TRAVEL_DURATIONS_MS).toEqual({ full: 3000, short: 1200, instant: 0 })
    expect(getTravelDurationMs('short')).toBe(1200)
    expect(getTravelDurationMs('instant')).toBe(0)
  })

  it('falls back to the full duration for an unknown mode', () => {
    expect(getTravelDurationMs('warp')).toBe(3000)
    expect(getTravelDurationMs(undefined)).toBe(3000)
  })
})
