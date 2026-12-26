// Liga os dados de superfície ao PlanetSurface. É decoração pura: quem responde
// ao ponteiro é sempre a esfera invisível de CelestialBodies.

import { getBodySurface } from './bodySurfaces.js'
import { PlanetSurface } from './PlanetSurface.jsx'
import { getSurfaceDetail } from './surfaceDetail.js'

export function BodySurface({ id, ...props }) {
  const surface = getBodySurface(id)
  if (!surface) return null

  return <PlanetSurface id={id} surface={surface} relief={getSurfaceDetail(id).relief} {...props} />
}
