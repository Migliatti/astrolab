// Direção da luz em cada corpo. Vem do lado do Sol, mas é puxada para a câmera:
// com a posição real, os planetas além da Terra mostrariam só a face escura.
// É uma escolha ilustrativa, e SCALE_NOTICE avisa isso.

import { SUN_POSITION } from './layout.js'

const FILL = [0, 0.35, 0.9]

export function getLightDirection(position) {
  const toSun = SUN_POSITION.map((value, axis) => value - position[axis])
  const distance = Math.hypot(...toSun) || 1
  const direction = toSun.map((value, axis) => value / distance + FILL[axis])
  const length = Math.hypot(...direction)
  return direction.map((value) => value / length)
}
