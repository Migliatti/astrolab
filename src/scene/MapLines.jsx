// Linhas técnicas do mapa: órbitas, anéis de distância e hastes até a eclíptica.
// As regras (o que aparece em cada escala) estão em mapLines.js.

import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { getGridAnchor, getGridRings, getOrbitOpacity } from './mapLines.js'
import { placeBody, VIEW_DISTANCE } from './scaleView.js'

const LINE_COLOR = '#8db4f5'
const HIGHLIGHT_COLOR = '#ffe2a6'
const GRID_COLOR = '#5d80bd'
const RING_STEPS = 256
const material = { transparent: true, depthWrite: false, toneMapped: false }

// Depois do MapNavigator (-0.5), junto com os corpos.
const FRAME_ORDER = -0.4

// Ponto do mapa (UA) para a cena, na vista atual.
const toScene = (point, { focus, span }) => (
  point.map((value, axis) => ((value - focus[axis]) / span) * VIEW_DISTANCE)
)

function segments(points) {
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3))
}

const onCircle = (step, count, radius = 1) => {
  const angle = (step / count) * 2 * Math.PI
  return [radius * Math.cos(angle), 0, -radius * Math.sin(angle)]
}

// Anel graduado: um traço a cada 5 graus, mais longo a cada 30.
const RING = segments([
  ...Array.from({ length: RING_STEPS }, (_, i) => [onCircle(i, RING_STEPS), onCircle(i + 1, RING_STEPS)]).flat(),
  ...Array.from({ length: 72 }, (_, i) => [onCircle(i, 72), onCircle(i, 72, i % 6 ? 1.012 : 1.035)]).flat(),
])
const STALK = segments([[0, 0, 0], [0, 1, 0]])
const FOOT = segments([[-0.2, 0, 0], [0.2, 0, 0], [0, 0, -0.2], [0, 0, 0.2]])

function Orbit({ body, parent, viewRef, highlighted }) {
  const ref = useRef(null)
  const size = useMemo(() => Math.max(...body.orbitPath.map((point) => Math.hypot(...point))), [body])
  // O rastro é forte no corpo e apaga por onde ele passou há mais tempo.
  const geometry = useMemo(() => segments(body.orbitPath).setAttribute('color', new THREE.Float32BufferAttribute(
    body.orbitPath.flatMap((_, step, path) => [1, 1, 1, 1 - 0.8 * (step / (path.length - 1))]), 4,
  )), [body])

  useFrame(() => {
    const view = viewRef.current
    const line = ref.current
    const opacity = getOrbitOpacity(size, view.span)
    line.visible = opacity > 0
    line.material.opacity = opacity * (highlighted ? 1 : 0.7)
    line.position.fromArray(toScene(parent.position, view))
    line.scale.setScalar(VIEW_DISTANCE / view.span)
  }, FRAME_ORDER)

  return (
    <line ref={ref} geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial {...material} vertexColors color={highlighted ? HIGHLIGHT_COLOR : LINE_COLOR} />
    </line>
  )
}

// Liga uma estrela ou nebulosa ao plano dos anéis: mostra se ela está acima ou
// abaixo dele, o que a tela plana esconde.
function Stalk({ body, parent, bodies, viewRef, highlighted }) {
  const ref = useRef(null)
  const stalkRef = useRef(null)

  useFrame(({ camera }) => {
    const view = viewRef.current
    const { presence } = placeBody({ body, parent, view, camera: camera.position.toArray() })
    const [x, y, z] = toScene(body.position, view)
    const floor = toScene(getGridAnchor(view, bodies).position, view)[1]
    ref.current.visible = presence > 0.05
    ref.current.position.set(x, floor, z)
    stalkRef.current.scale.y = y - floor || 1e-9
    for (const line of ref.current.children) line.material.opacity = presence * (highlighted ? 0.9 : 0.5)
  }, FRAME_ORDER)

  const color = highlighted ? HIGHLIGHT_COLOR : LINE_COLOR
  return (
    <group ref={ref}>
      <lineSegments ref={stalkRef} geometry={STALK} frustumCulled={false}>
        <lineBasicMaterial {...material} color={color} />
      </lineSegments>
      <lineSegments geometry={FOOT}>
        <lineBasicMaterial {...material} color={color} />
      </lineSegments>
    </group>
  )
}

function DistanceGrid({ bodies, viewRef }) {
  const groupRef = useRef(null)
  const [rings, setRings] = useState([])

  useFrame(({ camera }) => {
    const view = viewRef.current
    const anchor = getGridAnchor(view, bodies)
    const next = getGridRings(view.span, anchor.realRadius)
    if (next.map(({ label }) => label).join() !== rings.map(({ label }) => label).join()) setRings(next)

    const group = groupRef.current
    group.position.fromArray(toScene(anchor.position, view))
    // As medidas ficam do lado de quem olha.
    group.rotation.y = Math.atan2(camera.position.x, camera.position.z)
    for (const ring of group.children) {
      const { radius, opacity } = next.find(({ label }) => label === ring.name) ?? { radius: 0, opacity: 0 }
      ring.visible = opacity > 0
      ring.scale.setScalar((radius / view.span) * VIEW_DISTANCE || 1e-9)
      const [line] = ring.children
      line.rotation.y = -group.rotation.y
      line.material.opacity = opacity * 0.55
    }
  }, FRAME_ORDER)

  return (
    <group ref={groupRef}>
      {rings.map(({ label }) => (
        <group key={label} name={label}>
          <lineSegments geometry={RING} frustumCulled={false}>
            <lineBasicMaterial {...material} color={GRID_COLOR} />
          </lineSegments>
          <Html position={[0, 0, 1]} center zIndexRange={[0, 0]} style={{ pointerEvents: 'none' }}>
            <span className="grid-label" aria-hidden="true">{label}</span>
          </Html>
        </group>
      ))}
    </group>
  )
}

export function MapLines({ bodies, viewRef, selectedId, hoveredId }) {
  return (
    <>
      <DistanceGrid bodies={bodies} viewRef={viewRef} />
      {bodies.map((body) => {
        const props = {
          body,
          viewRef,
          parent: bodies.find(({ id }) => id === body.parentId),
          highlighted: body.id === selectedId || body.id === hoveredId,
        }
        if (body.orbitPath) return <Orbit key={body.id} {...props} />
        return body.parentId === 'sun' ? <Stalk key={body.id} bodies={bodies} {...props} /> : null
      })}
    </>
  )
}
