import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('./index.css', import.meta.url), 'utf8')
// CSS sem comentários, para que o texto dos comentários não entre nas contas.
const code = css.replace(/\/\*[\s\S]*?\*\//g, '')

const luminance = ([r, g, b]) => {
  const lin = (c) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// Declarações finais de um seletor: a última regra que o contém vence.
function declarations(selector) {
  const found = {}
  for (const [, list, body] of code.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!list.split(',').map((s) => s.trim()).includes(selector)) continue
    for (const [, prop, value] of body.matchAll(/([a-z-]+)\s*:\s*([^;]+);/g)) {
      found[prop] = value.trim()
    }
  }
  return found
}

// px e rem (raiz de 18px, a padrão do app) em px.
const toPx = (value) => {
  const n = Number.parseFloat(value)
  return value.endsWith('rem') ? n * 18 : n
}

// Cor hexadecimal de uma variável CSS, em RGB.
function token(name) {
  const m = code.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))
  expect(m, name).not.toBeNull()
  return m[1].slice(1).match(/../g).map((h) => Number.parseInt(h, 16))
}

const BG = [5, 7, 15]

// Fundo efetivo do HUD: o token --hud-bg (rgb com alfa) composto sobre a cena.
function hudBackdrop(scene) {
  const m = code.match(/--hud-bg:\s*rgb\((\d+) (\d+) (\d+) \/ (\d+)%\)/)
  expect(m, '--hud-bg').not.toBeNull()
  const [r, g, b, a] = m.slice(1).map(Number)
  const alpha = a / 100
  return [r, g, b].map((c, i) => c * alpha + scene[i] * (1 - alpha))
}

describe('contraste sobre o fundo real do HUD (overlay de 80% sobre a cena)', () => {
  // Cena escura do canvas (#03050c) e cena branca, o pior caso (estrelas e halos).
  const DARK_SCENE = [3, 5, 12]
  const WHITE_SCENE = [255, 255, 255]

  it('texto e destaque passam 4.5 sobre a cena escura', () => {
    const backdrop = hudBackdrop(DARK_SCENE)
    expect(ratio(token('--hud-text'), backdrop)).toBeGreaterThanOrEqual(4.5)
    expect(ratio(token('--color-accent'), backdrop)).toBeGreaterThanOrEqual(4.5)
  })

  it('também sobre cena branca o texto e o destaque passam 4.5', () => {
    const backdrop = hudBackdrop(WHITE_SCENE)
    expect(ratio(token('--hud-text'), backdrop)).toBeGreaterThanOrEqual(4.5)
    expect(ratio(token('--color-accent'), backdrop)).toBeGreaterThanOrEqual(4.5)
  })
})

describe('HUD em estética de terminal (correção de 29/11/2026)', () => {
  it('texto, texto secundário e destaque têm contraste >= 4.5 no fundo da cena', () => {
    for (const name of ['--hud-text', '--hud-muted']) {
      expect(ratio(token(name), BG), name).toBeGreaterThanOrEqual(4.5)
    }
    expect(ratio(token('--color-accent'), BG)).toBeGreaterThanOrEqual(4.5)
  })

  it('leitura de dados usa a mono hospedada e colunas com algarismos tabulares', () => {
    expect(declarations('.scene-readout').font).toMatch(/var\(--font-hud\)/)
    expect(declarations('.scene-readout__entries').display).toBe('grid')
    expect(declarations('.scene-readout__entries dd')['font-variant-numeric']).toBe('tabular-nums')
  })

  it('o cursor de terminal pisca e para com reduzir movimento', () => {
    expect(declarations('.scene-readout::after').animation).toMatch(/hud-cursor-blink/)
    expect(code).toMatch(/:root\[data-reduced-motion='on'\] \.scene-readout::after\s*\{\s*animation:\s*none/)
  })

  it('a JetBrains Mono está hospedada em public/fonts, com a licença OFL', () => {
    expect(css).toMatch(/font-family:\s*'JetBrains Mono'[^}]*\/fonts\/jetbrains-mono-400\.woff2/)
    expect(css).toMatch(/--font-hud:\s*'JetBrains Mono'/)
    expect(existsSync(new URL('../public/fonts/jetbrains-mono-400.woff2', import.meta.url))).toBe(true)
    expect(existsSync(new URL('../public/fonts/LICENSE-JetBrainsMono.txt', import.meta.url))).toBe(true)
  })
})

