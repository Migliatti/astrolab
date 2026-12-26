// Anel a partir do perfil de aparência. `inner`, `outer` e `gap` são múltiplos
// do raio do corpo; `gap` é a divisão de Cassini em Saturno. O planeta projeta
// sombra sobre o anel.

import { useMemo } from 'react'
import * as THREE from 'three'
import { NOISE } from './noise.glsl.js'

const NO_RAYCAST = () => null

const VERTEX = /* glsl */ `
varying float vRadius;
varying vec3 vOffsetW;
varying float vPlanet;
uniform float radius;
void main() {
  vRadius = length(position.xy) / radius;
  vec3 centre = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vOffsetW = world.xyz - centre;
  vPlanet = length(modelMatrix[0].xyz) * radius;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const FRAGMENT = /* glsl */ `
uniform vec3 color, light;
uniform vec2 span, gap;
uniform float opacity;
varying float vRadius, vPlanet;
varying vec3 vOffsetW;
${NOISE}
void main() {
  float grooves = 0.62 + 1.1 * fbm(vec3(vRadius * 38.0, 0.0, 3.0), 5) + 0.35 * noise3(vec3(vRadius * 190.0, 1.0, 0.0));
  float body = smoothstep(span.x, span.x + 0.05, vRadius) * smoothstep(span.y, span.y - 0.025, vRadius);
  float split = gap.y > gap.x
    ? 1.0 - smoothstep(gap.x - 0.008, gap.x, vRadius) * smoothstep(gap.y + 0.008, gap.y, vRadius)
    : 1.0;
  // Sombra do planeta: o ponto está atrás dele, visto da luz.
  float along = dot(vOffsetW, light);
  float away = length(vOffsetW - light * along) / vPlanet;
  float shade = along < 0.0 ? smoothstep(0.93, 1.04, away) : 1.0;
  float fade = mix(0.55, 1.0, smoothstep(span.x, mix(span.x, span.y, 0.35), vRadius));
  gl_FragColor = vec4(color * (0.5 + grooves * 0.9) * mix(0.03, 1.0, shade),
    clamp(grooves, 0.12, 1.0) * body * split * fade * opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function BodyRing({ radius, ring, light }) {
  const uniforms = useMemo(() => ring && ({
    radius: { value: radius },
    color: { value: new THREE.Color(ring.color) },
    light: { value: new THREE.Vector3(...light) },
    span: { value: new THREE.Vector2(ring.inner, ring.outer) },
    gap: { value: new THREE.Vector2(...(ring.gap ?? [0, 0])) },
    opacity: { value: ring.opacity },
  }), [radius, ring, light])

  if (!ring) return null

  return (
    <mesh rotation={[Math.PI / 2 + ring.tilt, 0, 0]} raycast={NO_RAYCAST}>
      <ringGeometry args={[radius * ring.inner, radius * ring.outer, 160]} />
      <shaderMaterial
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        uniforms={uniforms}
        side={THREE.DoubleSide}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}
