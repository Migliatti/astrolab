// Este componente cuida de ponteiro, seleção e viagem. Aparência é delegada:
// o perfil vem de appearance.js e cada decoração tem seu próprio adaptador.

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

import { getBodyAppearance } from './appearance.js'
import { BlackHole } from './BlackHole.jsx'
import { BodyLabel } from './BodyLabel.jsx'
import { BodyRing } from './BodyRing.jsx'
import { BodySurface } from './BodySurface.jsx'
import { hasBodySurface } from './bodySurfaces.js'
import { CategoryEffects } from './CategoryEffects.jsx'
import { Halo } from './Halo.jsx'
import { getLightDirection } from './lighting.js'
import { LuminousBody } from './LuminousBody.jsx'
import { Reticle } from './Reticle.jsx'
import { placeBody } from './scaleView.js'

const UP = new THREE.Vector3(0, 1, 0)

const NO_RAYCAST = () => null

function SpinningGroup({ spin, children }) {
  const ref = useRef(null)

  // `spin` já vem zerado do perfil sob movimento reduzido: aqui não há segunda
  // regra, só a consequência.
  useFrame((_, delta) => {
    if (ref.current && spin) ref.current.rotation.y += spin * delta
  })

  return <group ref={ref}>{children}</group>
}

function CelestialBody({
  destination,
  parent,
  viewRef,
  selectedId,
  currentLocationId,
  hoveredId,
  showSceneLabels,
  reducedMotion,
  onHoverChange,
  onSelectDestination,
  onConfirmTravel,
}) {
    const { id, name, category, position, radius, realRadius, diffuse, pole } = destination
    const groupRef = useRef(null)
    const [isShown, setIsShown] = useState(false)
    const tilt = useMemo(
      () => (pole ? new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(...pole)) : undefined),
      [pole],
    )
    const appearance = useMemo(
      () => getBodyAppearance(id, category, { reducedMotion }),
      [id, category, reducedMotion],
    )
    const isSelected = id === selectedId
    const isHovered = id === hoveredId
    const isCurrentLocation = id === currentLocationId
    const hasSurface = hasBodySurface(id)
    const isBlackHole = category === 'black-hole'
    const isHighlighted = isSelected || isHovered
    const light = useMemo(() => getLightDirection(position), [position])
    const luminous = {
      radius, art: appearance.art, color: appearance.color, moving: !reducedMotion, highlighted: isHighlighted,
    }

    useFrame(({ camera }) => {
      const placed = placeBody({
        body: destination, parent, view: viewRef.current, camera: camera.position.toArray(), highlighted: isHighlighted,
      })
      groupRef.current.position.fromArray(placed.position)
      groupRef.current.scale.setScalar(Math.max(placed.radius / radius, 1e-9))
      setIsShown(placed.presence > 0.05)
    }, -0.4)

    // Uma nebulosa envolve outros corpos: o ponteiro passa por ela até o menor.
    function coversSmallerBody({ intersections }) {
      return diffuse && intersections.some(({ object }) => object.userData.realRadius < realRadius)
    }

    function handlePointerOver(event) {
      if (coversSmallerBody(event)) return
      event.stopPropagation()
      document.body.style.cursor = isCurrentLocation ? 'default' : 'pointer'
      onHoverChange(id)
    }

    function handlePointerOut(event) {
      event.stopPropagation()
      document.body.style.cursor = 'auto'
      onHoverChange((current) => (current === id ? null : current))
    }

    function handleClick(event) {
      if (coversSmallerBody(event)) return
      event.stopPropagation()
      if (isCurrentLocation) return
      if (isSelected) {
        onConfirmTravel(id)
        return
      }
      onSelectDestination(id)
    }

    return (
      <group ref={groupRef} visible={isShown} quaternion={tilt}>
        <SpinningGroup spin={appearance.spin}>
          {hasSurface && (
            <BodySurface id={id} radius={radius} light={light} highlighted={isHighlighted} moving={!reducedMotion} />
          )}
          {appearance.art?.type === 'star' && <LuminousBody {...luminous} />}
        </SpinningGroup>
        {appearance.art && appearance.art.type !== 'star' && <LuminousBody {...luminous} />}

        {/* A decoração nunca responde ao raycaster: quem recebe o ponteiro é
            esta esfera invisível, um pouco maior que o corpo. */}
        <mesh
          userData={{ realRadius }}
          raycast={isShown ? THREE.Mesh.prototype.raycast : NO_RAYCAST}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        >
          <sphereGeometry args={[radius * 1.05, 20, 14]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {isBlackHole && <BlackHole radius={radius} moving={!reducedMotion} />}
        <Halo radius={radius} halo={appearance.halo} />
        <BodyRing radius={radius} ring={appearance.ring} light={light} />
        <CategoryEffects id={id} radius={radius} particles={appearance.particles} />

        {isHighlighted && <Reticle radius={radius} />}
        {showSceneLabels && isShown && <BodyLabel name={name} radius={radius} />}
      </group>
    )
}

export function CelestialBodies({ destinations, ...props }) {
  return destinations.map((destination) => {
    const parent = destinations.find(({ id }) => id === destination.parentId)
    return <CelestialBody key={destination.id} destination={destination} parent={parent} {...props} />
  })
}
