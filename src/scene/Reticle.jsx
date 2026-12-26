// Mira em volta do astro selecionado ou sob o ponteiro, sempre de frente.

import { Billboard } from '@react-three/drei'
import * as THREE from 'three'

const STEPS = 24
const at = (angle, radius) => [Math.cos(angle) * radius, Math.sin(angle) * radius, 0]

// Quatro arcos com um traço para fora no meio de cada um.
const points = [0, 1, 2, 3].flatMap((quarter) => {
  const middle = (quarter * Math.PI) / 2
  const angle = (step) => middle + (step / STEPS - 0.5) * 0.9
  return [
    ...Array.from({ length: STEPS }, (_, step) => [at(angle(step), 1), at(angle(step + 1), 1)]).flat(),
    at(middle, 1), at(middle, 1.12),
  ]
})
const GEOMETRY = new THREE.BufferGeometry()
  .setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3))

export function Reticle({ radius }) {
  return (
    <Billboard>
      <lineSegments geometry={GEOMETRY} scale={radius * 1.3}>
        <lineBasicMaterial color="#ffe2a6" transparent opacity={0.8} depthWrite={false} toneMapped={false} />
      </lineSegments>
    </Billboard>
  )
}
