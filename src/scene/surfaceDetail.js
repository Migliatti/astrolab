// Textura fina de cada corpo, somada aos dados de bodySurfaces.js. `warp`
// quebra o contorno desenhado em bordas naturais, `soften` desfoca as manchas,
// `craters` e `relief` são a força do relevo, `grain` a variação de cor.

const DETAIL = Object.freeze({
  earth: { kind: 'earth', seed: 3, warp: 0.05, soften: 0, craters: 0, relief: 0.7, grain: 0.45 },
  mercury: { kind: 'rock', seed: 11, warp: 0.05, soften: 2, craters: 1, relief: 2.4, grain: 0.45 },
  moon: { kind: 'rock', seed: 23, warp: 0.12, soften: 4, craters: 0.85, relief: 2.2, grain: 0.35 },
  mars: { kind: 'rock', seed: 31, warp: 0.13, soften: 3, craters: 0.35, relief: 2, grain: 0.7 },
  europa: { kind: 'rock', seed: 43, warp: 0.03, soften: 0, craters: 0, relief: 0.7, grain: 0.16 },
  io: { kind: 'rock', seed: 47, warp: 0.14, soften: 3, craters: 0, relief: 1, grain: 0.5 },
  pluto: { kind: 'rock', seed: 53, warp: 0.12, soften: 2, craters: 0.3, relief: 1.6, grain: 0.4 },
  titan: { kind: 'gas', seed: 59, warp: 0.4, soften: 6, craters: 0, relief: 0, grain: 0.06 },
  venus: { kind: 'gas', seed: 61, warp: 2.2, soften: 0, craters: 0, relief: 0, grain: 0.22 },
  jupiter: { kind: 'gas', seed: 67, warp: 0.6, soften: 3, craters: 0, relief: 0, grain: 0.3 },
  saturn: { kind: 'gas', seed: 71, warp: 0.35, soften: 2, craters: 0, relief: 0, grain: 0.13 },
  uranus: { kind: 'gas', seed: 73, warp: 0.3, soften: 3, craters: 0, relief: 0, grain: 0.04 },
  neptune: { kind: 'gas', seed: 79, warp: 0.8, soften: 3, craters: 0, relief: 0, grain: 0.2 },
})

export function getSurfaceDetail(id) {
  return DETAIL[id]
}
