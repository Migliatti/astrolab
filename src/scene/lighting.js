// Direção da luz em cada corpo. Vem do lado do Sol, mas é puxada para a câmera:
// com a direção real, a chegada em alguns planetas mostraria só a face escura.
// É uma escolha ilustrativa, e SCALE_NOTICE avisa isso.

const FILL = [0, 0.35, 1.15]

export function getLightDirection(position) {
  const distance = Math.hypot(...position) || 1
  const direction = position.map((value, axis) => -value / distance + FILL[axis])
  const length = Math.hypot(...direction)
  return direction.map((value) => value / length)
}
