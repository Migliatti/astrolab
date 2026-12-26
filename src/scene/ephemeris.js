// Posições reais no Sistema Solar, em unidades astronômicas (UA), com o Sol na
// origem. Eixos da cena: x aponta para o equinócio, y para o norte da eclíptica.
//
// Planetas: elementos keplerianos aproximados do JPL (tabela 1, 1800 a 2050),
// https://ssd.jpl.nasa.gov/planets/approx_pos.html
// Plutão: órbita calculada pelo JPL Horizons para 26/12/2026 (vale para décadas,
// não para séculos), https://ssd.jpl.nasa.gov/horizons/

const DEGREES = Math.PI / 180
const J2000_MS = Date.UTC(2000, 0, 1, 12)
const DAY_MS = 86_400_000

// [a, e, inclinação, longitude média, longitude do periélio, nodo] e a variação
// de cada um por século.
const ORBITS = Object.freeze({
  mercury: [[0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593],
    [0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081]],
  venus: [[0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255],
    [0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418]],
  earth: [[1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0],
    [0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0]],
  mars: [[1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891],
    [0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343]],
  jupiter: [[5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909],
    [-0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106]],
  saturn: [[9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448],
    [-0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794]],
  uranus: [[19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503],
    [-0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589]],
  neptune: [[30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574],
    [0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]],
  pluto: [[39.73744648, 0.25161735, 17.30409186, 239.236, 225.19244825, 110.45099092],
    [0, 0, 0, 143.7124, 0, 0]],
})

function daysSinceJ2000(date) {
  return (date.getTime() - J2000_MS) / DAY_MS
}

function solveKepler(meanAnomaly, eccentricity) {
  let anomaly = meanAnomaly
  for (let i = 0; i < 12; i++) {
    anomaly -= (anomaly - eccentricity * Math.sin(anomaly) - meanAnomaly)
      / (1 - eccentricity * Math.cos(anomaly))
  }
  return anomaly
}

// A órbita na data: a anomalia (onde o planeta está nela) e o ponto para
// qualquer anomalia.
function getOrbit(id, date) {
  const [base, rate] = ORBITS[id]
  const centuries = daysSinceJ2000(date) / 36525
  const [a, e, inclination, longitude, perihelion, node] = base.map((value, i) => value + rate[i] * centuries)
  const anomaly = solveKepler((((longitude - perihelion) % 360) * DEGREES), e)
  const w = (perihelion - node) * DEGREES
  const n = node * DEGREES
  const i = inclination * DEGREES

  function pointAt(angle) {
    const px = a * (Math.cos(angle) - e)
    const py = a * Math.sqrt(1 - e * e) * Math.sin(angle)
    const alongNode = px * Math.cos(w) - py * Math.sin(w)
    const acrossNode = px * Math.sin(w) + py * Math.cos(w)
    return [
      alongNode * Math.cos(n) - acrossNode * Math.cos(i) * Math.sin(n),
      acrossNode * Math.sin(i),
      -(alongNode * Math.sin(n) + acrossNode * Math.cos(i) * Math.cos(n)),
    ]
  }

  return { anomaly, pointAt }
}

export function getPlanetPosition(id, date) {
  const { anomaly, pointAt } = getOrbit(id, date)
  return pointAt(anomaly)
}

const ORBIT_STEPS = 256

// Volta completa, do ponto atual para trás: por onde o corpo acabou de passar.
export function traceOrbit(pointAt, start) {
  return Array.from({ length: ORBIT_STEPS + 1 }, (_, step) => pointAt(start - (step / ORBIT_STEPS) * 2 * Math.PI))
}

export function getPlanetOrbitPath(id, date) {
  const { anomaly, pointAt } = getOrbit(id, date)
  return traceOrbit(pointAt, anomaly)
}

// Longitude da Lua com a maior correção da órbita (cerca de 2 graus de erro).
// Meeus, Astronomical Algorithms, cap. 47.
export function getMoonLongitude(date) {
  const days = daysSinceJ2000(date)
  const anomaly = (134.963 + 13.064993 * days) * DEGREES
  return (218.316 + 13.176396 * days + 6.289 * Math.sin(anomaly)) % 360
}
