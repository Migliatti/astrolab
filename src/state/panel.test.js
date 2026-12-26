import { describe, expect, it } from 'vitest'

import { collapsePanel, createPanelState, expandPanel } from './panel.js'

describe('panel state', () => {
  it('starts as the facts card', () => {
    expect(createPanelState()).toEqual({ mode: 'card' })
  })

  it('expands and collapses back to the card', () => {
    const expanded = expandPanel(createPanelState())

    expect(expanded).toEqual({ mode: 'expanded' })
    expect(collapsePanel(expanded)).toEqual({ mode: 'card' })
  })

  it('never mutates the previous state', () => {
    const initial = createPanelState()

    collapsePanel(expandPanel(initial))

    expect(initial).toEqual({ mode: 'card' })
  })
})
