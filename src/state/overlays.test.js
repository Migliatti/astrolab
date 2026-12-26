import { describe, expect, it } from 'vitest'
import { topEscapeLayer } from './overlays.js'

const closed = { onboardingOpen: false, settingsOpen: false, navOpen: false, panelExpanded: false }

describe('topEscapeLayer (qual camada o Esc fecha)', () => {
  it('nada aberto: Esc não faz nada', () => {
    expect(topEscapeLayer(closed)).toBeNull()
  })

  it('cada camada aberta sozinha é a que o Esc fecha', () => {
    expect(topEscapeLayer({ ...closed, onboardingOpen: true })).toBe('onboarding')
    expect(topEscapeLayer({ ...closed, settingsOpen: true })).toBe('settings')
    expect(topEscapeLayer({ ...closed, navOpen: true })).toBe('nav')
    expect(topEscapeLayer({ ...closed, panelExpanded: true })).toBe('panel')
  })

  it('a camada modal vem antes da navegação e do painel', () => {
    expect(topEscapeLayer({ ...closed, onboardingOpen: true, navOpen: true, panelExpanded: true })).toBe('onboarding')
    expect(topEscapeLayer({ ...closed, settingsOpen: true, panelExpanded: true })).toBe('settings')
  })

  it('a navegação fecha antes do painel expandido', () => {
    expect(topEscapeLayer({ ...closed, navOpen: true, panelExpanded: true })).toBe('nav')
  })
})
