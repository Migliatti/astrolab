// O mapa em escala real vai de 6 mil km a 130 mil anos-luz. Em vez de afastar a
// câmera tudo isso (a placa de vídeo não tem precisão para tanto), a câmera fica
// a VIEW_DISTANCE do alvo e o mapa encolhe em volta dela.
//
// Uma vista é { focus, span }: o ponto olhado e a distância até ele, em UA.

import { AU_PER_LIGHT_YEAR, KM_PER_AU } from './layout.js'

export const VIEW_DISTANCE = 24
export const FIELD_OF_VIEW = 48
export const MAX_SPAN = 400_000 * AU_PER_LIGHT_YEAR
const MIN_SPAN = 1000 / KM_PER_AU
// Além disso o corpo é desenhado mais perto, na mesma direção e com o mesmo
// tamanho aparente, para continuar na frente do fundo de estrelas.
const DRAW_LIMIT = 120
const MIN_ANGLE = 0.012
const HIGHLIGHT = 1.25

export const smoothstep = (from, to, value) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
export const distanceBetween = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

// Quanto do corpo aparece, de 0 a 1. Ao afastar, um corpo se funde no vizinho
// maior (a Lua na Terra, a Terra no Sol): é isso que separa o mapa em camadas.
// O que está longe demais para a escala atual (uma estrela, vista do Sistema
// Solar) espera a sua camada. Nebulosas e a galáxia somem quando se está dentro.
function getPresence(body, parent, distance, span) {
  const inside = (body.diffuse ? smoothstep(1.4, 2.2, distance / body.realRadius) : 1)
    * (1 - smoothstep(30, 60, distance / span))
  if (!parent) return inside

  const separation = Math.max(distanceBetween(body.position, parent.position), parent.realRadius)
  return inside * smoothstep(0.025, 0.045, separation / distance)
}

export function placeBody({ body, parent, view, camera, highlighted = false }) {
  const unit = view.span / VIEW_DISTANCE
  const offset = body.position.map((value, axis) => (value - view.focus[axis]) / unit - camera[axis])
  const distance = Math.hypot(...offset) || 1e-9
  const drawn = Math.min(distance, DRAW_LIMIT)
  const presence = getPresence(body, parent, distance * unit, view.span)
  // Longe, o tamanho real seria invisível: vira um marcador de tamanho fixo.
  const marker = MIN_ANGLE * Math.sqrt(body.radius) * (highlighted ? HIGHLIGHT : 1)
  const angle = Math.max(body.realRadius / unit / distance, marker)

  return {
    position: offset.map((value, axis) => camera[axis] + (value * drawn) / distance),
    radius: drawn * angle * presence,
    presence,
  }
}

export function clampSpan(view, bodies) {
  const focused = bodies.find(
    ({ position, realRadius, diffuse }) => !diffuse && distanceBetween(position, view.focus) < realRadius,
  )
  const nearest = focused ? focused.realRadius * 2.5 : MIN_SPAN
  return Math.min(MAX_SPAN, Math.max(nearest, view.span))
}

// A unidade que cabe em cada tamanho: km, UA ou anos-luz.
export function getViewUnit(span) {
  const height = 2 * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * span
  if (height < 0.1) return { height, inAu: 1 / KM_PER_AU, name: 'km' }
  if (height < 10_000) return { height, inAu: 1, name: 'UA' }
  return { height, inAu: AU_PER_LIGHT_YEAR, name: 'anos-luz' }
}

export function formatSpan(span) {
  const { height, inAu, name } = getViewUnit(span)
  return `${(height / inAu).toLocaleString('pt-BR', { maximumSignificantDigits: 2 })} ${name}`
}

export function getLayerView(layer, bodies) {
  return { focus: bodies.find(({ id }) => id === layer.focusId).position, span: layer.span }
}

// A camada de escala mais próxima, se o foco dela couber na vista: a mesma escala
// em volta de Júpiter não é "Terra e Lua".
export function getActiveLayerId(view, layers, bodies) {
  const away = ({ span }) => Math.abs(Math.log(span / view.span))
  const closest = layers.reduce((best, layer) => (away(layer) < away(best) ? layer : best))
  const { focus } = getLayerView(closest, bodies)
  return distanceBetween(focus, view.focus) > closest.span ? null : closest.id
}
