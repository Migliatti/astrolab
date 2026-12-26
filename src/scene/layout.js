// Onde cada corpo está de verdade e que tamanho tem de verdade, em UA, com o Sol
// na origem. Raios e distâncias são os do catálogo (src/content/), com as fontes
// lá; aqui só mudam de unidade.

import { getMoonLongitude, getPlanetOrbitPath, getPlanetPosition, traceOrbit } from './ephemeris.js'

export const KM_PER_AU = 149_597_870.7
export const AU_PER_LIGHT_YEAR = 63_241.077

const DEGREES = Math.PI / 180
const OBLIQUITY = 23.4393 * DEGREES
const km = (value) => value / KM_PER_AU
const lightYears = (value) => value * AU_PER_LIGHT_YEAR

// Ascensão reta e declinação (graus, J2000) para uma direção nos eixos da cena.
export function skyDirection(rightAscension, declination) {
  const ra = rightAscension * DEGREES
  const dec = declination * DEGREES
  const x = Math.cos(dec) * Math.cos(ra)
  const y = Math.cos(dec) * Math.sin(ra)
  const z = Math.sin(dec)
  return [
    x,
    z * Math.cos(OBLIQUITY) - y * Math.sin(OBLIQUITY),
    -(y * Math.cos(OBLIQUITY) + z * Math.sin(OBLIQUITY)),
  ]
}

export const GALACTIC_CENTER_DIRECTION = Object.freeze(skyDirection(266.417, -29.008))
export const GALACTIC_POLE = Object.freeze(skyDirection(192.859, 27.128))

// `radius` é a unidade em que a arte do corpo é desenhada; `realRadius`, o raio
// verdadeiro. `parentId` é o vizinho em que o corpo se funde ao afastar.
const fixed = (rightAscension, declination, distance) => ({
  position: skyDirection(rightAscension, declination).map((value) => value * lightYears(distance)),
  parentId: 'sun',
})
const orbiting = (parentId, distanceKm, longitude) => ({ parentId, orbit: { distance: km(distanceKm), longitude } })

const BODIES = Object.freeze({
  sun: { position: [0, 0, 0], radius: 2.6, realRadius: km(700_000) },
  mercury: { parentId: 'sun', radius: 0.35, realRadius: km(2440) },
  venus: { parentId: 'sun', radius: 0.65, realRadius: km(6052) },
  earth: { parentId: 'sun', radius: 1, realRadius: km(6371) },
  moon: { ...orbiting('earth', 384_400), radius: 0.28, realRadius: km(1740) },
  mars: { parentId: 'sun', radius: 0.55, realRadius: km(3390) },
  jupiter: { parentId: 'sun', radius: 1.65, realRadius: km(69_911) },
  // A distância das luas de Júpiter e Saturno é real; o ponto da órbita, não.
  europa: { ...orbiting('jupiter', 671_000, 40), radius: 0.25, realRadius: km(1561) },
  io: { ...orbiting('jupiter', 422_000, 200), radius: 0.24, realRadius: km(1822) },
  saturn: { parentId: 'sun', radius: 1.45, realRadius: km(60_250) },
  titan: { ...orbiting('saturn', 1_200_000, 320), radius: 0.3, realRadius: km(2575) },
  uranus: { parentId: 'sun', radius: 0.9, realRadius: km(25_559) },
  neptune: { parentId: 'sun', radius: 0.88, realRadius: km(24_764) },
  pluto: { parentId: 'sun', radius: 0.22, realRadius: km(1188) },
  'alpha-centauri': { ...fixed(219.902, -60.834, 4.3), radius: 1.15, realRadius: km(850_000) },
  sirius: { ...fixed(101.287, -16.716, 8.6), radius: 1.05, realRadius: km(1_190_000) },
  betelgeuse: { ...fixed(88.793, 7.407, 600), radius: 1.5, realRadius: km(700_000 * 800) },
  // Nebulosas e galáxia: a arte se espalha por cerca de 2 vezes o raio.
  'orion-nebula': { ...fixed(83.822, -5.391, 1500), radius: 2.1, realRadius: lightYears(6), diffuse: true },
  'crab-nebula': { ...fixed(83.633, 22.014, 6500), radius: 1.8, realRadius: lightYears(2.7), diffuse: true },
  // A sombra desenhada ocupa 0,3 do raio: é ela que tem o tamanho do horizonte.
  'sagittarius-a-star': {
    ...fixed(266.417, -29.008, 27_000), parentId: 'galactic-center', radius: 1.1, realRadius: km(12_000_000) / 0.3,
  },
  'galactic-center': {
    ...fixed(266.417, -29.008, 27_000), radius: 2.5, realRadius: lightYears(150), diffuse: true, pole: GALACTIC_POLE,
  },
  'milky-way': {
    ...fixed(266.417, -29.008, 27_000), radius: 5, realRadius: lightYears(20_000), diffuse: true, pole: GALACTIC_POLE,
  },
})

function resolvePosition(id, date) {
  const { position, orbit, parentId } = BODIES[id]
  if (position) return position
  if (!orbit) return getPlanetPosition(id, date)

  const parent = resolvePosition(parentId, date)
  return moonPoint(orbit, moonAngle(orbit, date)).map((value, axis) => value + parent[axis])
}

// As luas seguem um círculo no plano da eclíptica, em volta do planeta.
function moonAngle(orbit, date) {
  return (orbit.longitude ?? getMoonLongitude(date)) * DEGREES
}

function moonPoint({ distance }, angle) {
  return [distance * Math.cos(angle), 0, -distance * Math.sin(angle)]
}

// Pontos em volta do corpo pai, em UA; null para o que não orbita no mapa.
function resolveOrbitPath(id, date) {
  const { position, orbit } = BODIES[id]
  if (position) return null
  return orbit
    ? traceOrbit((angle) => moonPoint(orbit, angle), moonAngle(orbit, date))
    : getPlanetOrbitPath(id, date)
}

export function getSceneDestination(destination, date = new Date()) {
  const body = BODIES[destination.id]

  if (!body) {
    throw new Error(`Missing scene presentation for "${destination.id}"`)
  }

  return {
    id: destination.id,
    name: destination.name,
    category: destination.category,
    featured: destination.featured,
    parentId: body.parentId ?? null,
    radius: body.radius,
    realRadius: body.realRadius,
    diffuse: body.diffuse ?? false,
    pole: body.pole ?? null,
    position: resolvePosition(destination.id, date),
    orbitPath: resolveOrbitPath(destination.id, date),
  }
}

export function getSceneDestinations(destinations, date = new Date()) {
  return destinations.map((destination) => getSceneDestination(destination, date))
}
