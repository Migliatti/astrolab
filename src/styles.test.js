import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('./index.css', import.meta.url), 'utf8')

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
const blend = (fg, bg, alpha) => fg.map((c, i) => Math.round(c * alpha + bg[i] * (1 - alpha)))

describe('estilo global (skill visual-sites-lazarus)', () => {
  it('leitura de dados da cena tem contraste >= 4.5 em repouso', () => {
    const m = css.match(/\.scene-readout \{[^}]*color: rgb\((\d+) (\d+) (\d+) \/ (\d+)%\)/)
    expect(m).not.toBeNull()
    const [r, g, b, a] = m.slice(1).map(Number)
    const bg = [5, 7, 15]
    expect(ratio(blend([r, g, b], bg, a / 100), bg)).toBeGreaterThanOrEqual(4.5)
  })

  it('define seleção, cursor e barra de rolagem no tema', () => {
    expect(css).toMatch(/::selection\s*\{/)
    expect(css).toMatch(/caret-color:/)
    expect(css).toMatch(/scrollbar-color:/)
  })

  it('usa a fonte Inter hospedada no projeto', () => {
    expect(css).toMatch(/@font-face[^}]*Inter[^}]*\/fonts\/inter-400\.woff2/)
  })
})