describe('estilo global (skill visual-sites-lazarus)', () => {
  it('define seleção, cursor e barra de rolagem no tema', () => {
    expect(css).toMatch(/::selection\s*\{/)
    expect(css).toMatch(/caret-color:/)
    expect(css).toMatch(/scrollbar-color:/)
  })

  it('o resto da interface segue na Inter hospedada no projeto', () => {
    expect(css).toMatch(/@font-face[^}]*Inter[^}]*\/fonts\/inter-400\.woff2/)
  })
})

describe('alvos de toque (WCAG 2.5.8; Apple HIG: 44 pt)', () => {
  it('nenhum botão tem altura mínima abaixo de 44 px', () => {
    for (const selector of [
      'button',
      '.destination-panel__close',
      '.formula__toggle',
      '.destination-card__hint',
      '.destination-card--open .destination-card__tab',
      '.travel-status button',
    ]) {
      const minHeight = declarations(selector)['min-height']
      expect(minHeight, selector).toBeDefined()
      expect(toPx(minHeight), selector).toBeGreaterThanOrEqual(44)
    }
  })

  it('links das fontes também têm 44 px de altura', () => {
    expect(toPx(declarations('.destination-panel__sources a')['min-height'])).toBeGreaterThanOrEqual(44)
  })
})

describe('gestos no celular', () => {
  it('a tela 3D declara touch-action none, e o OrbitControls cuida dos gestos', () => {
    expect(declarations('.exploration-scene canvas')['touch-action']).toMatch(/^none/)
  })

  it('painéis que rolam não passam a rolagem para a página', () => {
    for (const selector of ['.destination-panel__body', '.nav-sidebar', '.settings-panel']) {
      expect(declarations(selector)['overscroll-behavior'], selector).toBe('contain')
    }
  })
})

