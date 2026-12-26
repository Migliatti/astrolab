export const CAMERA_TRAVEL_DURATION_MS = 3000

// Um mapa único por modo, para que não haja número mágico de duração espalhado
// pela cena. 'instant' é zero porque a viagem nunca chega a animar.
export const TRAVEL_DURATIONS_MS = Object.freeze({
  full: CAMERA_TRAVEL_DURATION_MS,
  short: 1200,
  instant: 0,
})

export function getTravelDurationMs(travelMode) {
  return Object.hasOwn(TRAVEL_DURATIONS_MS, travelMode)
    ? TRAVEL_DURATIONS_MS[travelMode]
    : TRAVEL_DURATIONS_MS.full
}

// De onde a câmera olha ao chegar: de cima e de frente.
export const ARRIVAL_DIRECTION = Object.freeze([0, 3 / Math.sqrt(34), 5 / Math.sqrt(34)])

export function getArrivalView({ position, realRadius }) {
  return { focus: position, span: realRadius * Math.sqrt(34) }
}

const lerp = (from, to, amount) => from + (to - from) * amount

function ease(from, to, value) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

// Afasta até a origem e o destino caberem na vista, desloca, e só então
// aproxima. O zoom é logarítmico: cada camada leva o mesmo tempo.
export function getFlightView(from, to, progress) {
  if (progress <= 0) return from
  if (progress >= 1) return to

  const distance = Math.hypot(...to.focus.map((value, axis) => value - from.focus[axis]))
  const peak = Math.max(from.span, to.span, distance * 1.2)
  // Pula a etapa de afastar ou de aproximar quando ela não existe.
  const time = lerp(peak === from.span ? 0.35 : 0, peak === to.span ? 0.65 : 1, progress)
  const out = ease(0, 0.45, time)
  const back = ease(0.55, 1, time)
  const logSpan = lerp(lerp(Math.log(from.span), Math.log(peak), out), Math.log(to.span), back)
  const moved = ease(0.35, 0.65, time)

  return {
    focus: from.focus.map((value, axis) => lerp(value, to.focus[axis], moved)),
    span: Math.exp(logSpan),
  }
}
