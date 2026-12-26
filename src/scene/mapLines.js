// Regras das linhas técnicas do mapa: órbitas e anéis de distância. Puro; quem
// desenha é MapLines.jsx.

import { distanceBetween, getViewUnit, smoothstep } from './scaleView.js'

const STEPS = [1, 2, 5]

// Uma órbita aparece na sua camada: pequena demais vira um ponto, grande demais
// é só um risco reto atravessando a tela.
export function getOrbitOpacity(size, span) {
  return smoothstep(0.03, 0.08, size / span) * (1 - smoothstep(15, 40, size / span))
}

// De onde os anéis medem: o corpo mais perto do centro da vista, ou aquele em
// que ele já se fundiu nesta escala.
export function getGridAnchor({ focus, span }, bodies) {
  let anchor = bodies.reduce((best, body) => (
    distanceBetween(body.position, focus) < distanceBetween(best.position, focus) ? body : best
  ))
  while (anchor.parentId) {
    const parent = bodies.find(({ id }) => id === anchor.parentId)
    if (distanceBetween(parent.position, anchor.position) > span * 0.3 && !parent.diffuse) break
    anchor = parent
  }
  return anchor
}

// Distâncias redondas (1, 2, 5, 10...) que cabem na vista, em UA, fora do corpo
// do centro.
export function getGridRings(span, bodyRadius = 0) {
  const { inAu, name } = getViewUnit(span)
  const rings = []
  const first = Math.floor(Math.log10((span * 0.1) / inAu))
  for (let power = first; power <= first + 2; power++) {
    for (const step of STEPS) {
      const value = step * 10 ** power
      const radius = value * inAu
      const opacity = smoothstep(0.1, 0.25, radius / span) * (1 - smoothstep(1, 2.6, radius / span))
      if (opacity > 0.01 && radius > bodyRadius) {
        rings.push({ radius, opacity, label: `${value.toLocaleString('pt-BR', { maximumSignificantDigits: 1 })} ${name}` })
      }
    }
  }
  return rings
}
