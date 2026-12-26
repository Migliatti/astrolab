// Este componente cuida de ponteiro, seleção e viagem. Aparência é delegada:
// o perfil vem de appearance.js e cada decoração tem seu próprio adaptador.

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'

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
  selectedId,
  currentLocationId,
  hoveredId,
  showSceneLabels,
  reducedMotion,
  onHoverChange,
  onSelectDestination,
  onConfirmTravel,
}) {
    const { id, name, category, position, radius } = destination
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

    function handlePointerOver(event) {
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
      event.stopPropagation()
      if (isCurrentLocation) return
      if (isSelected) {
        onConfirmTravel(id)
        return
      }
      onSelectDestination(id)
    }

    return (
      <group position={position} scale={isSelected ? 1.25 : 1}>
        <SpinningGroup spin={appearance.spin}>
          {hasSurface && (
            <BodySurface id={id} radius={radius} light={light} highlighted={isHighlighted} moving={!reducedMotion} />
          )}
          {appearance.art?.type === 'star' && <LuminousBody {...luminous} />}
        </SpinningGroup>
        {appearance.art && appearance.art.type !== 'star' && <LuminousBody {...luminous} />}

        {/* A decoração nunca responde ao raycaster: quem recebe o ponteiro é
            esta esfera invisível, um pouco maior que o corpo. */}
        <mesh onPointerOver={handlePointerOver} onPointerOut={handlePointerOut} onClick={handleClick}>
          <sphereGeometry args={[radius * 1.05, 20, 14]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        {isBlackHole && <BlackHole radius={radius} moving={!reducedMotion} />}
        <Halo radius={radius} halo={appearance.halo} />
        <BodyRing radius={radius} ring={appearance.ring} light={light} />
        <CategoryEffects id={id} radius={radius} particles={appearance.particles} />

        {showSceneLabels && <BodyLabel name={name} radius={radius} />}
      </group>
    )
}

export function CelestialBodies({ destinations, ...props }) {
  return destinations.map((destination) => {
    return <CelestialBody key={destination.id} destination={destination} {...props} />
  })
}
