import { describe, expect, it } from 'vitest'
import { destinations } from '../content/destinations.js'
import { hudLabelFor, SHORT_HUD_LABELS } from './hudLabels.js'

describe('hudLabelFor (rótulo curto só de apresentação)', () => {
  it('encurta o rótulo no estilo de linha de comando', () => {
    expect(hudLabelFor('Distância média do Sol')).toEqual({
      short: 'dist_sol',
      full: 'Distância média do Sol',
    })
  })

  it('rótulo sem abreviação conhecida devolve o próprio texto', () => {
    expect(hudLabelFor('Rótulo novo')).toEqual({ short: 'Rótulo novo', full: 'Rótulo novo' })
  })

  it('nunca altera o texto completo do conteúdo', () => {
    for (const destination of destinations) {
      for (const { label } of destination.coordinates.entries) {
        expect(hudLabelFor(label).full).toBe(label)
      }
    }
  })
})

describe('SHORT_HUD_LABELS', () => {
  it('cobre todo rótulo de coordenadas do catálogo', () => {
    const labels = new Set(
      destinations.flatMap((destination) => destination.coordinates.entries.map(({ label }) => label)),
    )
    for (const label of labels) {
      expect(SHORT_HUD_LABELS[label], label).toBeDefined()
    }
  })

  it('os nomes curtos são únicos e em minúsculas com sublinhado', () => {
    const shorts = Object.values(SHORT_HUD_LABELS)
    expect(new Set(shorts).size).toBe(shorts.length)
    for (const short of shorts) expect(short).toMatch(/^[a-z_]+$/)
  })
})
