import { describe, expect, it } from 'vitest'
import { pickTabStops, trapTabTarget } from './focusTrap.js'

describe('trapTabTarget (foco preso em diálogo)', () => {
  it('Tab no último elemento volta ao primeiro', () => {
    expect(trapTabTarget({ count: 3, index: 2, shiftKey: false })).toBe(0)
  })

  it('Shift+Tab no primeiro vai ao último', () => {
    expect(trapTabTarget({ count: 3, index: 0, shiftKey: true })).toBe(2)
  })

  it('foco fora do diálogo entra por uma das bordas', () => {
    expect(trapTabTarget({ count: 3, index: -1, shiftKey: false })).toBe(0)
    expect(trapTabTarget({ count: 3, index: -1, shiftKey: true })).toBe(2)
  })

  it('no meio da lista o navegador cuida do Tab', () => {
    expect(trapTabTarget({ count: 3, index: 1, shiftKey: false })).toBeNull()
    expect(trapTabTarget({ count: 3, index: 1, shiftKey: true })).toBeNull()
  })

  it('sem elementos focáveis não há para onde mover', () => {
    expect(trapTabTarget({ count: 0, index: -1, shiftKey: false })).toBeNull()
  })
})

describe('pickTabStops (paradas de Tab reais)', () => {
  const button = { type: 'button' }
  const radio = (name, checked = false, extra = {}) => ({ type: 'radio', name, checked, ...extra })

  it('mantém botões e checkboxes', () => {
    const items = [button, { type: 'checkbox' }]
    expect(pickTabStops(items)).toEqual(items)
  })

  it('num grupo de radios só o marcado recebe Tab', () => {
    const items = [radio('viagem'), radio('viagem', true), radio('viagem')]
    expect(pickTabStops(items)).toEqual([items[1]])
  })

  it('sem marcado, o primeiro do grupo recebe Tab', () => {
    const items = [radio('movimento'), radio('movimento')]
    expect(pickTabStops(items)).toEqual([items[0]])
  })

  it('grupos diferentes não se afetam, e desabilitados saem', () => {
    const items = [radio('a', true), radio('b'), radio('b', false, { disabled: true }), button]
    expect(pickTabStops(items)).toEqual([items[0], items[1], button])
  })
})
