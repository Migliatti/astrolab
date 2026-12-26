// Fundo do céu: a faixa da Via Láctea em uma esfera distante e as estrelas em
// um único `points`. Não gira e não responde ao ponteiro, então movimento
// reduzido não tem o que desligar aqui.

import { useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'

import { GALACTIC_CENTER_DIRECTION, GALACTIC_POLE } from './layout.js'
import { getSkyMap } from './planetMap.js'
import { buildStarfield } from './starfield.js'

const NO_RAYCAST = () => null

// Gira a faixa pintada em planetMap.js para o plano real da galáxia, com o brilho
// central na direção de Sagitário. Os dois vetores da esquerda são o polo e o
// centro da faixa como ela foi pintada.
function basis(pole, centre) {
  const y = new THREE.Vector3(...pole).normalize()
  const z = new THREE.Vector3().crossVectors(new THREE.Vector3(...centre), y).normalize()
  return new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z)
}
const SKY_ROTATION = new THREE.Quaternion().setFromRotationMatrix(
  basis(GALACTIC_POLE, GALACTIC_CENTER_DIRECTION)
    .multiply(basis([0.2, 0.86, -0.42], [-0.66, 0.52, 0.75]).transpose()),
)

const STAR_VERTEX = /* glsl */ `
attribute float size;
uniform float pixelRatio;
varying float vSize;
varying float vWarmth;
void main() {
  vSize = size;
  vWarmth = fract(size * 91.7);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = (0.7 + size * size * 1.5) * pixelRatio;
}
`

const STAR_FRAGMENT = /* glsl */ `
varying float vSize;
varying float vWarmth;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  vec3 color = mix(vec3(0.68, 0.8, 1.0), vec3(1.0, 0.84, 0.66), smoothstep(0.55, 1.0, vWarmth));
  gl_FragColor = vec4(color, smoothstep(1.0, 0.1, r) * mix(0.35, 1.0, smoothstep(0.4, 1.4, vSize)));
}
`

export function Starfield() {
  const gl = useThree((state) => state.gl)
  const sky = getSkyMap(gl)
  const uniforms = useMemo(() => ({ pixelRatio: { value: gl.getPixelRatio() } }), [gl])
  const geometry = useMemo(() => {
    const { positions, sizes } = buildStarfield()
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
    return geo
  }, [])

  return (
    <>
      <mesh raycast={NO_RAYCAST} frustumCulled={false} renderOrder={-2} quaternion={SKY_ROTATION}>
        <sphereGeometry args={[400, 48, 32]} />
        <meshBasicMaterial map={sky} side={THREE.BackSide} depthWrite={false} toneMapped={false} />
      </mesh>
      <points geometry={geometry} raycast={NO_RAYCAST} frustumCulled={false} renderOrder={-1}>
        <shaderMaterial
          vertexShader={STAR_VERTEX}
          fragmentShader={STAR_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  )
}
