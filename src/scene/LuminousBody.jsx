// Corpos que brilham por conta própria: estrelas (esfera com granulação),
// nebulosas (gás em um plano voltado à câmera) e a galáxia (disco espiral).

import { Billboard } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { NOISE } from './noise.glsl.js'

const NO_RAYCAST = () => null

const VERTEX = /* glsl */ `
varying vec2 vUv;
varying vec3 vObject, vNormalV, vViewV;
void main() {
  vUv = uv * 2.0 - 1.0;
  vObject = normalize(position);
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vNormalV = normalize(normalMatrix * normal);
  vViewV = normalize(-view.xyz);
  gl_Position = projectionMatrix * view;
}
`

const HEADER = /* glsl */ `
uniform vec3 color, accent;
uniform float time, seed, scale, core;
varying vec2 vUv;
varying vec3 vObject, vNormalV, vViewV;
${NOISE}
`

const FOOTER = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

const FRAGMENTS = {
  star: `${HEADER}
void main() {
  vec3 p = vObject * scale + seed;
  float flow = fbm(p + time * 0.05, 4);
  float grains = fbm(p * 3.2 + flow * 2.2 - time * 0.09, 5);
  float spots = smoothstep(0.2, 0.42, fbm(p * 0.8 + 11.0 + time * 0.01, 4));
  float mu = max(dot(normalize(vNormalV), normalize(vViewV)), 0.0);
  float heat = 0.5 + grains * 1.7 + flow * 0.7 - spots * 0.35;
  vec3 surface = mix(accent, color, clamp(heat, 0.0, 1.0)) * (0.55 + 1.5 * clamp(heat, 0.1, 1.3));
  // Escurecimento de borda: o limbo de uma estrela é mais frio e avermelhado.
  surface *= mix(vec3(0.75, 0.42, 0.26), vec3(1.0), pow(mu, 0.55));
  gl_FragColor = vec4(surface * 1.05, 1.0);
${FOOTER}`,

  nebula: `${HEADER}
void main() {
  float r = length(vUv);
  if (r > 1.0) discard;
  vec3 p = vec3(vUv * scale, seed + time * 0.012);
  vec3 bend = vec3(fbm(p, 3), fbm(p + 13.0, 3), fbm(p + 29.0, 3));
  float gas = fbm(p * 1.3 + bend * 3.2, 5);
  float threads = pow(1.0 - min(abs(fbm(p * 1.9 + bend * 4.0 + 7.0, 4)) * 4.5, 1.0), 3.0);
  float edge = smoothstep(1.0, 0.15, r + gas * 0.9);
  float dark = smoothstep(-0.3, 0.18, fbm(p * 1.6 + bend * 2.0 + 41.0, 3));
  float density = edge * (0.35 + gas * 1.7 + threads * 0.75) * mix(0.3, 1.0, dark);
  float hot = exp(-r * r * 9.0);
  vec3 glow = mix(color, accent, clamp(0.5 + bend.x * 2.6, 0.0, 1.0));
  glow = mix(glow, vec3(1.0, 0.95, 0.88), hot * (0.35 + 0.5 * core));
  float amount = max(density, 0.0) + hot * (0.25 + core);
  gl_FragColor = vec4(glow * 1.2, clamp(amount * smoothstep(1.0, 0.7, r), 0.0, 1.0));
${FOOTER}`,

  galaxy: `${HEADER}
void main() {
  float r = length(vUv);
  if (r > 1.0) discard;
  float angle = atan(vUv.y, vUv.x) - time * 0.02;
  float wind = angle * 2.0 + log(r + 0.04) * 6.2;
  vec3 p = vec3(cos(angle) * r, sin(angle) * r, 0.2) * 5.0 + seed;
  float clumps = fbm(p * 1.6, 7);
  float arms = pow(0.5 + 0.5 * cos(wind + clumps * 2.2), 1.7);
  float lanes = smoothstep(0.1, 0.75, 0.5 + 0.5 * cos(wind + 1.1 + clumps * 3.0));
  float disc = exp(-r * 3.1) * smoothstep(1.0, 0.6, r);
  float bulge = exp(-r * r * 38.0);
  float sparks = smoothstep(0.32, 0.5, fbm(p * 9.0, 4)) * arms;
  vec3 tint = mix(accent, color, smoothstep(0.08, 0.5, r));
  vec3 glow = tint * (arms * 1.7 + 0.25) * (0.75 + clumps) * mix(0.35, 1.0, lanes);
  glow += sparks * vec3(1.0, 0.62, 0.72) * 1.4;
  glow = glow * disc * 1.7 + accent * bulge * 0.75;
  gl_FragColor = vec4(glow, 1.0);
${FOOTER}`,
}

// Quanto o plano passa do raio do corpo: gás e braços se espalham.
const PLANE_SCALE = { nebula: 4.2, galaxy: 5 }

export function LuminousBody({ radius, art, color, moving, highlighted }) {
  const { type, accent, seed = 0, scale = 1, core = 0 } = art
  const materialRef = useRef(null)
  const uniforms = useMemo(() => ({
    color: { value: new THREE.Color(color) },
    accent: { value: new THREE.Color(accent) },
    time: { value: 0 },
    seed: { value: seed },
    scale: { value: scale },
    core: { value: core },
  }), [color, accent, seed, scale, core])

  useFrame((_, delta) => {
    if (moving && materialRef.current) materialRef.current.uniforms.time.value += delta
  })

  const isStar = type === 'star'
  const size = radius * PLANE_SCALE[type] * (highlighted ? 1.06 : 1)
  const mesh = (
    // A estrela entra na fila dos transparentes, depois do halo: senão a borda
    // do halo aparece por cima do disco quando ela está longe do centro da tela.
    <mesh raycast={NO_RAYCAST} renderOrder={isStar ? 1 : 0} rotation={type === 'galaxy' ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}>
      {isStar ? <sphereGeometry args={[radius, 64, 48]} /> : <planeGeometry args={[size, size]} />}
      <shaderMaterial
        key={type}
        ref={materialRef}
        vertexShader={VERTEX}
        fragmentShader={FRAGMENTS[type]}
        uniforms={uniforms}
        side={isStar ? THREE.FrontSide : THREE.DoubleSide}
        transparent
        depthWrite={isStar}
        blending={isStar ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </mesh>
  )

  return type === 'nebula' ? <Billboard>{mesh}</Billboard> : mesh
}