// Corpo de uma regra CSS pelo seletor exato (primeira ocorrência).
function ruleBody(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const m = code.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`))
  expect(m, selector).not.toBeNull()
  return m[1]
}

// Cor rgb(r g b / a%) de uma variável dentro de um corpo de regra.
function rgbToken(body, name) {
  const m = body.match(new RegExp(`${name}:\\s*rgb\\((\\d+) (\\d+) (\\d+) / (\\d+)%\\)`))
  expect(m, name).not.toBeNull()
  return m.slice(1).map(Number)
}

// Fundo efetivo: o overlay (rgb com alfa) composto sobre a cena.
function over([r, g, b, a], scene) {
  const alpha = a / 100
  return [r, g, b].map((c, i) => c * alpha + scene[i] * (1 - alpha))
}

const DARK = [3, 5, 12]
const WHITE = [255, 255, 255]
const ROOT = ruleBody(':root')
const HIGH = ruleBody(":root[data-contrast='high']")

describe('contraste dos tokens do HUD sobre o fundo real (overlay sobre cena escura e branca)', () => {
  const pairs = [
    ['superfície --hud-bg', '--hud-bg', ['--hud-text', '--hud-muted', '--hud-accent', '--hud-link']],
    ['botão --hud-bg-solid', '--hud-bg-solid', ['--hud-text', '--hud-accent']],
    ['hover --hud-bg-hover', '--hud-bg-hover', ['--hud-text', '--hud-accent']],
  ]
  for (const [label, bgName, textNames] of pairs) {
    it(`${label}: texto e destaque passam 4.5 sobre cena escura e branca`, () => {
      const bgToken = rgbToken(ROOT, bgName)
      for (const scene of [DARK, WHITE]) {
        const backdrop = over(bgToken, scene)
        for (const name of textNames) {
          const color = name === '--hud-link' ? hexRgb('9fd0ff') : name === '--hud-accent' ? token('--color-accent') : token(name)
          expect(ratio(color, backdrop), `${name} sobre ${bgName}`).toBeGreaterThanOrEqual(4.5)
        }
      }
    })
  }

  it('alto contraste: texto e notas passam 4.5 sobre o fundo (97%), na cena escura e na branca', () => {
    const bgToken = rgbToken(HIGH, '--hud-bg')
    const muted = hexRgb('ccd5ea')
    for (const scene of [DARK, WHITE]) {
      expect(ratio(token('--hud-text'), over(bgToken, scene))).toBeGreaterThanOrEqual(4.5)
      expect(ratio(muted, over(bgToken, scene))).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('componentes usam só as classes centrais (sem estilo de superfície duplicado)', () => {
  const surfaces = [
    '.destination-card', '.destination-panel', '.nav-sidebar', '.scene-readout',
    '.travel-status', '.hover-label', '.body-label', '.onboarding', '.settings-panel',
  ]

  it('nenhum componente de superfície declara fundo ou moldura próprios', () => {
    for (const selector of surfaces) {
      const d = declarations(selector)
      expect(d.background, selector).toBeUndefined()
      expect(d.border, selector).toBeUndefined()
    }
  })

  it('a classe central define fonte, fundo e moldura do HUD', () => {
    const d = declarations('.hud-surface')
    expect(d['font-family']).toMatch(/var\(--font-hud\)/)
    expect(d.background).toMatch(/var\(--hud-bg\)/)
    expect(d.border).toMatch(/var\(--hud-frame\)/)
  })

  it('botões usam o mesmo estilo central, com alvo de 44 px', () => {
    const d = declarations('button')
    expect(d['font-family']).toMatch(/var\(--font-hud\)/)
    expect(d.background).toMatch(/var\(--hud-bg-solid\)/)
    expect(toPx(d['min-height'])).toBeGreaterThanOrEqual(44)
  })

  it('a Inter fica só em texto corrido longo (.hud-prose e impacto do destino)', () => {
    expect(declarations('.hud-prose')['font-family']).toMatch(/var\(--font-sans\)/)
    expect(declarations('.destination-panel__impact')['font-family']).toMatch(/var\(--font-sans\)/)
  })

  it('fora dos tokens não há cor escrita direto (hexadecimal ou rgb) nas regras de componente', () => {
    const body = code.replace(/:root(\[[^\]]*\])?\s*\{[^}]*\}/g, '').replace(/@font-face\s*\{[^}]*\}/g, '')
    const literal = [...body.matchAll(/(color|background|border[a-z-]*|outline|fill|accent-color)\s*:\s*([^;}]*)/g)]
      .filter(([, , value]) => /#[0-9a-fA-F]{3,6}\b|rgb\(/.test(value))
      .map(([m]) => m)
    expect(literal).toEqual([])
  })
})

describe('espaço do cartão e leitura no celular (rodada 3)', () => {
  it('"Ver painel completo" tem pelo menos 8 px acima, para não encostar na linha de cima', () => {
    expect(toPx(declarations('.destination-card__hint')['margin-top'])).toBeGreaterThanOrEqual(8)
  })

  it('a leitura de dados no celular abre por um botão de 44 px no canto superior', () => {
    expect(declarations('.scene-readout-dock').top).toMatch(/0\.75rem/)
    expect(toPx(declarations('.scene-readout-toggle')['min-height'])).toBeGreaterThanOrEqual(44)
  })
})

function hexRgb(h) {
  return h.match(/../g).map((x) => Number.parseInt(x, 16))
}
