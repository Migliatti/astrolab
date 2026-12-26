// Mapa de cor e relevo de um corpo, assado uma única vez na placa de vídeo:
// pinta os dados geográficos em um canvas e passa um shader que quebra os
// contornos, soma crateras e turbulência. Depois disso, desenhar o corpo custa
// só leituras de textura. RGB = cor (sRGB); A = altura (0 é mar, na Terra).

import * as THREE from 'three'
import { NOISE } from './noise.glsl.js'
import { getBodySurface } from './bodySurfaces.js'
import { getSurfaceDetail } from './surfaceDetail.js'
import { toMapPath, unwrapOutline } from './surfacePaths.js'

const KINDS = { rock: 0, gas: 1, earth: 2 }
const CLOUDS = 3
const SKY = 4
const DETAILED = new Set(['earth', 'moon', 'mars', 'jupiter', 'saturn'])
const mapsByRenderer = new WeakMap()

function tracePath(context, path, offset, scale) {
  context.beginPath()
  path.forEach(([longitude, latitude], index) => {
    const x = (longitude + offset + 180) * scale
    const y = (90 - latitude) * scale
    if (index === 0) context.moveTo(x, y)
    else context.lineTo(x, y)
  })
}

function paintBase({ oceanLow, oceanHigh, gradient, bands, patches }) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 1024
  const context = canvas.getContext('2d')
  const scale = canvas.width / 360

  const fill = context.createLinearGradient(0, 0, 0, canvas.height)
  const stops = bands?.map(({ latitude, color }) => [(90 - latitude) / 180, color])
    ?? (gradient === 'poles'
      ? [[0, oceanHigh], [0.5, oceanLow], [1, oceanHigh]]
      : [[0, oceanHigh], [1, oceanLow]])
  for (const [offset, color] of stops) fill.addColorStop(offset, color)
  context.fillStyle = fill
  context.fillRect(0, 0, canvas.width, canvas.height)

  context.lineJoin = 'round'
  for (const patch of patches) {
    const path = patch.ribbon ? unwrapOutline(patch.outline) : toMapPath(patch.outline)
    context.globalAlpha = patch.opacity ?? 1
    // Três cópias: o que atravessa a borda do mapa reaparece do outro lado.
    for (const offset of [-360, 0, 360]) {
      tracePath(context, path, offset, scale)
      if (patch.ribbon) {
        context.strokeStyle = patch.fill
        context.lineWidth = patch.ribbon * scale
        context.stroke()
      } else {
        context.closePath()
        context.fillStyle = patch.fill
        context.fill()
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  return texture
}

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const FRAGMENT = /* glsl */ `
#define PI 3.14159265359
uniform sampler2D base;
uniform int kind;
uniform float seed, warp, soften, craters, grain;
varying vec2 vUv;
${NOISE}
vec2 toUv(vec3 d) {
  return vec2(atan(d.x, d.z) / (2.0 * PI) + 0.5, asin(clamp(d.y, -1.0, 1.0)) / PI + 0.5);
}
vec3 warpField(vec3 p, int octaves) {
  return vec3(fbm(p, octaves), fbm(p + 31.7, octaves), fbm(p + 67.3, octaves));
}
// Crateras em um tamanho: fundo rebaixado e borda erguida.
float craterLayer(vec3 p, float density) {
  vec3 cell = floor(p);
  float height = 0.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 id = cell + vec3(x, y, z);
    vec3 rnd = hash3(id + seed);
    if (rnd.z > density) continue;
    float size = 0.18 + 0.32 * fract(rnd.x * 7.7);
    float r = length(p - id - 0.25 - rnd * 0.5) / size;
    height += smoothstep(1.45, 1.0, r) * smoothstep(0.72, 1.0, r) * 0.55
            - (1.0 - smoothstep(0.25, 0.95, r)) * 0.6;
  }
  return height;
}
void main() {
  float lon = (vUv.x - 0.5) * 2.0 * PI;
  float lat = (vUv.y - 0.5) * PI;
  vec3 d = vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
  vec3 s = d + seed;

  if (kind == ${CLOUDS}) {
    vec3 swirl = warpField(d * 2.2 + 5.0, 4);
    float cover = fbm(d * vec3(2.6, 4.2, 2.6) + swirl * 2.6, 8);
    float belts = 0.1 * cos(lat * 6.0) + 0.06 * smoothstep(0.7, 1.2, abs(lat));
    gl_FragColor = vec4(vec3(1.0), smoothstep(0.02, 0.36, cover + belts));
    return;
  }
  if (kind == ${SKY}) {
    // Faixa da Via Láctea ao fundo, inclinada, com nuvens de poeira escuras.
    vec3 q = normalize(vec3(d.x, d.y * 0.86 + d.x * 0.42 + d.z * 0.2, d.z));
    float band = exp(-q.y * q.y * 16.0);
    float gas = 0.55 + 1.1 * fbm(d * 3.0 + 2.0, 7);
    float dust = smoothstep(-0.12, 0.3, fbm(d * 4.5 + warpField(d * 3.0, 4), 7) + abs(q.y) * 1.1);
    float bulge = exp(-dot(q - normalize(vec3(-0.75, 0.0, -0.66)), q - normalize(vec3(-0.75, 0.0, -0.66))) * 3.5);
    vec3 tint = mix(vec3(0.36, 0.45, 0.72), vec3(0.95, 0.72, 0.5), bulge);
    vec3 sky = vec3(0.02, 0.026, 0.05) + tint * band * gas * dust * (0.4 + 0.36 * bulge);
    // Luz linear: a textura em sRGB guarda os tons escuros sem degraus.
    gl_FragColor = vec4(pow(max(sky, 0.0), vec3(2.2)), 1.0);
    return;
  }
  if (kind == ${KINDS.gas}) {
    vec3 stretched = d * vec3(2.4, 13.0, 2.4) + seed;
    float turbulence = fbm(stretched + 1.6 * warpField(d * 4.0 + seed, 5), 7);
    float fine = fbm(d * vec3(7.0, 60.0, 7.0) + turbulence * 5.0 + seed, 5);
    vec2 at = vUv + vec2(turbulence * 0.03, turbulence * 0.03 + fine * 0.006) * warp;
    vec3 color = textureLod(base, at, soften).rgb;
    color *= 1.0 + grain * (turbulence * 1.4 + fine * 1.2);
    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 0.5);
    return;
  }

  vec3 bent = normalize(d + warp * (warpField(d * 2.7 + seed, 4) + 0.45 * warpField(d * 13.0 + seed, 5)));
  vec2 at = toUv(bent);
  vec3 color = textureLod(base, at, soften).rgb;
  float broad = fbm(s * 4.0, 8);
  float ridges = 1.0 - abs(fbm(s * 5.0 + 9.0, 7)) * 3.0;

  if (kind == ${KINDS.earth}) {
    float ice = smoothstep(0.6, 0.85, min(color.r, color.b));
    float land = max(ice, step(color.b, max(color.r, color.g) - 0.05));
    vec3 near = textureLod(base, at, 5.0).rgb;
    float coast = smoothstep(-0.12, 0.1, max(near.r, near.g) - near.b + near.r * 0.25);
    vec3 sea = mix(vec3(0.03, 0.13, 0.3), vec3(0.08, 0.36, 0.46), coast * 0.75);
    sea *= 1.0 + 0.25 * fbm(d * 6.0, 4);
    float dry = smoothstep(0.62, 0.76, color.r) * (1.0 - ice);
    float cold = smoothstep(0.75, 1.15, abs(lat) + broad * 0.5);
    float arid = smoothstep(-0.05, 0.28, fbm(d * 3.2 + 40.0, 6) + 0.16 * exp(-pow((abs(lat) - 0.45) * 5.0, 2.0)));
    vec3 ground = mix(vec3(0.13, 0.25, 0.09), vec3(0.45, 0.39, 0.23), arid);
    ground = mix(ground, vec3(0.1, 0.24, 0.07), smoothstep(0.2, 0.0, abs(lat)) * 0.7);
    ground = mix(ground, vec3(0.77, 0.62, 0.41), dry);
    ground = mix(ground, vec3(0.42, 0.42, 0.34), cold * 0.7);
    ground = mix(ground, vec3(0.93, 0.96, 0.99), ice);
    ground *= 1.0 + grain * (broad * 1.2 + fbm(s * 22.0, 5));
    float height = 0.35 + 0.3 * broad + 0.22 * ridges * ridges * step(0.0, ridges);
    gl_FragColor = vec4(mix(sea, clamp(ground, 0.0, 1.0), land), land * clamp(height, 0.12, 1.0));
    return;
  }

  float pits = 0.0;
  if (craters > 0.0) {
    pits = craterLayer(s * 3.1, 0.35) + 0.6 * craterLayer(s * 7.0, 0.5)
         + 0.35 * craterLayer(s * 15.0, 0.6) + 0.2 * craterLayer(s * 31.0, 0.6);
  }
  color *= 1.0 + grain * (broad * 1.5 + fbm(s * 19.0, 6) * 1.1) + pits * craters * 0.22;
  float height = 0.5 + 0.35 * broad + 0.07 * ridges + 0.3 * pits * craters;
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), clamp(height, 0.0, 1.0));
}
`

const NO_DETAIL = { base: null, seed: 0, warp: 0, soften: 0, craters: 0, grain: 0 }

function bake(gl, width, uniforms, colorSpace = THREE.NoColorSpace) {
  const target = new THREE.WebGLRenderTarget(width, width / 2, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    wrapS: THREE.RepeatWrapping,
    anisotropy: 8,
    colorSpace,
  })
  // Um material só, nunca descartado: descartar faria a placa compilar o mesmo
  // shader de novo a cada mapa.
  const material = cached(gl, 'material', () => new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    blending: THREE.NoBlending,
    depthTest: false,
    uniforms: Object.fromEntries(Object.keys({ kind: 0, ...NO_DETAIL }).map((key) => [key, { value: null }])),
  }))
  for (const [key, value] of Object.entries({ ...NO_DETAIL, ...uniforms })) material.uniforms[key].value = value
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  const previous = gl.getRenderTarget()
  gl.setRenderTarget(target)
  gl.render(quad, new THREE.Camera())
  gl.setRenderTarget(previous)
  quad.geometry.dispose()
  uniforms.base?.dispose()
  return target.texture
}

// Os corpos vivem enquanto a página vive, então os mapas ficam guardados por
// renderizador em vez de serem refeitos a cada montagem.
function cached(gl, key, create) {
  if (!mapsByRenderer.has(gl)) mapsByRenderer.set(gl, new Map())
  const maps = mapsByRenderer.get(gl)
  if (!maps.has(key)) maps.set(key, create())
  return maps.get(key)
}

// Telas de toque ficam com metade da resolução, pela memória de vídeo.
const fullWidth = () => (globalThis.matchMedia?.('(pointer: coarse)').matches ? 1024 : 2048)

export function getPlanetMap(gl, id) {
  return cached(gl, id, () => {
    const { kind, seed, warp, soften, craters, grain } = getSurfaceDetail(id)
    return bake(gl, DETAILED.has(id) ? fullWidth() : 1024, {
      base: paintBase(getBodySurface(id)), kind: KINDS[kind], seed, warp, soften, craters, grain,
    })
  })
}

export function getCloudMap(gl) {
  return cached(gl, 'clouds', () => bake(gl, fullWidth(), { kind: CLOUDS }))
}

export function getSkyMap(gl) {
  return cached(gl, 'sky', () => bake(gl, 2048, { kind: SKY }, THREE.SRGBColorSpace))
}
