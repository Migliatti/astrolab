// Corpo com superfície: esfera iluminada a partir do mapa assado em
// planetMap.js, com relevo, brilho do mar, nuvens e uma casca de atmosfera.
// É só decoração: nada aqui responde ao raycaster.

import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { getCloudMap, getPlanetMap } from './planetMap.js'

const NO_RAYCAST = () => null
const ATMOSPHERE_SCALE = 1.045

const VERTEX = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalW;
varying vec3 vNorthW;
varying vec3 vPositionW;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPositionW = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vNorthW = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const SURFACE_FRAGMENT = /* glsl */ `
uniform sampler2D map, clouds;
uniform vec2 texel;
uniform vec3 light, air;
uniform float relief, airAmount, water, cloudShift, highlight;
varying vec2 vUv;
varying vec3 vNormalW, vNorthW, vPositionW;
void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vPositionW);
  vec3 east = normalize(cross(vNorthW, N) + 1e-5);
  vec3 north = cross(N, east);

  vec4 ground = texture2D(map, vUv);
  float dx = texture2D(map, vUv + vec2(texel.x, 0.0)).a - texture2D(map, vUv - vec2(texel.x, 0.0)).a;
  float dy = texture2D(map, vUv + vec2(0.0, texel.y)).a - texture2D(map, vUv - vec2(0.0, texel.y)).a;
  vec3 bumped = normalize(N - relief * (dx * east + dy * north));

  vec3 color = pow(ground.rgb, vec3(2.2));
  float facing = dot(N, light);
  float day = smoothstep(-0.15, 0.3, facing);
  float diffuse = max(dot(bumped, light), 0.0) * day;

  if (water > 0.0) {
    float sea = 1.0 - smoothstep(0.0, 0.1, ground.a);
    float glint = pow(max(dot(N, normalize(light + V)), 0.0), 180.0);
    color += sea * glint * vec3(1.0, 0.86, 0.66) * 0.45;
    vec2 at = vUv + vec2(cloudShift, 0.0);
    float shade = texture2D(clouds, at + vec2(0.004, -0.003)).a;
    float cloud = texture2D(clouds, at).a;
    color *= 1.0 - shade * 0.45;
    color = mix(color, vec3(0.92), cloud * 0.9);
    diffuse = mix(diffuse, max(facing, 0.0), cloud);
  }

  vec3 lit = color * (diffuse * 1.3 + 0.025 + highlight * 0.12);
  // Ar na borda: mais espesso onde se olha de raspão, e só no lado do dia.
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  lit = mix(lit, air * (day * 1.25), clamp(rim * airAmount, 0.0, 0.85));
  gl_FragColor = vec4(lit, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

const AIR_FRAGMENT = /* glsl */ `
uniform vec3 light, air;
uniform float amount;
varying vec3 vNormalW, vPositionW;
void main() {
  vec3 V = normalize(cameraPosition - vPositionW);
  vec3 N = normalize(vNormalW);
  // Zero na borda da casca, um onde ela encontra o disco do planeta.
  float depth = clamp(-dot(N, V) / 0.29, 0.0, 1.0);
  float day = smoothstep(-0.35, 0.6, dot(N, light));
  gl_FragColor = vec4(air * 1.5, pow(depth, 2.4) * day * amount);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

function uniformsFrom(values) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, { value }]))
}

export function PlanetSurface({ id, radius, light, surface, relief, highlighted, moving }) {
  const gl = useThree((state) => state.gl)
  const surfaceRef = useRef(null)
  const hasClouds = id === 'earth'
  const air = surface.showAtmosphere === false ? 0 : Math.min(1, 0.45 + surface.atmosphereOpacity * 1.6)

  const { ground, shell } = useMemo(() => {
    const map = getPlanetMap(gl, id)
    const color = new THREE.Color(surface.atmosphereColor ?? surface.oceanHigh)
    const direction = new THREE.Vector3(...light)
    return {
      ground: uniformsFrom({
        map,
        clouds: hasClouds ? getCloudMap(gl) : null,
        texel: new THREE.Vector2(1 / map.image.width, 1 / map.image.height),
        light: direction,
        air: color,
        relief,
        airAmount: air,
        water: hasClouds ? 1 : 0,
        cloudShift: 0,
        highlight: 0,
      }),
      shell: uniformsFrom({ light: direction, air: color, amount: air }),
    }
  }, [gl, id, surface, light, relief, air, hasClouds])

  useFrame((_, delta) => {
    const uniforms = surfaceRef.current?.uniforms
    if (!uniforms) return
    uniforms.highlight.value = highlighted ? 1 : 0
    if (hasClouds && moving) uniforms.cloudShift.value = (uniforms.cloudShift.value - delta * 0.0016) % 1
  })

  return (
    // Um quarto de volta: o meridiano zero do mapa fica em +Z, como em
    // latLonToVector3.
    <group rotation={[0, -Math.PI / 2, 0]}>
      <mesh raycast={NO_RAYCAST}>
        <sphereGeometry args={[radius, 96, 64]} />
        <shaderMaterial ref={surfaceRef} vertexShader={VERTEX} fragmentShader={SURFACE_FRAGMENT} uniforms={ground} />
      </mesh>
      {air > 0 && (
        <mesh scale={ATMOSPHERE_SCALE} raycast={NO_RAYCAST}>
          <sphereGeometry args={[radius, 64, 48]} />
          <shaderMaterial
            vertexShader={VERTEX}
            fragmentShader={AIR_FRAGMENT}
            uniforms={shell}
            side={THREE.BackSide}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  )
}
