import { readFileSync } from 'node:fs'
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

describe('vidro líquido', () => {
  it('o desfoque escurece a cena, e sem suporte a ele o fundo vira quase opaco', () => {
    expect(code).toMatch(/--hud-blur:\s*blur\(\d+px\)[^;]*brightness\(\d+%\)/)
    expect(code).toMatch(/@supports not[^{]*backdrop-filter[^{]*\{\s*:root\s*\{[^}]*--hud-bg:\s*rgb\([\d ]+\/ 9\d%\)/)
  })

  it('alto contraste desliga o vidro', () => {
    expect(HIGH).toMatch(/--hud-blur:\s*none/)
    expect(HIGH).toMatch(/--hud-glint:\s*transparent/)
  })

  it('reduzir movimento desliga animações e transições', () => {
    expect(code).toMatch(/:root\[data-reduced-motion='on'\] \*[^{]*\{[^}]*animation:\s*none !important[^}]*transition:\s*none !important/)
  })

  it('os valores da leitura usam algarismos tabulares', () => {
    expect(declarations('.scene-readout__entries dd')['font-variant-numeric']).toBe('tabular-nums')
  })
})

describe('estilo global (skill visual-sites-lazarus)', () => {
  it('define seleção, cursor e barra de rolagem no tema', () => {
    expect(css).toMatch(/::selection\s*\{/)
    expect(css).toMatch(/caret-color:/)
    expect(css).toMatch(/scrollbar-color:/)
  })

  it('a interface usa a B612 hospedada no projeto', () => {
    expect(css).toMatch(/@font-face[^}]*B612[^}]*\/fonts\/b612-400\.woff2/)
  })
})

describe('alvos de toque (WCAG 2.5.8; Apple HIG: 44 pt)', () => {
  it('nenhum botão tem altura mínima abaixo de 44 px', () => {
    for (const selector of [
      'button',
      '.destination-panel__close',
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
    for (const selector of ['.destination-panel__body', '.nav-sidebar', '.settings-panel', '.investigation']) {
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

// Fundo efetivo: a cor (rgb com alfa) composta sobre o que está atrás.
function over([r, g, b, a], scene) {
  const alpha = a / 100
  return [r, g, b].map((c, i) => c * alpha + scene[i] * (1 - alpha))
}

// O vidro escurece a cena (brightness do --hud-blur) antes de a cor entrar.
function throughGlass(scene) {
  const dim = Number(ROOT.match(/brightness\((\d+)%\)/)[1]) / 100
  return scene.map((channel) => channel * dim)
}

const DARK = [3, 5, 12]
const WHITE = [255, 255, 255]
const ROOT = ruleBody(':root')
const HIGH = ruleBody(":root[data-contrast='high']")

describe('contraste dos tokens do HUD sobre o fundo real (overlay sobre cena escura e branca)', () => {
  const names = ['--hud-text', '--hud-muted', '--color-accent', '--hud-link']

  for (const surface of ['--hud-bg', '--hud-bg-solid']) {
    it(`${surface}: todo texto passa 4.5 sobre cena escura e branca`, () => {
      for (const scene of [DARK, WHITE]) {
        const backdrop = over(rgbToken(ROOT, surface), throughGlass(scene))
        for (const name of names) {
          expect(ratio(token(name), backdrop), `${name} sobre ${surface}`).toBeGreaterThanOrEqual(4.5)
        }
      }
    })

    it(`botões sobre ${surface}: texto passa 4.5, também com o ponteiro em cima`, () => {
      for (const scene of [DARK, WHITE]) {
        const glass = over(rgbToken(ROOT, surface), throughGlass(scene))
        for (const fill of ['--hud-fill', '--hud-fill-hover']) {
          expect(ratio(token('--hud-text'), over(rgbToken(ROOT, fill), glass)), fill).toBeGreaterThanOrEqual(4.5)
        }
      }
    })
  }

  it('botão principal: texto escuro passa 4.5 sobre o vidro claro', () => {
    expect(ratio(token('--color-bg'), over(rgbToken(ROOT, '--hud-primary'), DARK))).toBeGreaterThanOrEqual(4.5)
  })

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
    '.investigation', '.travel-status', '.hover-label', '.body-label', '.onboarding', '.settings-panel',
  ]

  it('nenhum componente de superfície declara fundo ou moldura próprios', () => {
    for (const selector of surfaces) {
      const d = declarations(selector)
      expect(d.background, selector).toBeUndefined()
      expect(d.border, selector).toBeUndefined()
    }
  })

  it('a classe central define fundo e moldura do HUD', () => {
    const d = declarations('.hud-surface')
    expect(d.background).toMatch(/var\(--hud-bg\)/)
    expect(d.border).toMatch(/var\(--hud-frame\)/)
  })

  it('botões usam o mesmo estilo central, com alvo de 44 px', () => {
    const d = declarations('button')
    expect(d.background).toMatch(/var\(--hud-fill\)/)
    expect(toPx(d['min-height'])).toBeGreaterThanOrEqual(44)
  })

  it('fora dos tokens não há cor escrita direto (hexadecimal ou rgb) nas regras de componente', () => {
    const body = code.replace(/:root(\[[^\]]*\])?\s*\{[^}]*\}/g, '').replace(/@font-face\s*\{[^}]*\}/g, '')
    const literal = [...body.matchAll(/(color|background|border[a-z-]*|outline|fill|accent-color)\s*:\s*([^;}]*)/g)]
      .filter(([, , value]) => /#[0-9a-fA-F]{3,6}\b|rgb\(/.test(value))
      .map(([m]) => m)
    expect(literal).toEqual([])
  })
})

describe('espaço do cartão', () => {
  it('"Ver painel completo" tem pelo menos 8 px acima, para não encostar na linha de cima', () => {
    expect(toPx(declarations('.destination-card__hint')['margin-top'])).toBeGreaterThanOrEqual(8)
  })
})

function hexRgb(h) {
  return h.match(/../g).map((x) => Number.parseInt(x, 16))
}
