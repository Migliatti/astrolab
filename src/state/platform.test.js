import { describe, expect, it } from 'vitest'

import { isReadoutHiddenDuringTravel, PLATFORMS, readPlatform, readoutStartsCollapsed } from './platform.js'

describe('readPlatform', () => {
  it('reads a coarse pointer as touch and anything else as desktop', () => {
    const media = (matches) => ({ matchMedia: () => ({ matches }) })

    expect(readPlatform(media(true))).toBe(PLATFORMS.touch)
    expect(readPlatform(media(false))).toBe(PLATFORMS.desktop)
  })

  it('falls back to desktop where matchMedia does not exist', () => {
    expect(readPlatform({})).toBe(PLATFORMS.desktop)
    expect(readPlatform(undefined)).toBe(PLATFORMS.desktop)
  })
})

describe('readoutStartsCollapsed', () => {
  it('no celular a leitura começa recolhida, para não cobrir a cena; no desktop, aberta', () => {
    expect(readoutStartsCollapsed(PLATFORMS.touch)).toBe(true)
    expect(readoutStartsCollapsed(PLATFORMS.desktop)).toBe(false)
  })
})

describe('isReadoutHiddenDuringTravel', () => {
  it('no celular a leitura sai da tela durante a viagem, para o aviso nunca cobri-la', () => {
    expect(isReadoutHiddenDuringTravel(PLATFORMS.touch, true)).toBe(true)
    expect(isReadoutHiddenDuringTravel(PLATFORMS.touch, false)).toBe(false)
  })

  it('no desktop a leitura fica visível durante a viagem (o aviso fica no topo central, longe dela)', () => {
    expect(isReadoutHiddenDuringTravel(PLATFORMS.desktop, true)).toBe(false)
  })
})
