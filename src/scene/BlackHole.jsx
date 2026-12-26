// Sgr A* por traçado de raios: cada pixel solta um raio de luz e segue sua curva
// ao redor da massa. A sombra, o anel de fótons e o disco dobrado por cima dela
// aparecem sozinhos dessa conta. É a métrica de Schwarzschild simplificada (sem
// rotação), só para o disco: o fundo de estrelas não é deformado.
//
// Unidade do shader: o raio do horizonte vale 1.

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { NOISE } from './noise.glsl.js'

const NO_RAYCAST = () => null
const HORIZON = 0.3
const BOUND = 9

const VERTEX = /* glsl */ `
varying vec3 vWorld;
varying vec3 vCentre;
varying float vUnit;
uniform float horizon;
void main() {
  vCentre = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vUnit = length(modelMatrix[0].xyz) * horizon;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const FRAGMENT = /* glsl */ `
#define INNER 2.7
#define OUTER 8.0
uniform float time;
varying vec3 vWorld;
varying vec3 vCentre;
varying float vUnit;
${NOISE}
// Quase de perfil para quem chega na viagem.
const vec3 AXIS = vec3(0.099, 0.923, -0.373);

vec4 disc(vec3 hit, vec3 ray) {
  float r = length(hit);
  vec3 orbit = cross(AXIS, hit) / r;
  vec3 side = normalize(cross(AXIS, vec3(0.0, 0.0, 1.0)));
  float angle = atan(dot(hit, cross(AXIS, side)), dot(hit, side)) - time * 1.6 / pow(r, 1.5);
  vec3 p = vec3(cos(angle), sin(angle), 0.0) * 1.7;
  float streaks = 0.55 + 1.3 * fbm(vec3(p.xy, r * 3.4), 5);
  float edge = smoothstep(INNER, INNER + 0.7, r) * smoothstep(OUTER, OUTER * 0.5, r);
  // Doppler: o lado que vem na nossa direção é mais claro e mais azul.
  float beam = pow(1.0 + 0.6 * inversesqrt(r / INNER) * dot(orbit, -ray), 3.0);
  float heat = clamp(pow(INNER / r, 1.1) * (0.7 + 0.35 * beam), 0.0, 1.0);
  vec3 tint = mix(vec3(0.9, 0.2, 0.03), vec3(1.0, 0.68, 0.34), smoothstep(0.2, 0.62, heat));
  tint = mix(tint, vec3(0.95, 0.95, 1.0), smoothstep(0.7, 1.0, heat));
  float amount = clamp(edge * streaks, 0.0, 1.0);
  return vec4(tint * beam * heat * 2.1, 1.0) * amount;
}

void main() {
  vec3 v = normalize(vWorld - cameraPosition);
  vec3 p = (vWorld - vCentre) / vUnit;
  vec3 h = cross(p, v);
  float h2 = dot(h, h);
  vec4 sum = vec4(0.0);

  for (int i = 0; i < 90; i++) {
    float r = length(p);
    if (r < 1.0) { sum.a = 1.0; break; }
    if (r > ${BOUND.toFixed(1)} + 0.1 && dot(p, v) > 0.0) break;
    float dt = clamp(r * 0.11, 0.05, 0.6);
    v += -1.5 * h2 * p / pow(r, 5.0) * dt;
    vec3 next = p + v * dt;
    float before = dot(p, AXIS);
    float after = dot(next, AXIS);
    if (before * after < 0.0) {
      vec3 hit = mix(p, next, before / (before - after));
      float at = length(hit);
      if (at > INNER && at < OUTER) sum += disc(hit, normalize(v)) * (1.0 - sum.a);
    }
    p = next;
  }
  gl_FragColor = sum;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function BlackHole({ radius, moving }) {
  const materialRef = useRef(null)
  const uniforms = useMemo(() => ({ time: { value: 0 }, horizon: { value: radius * HORIZON } }), [radius])

  useFrame((_, delta) => {
    if (moving && materialRef.current) materialRef.current.uniforms.time.value += delta
  })

  return (
    <mesh raycast={NO_RAYCAST} renderOrder={1}>
      <sphereGeometry args={[radius * HORIZON * BOUND, 48, 32]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        uniforms={uniforms}
        transparent
        premultipliedAlpha
        depthWrite={false}
      />
    </mesh>
  )
}
