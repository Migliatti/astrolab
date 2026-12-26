import { useMemo, useRef, useState } from 'react'
import { HoverLabel } from '../components/HoverLabel.jsx'
import { ScaleLayers } from '../components/ScaleLayers.jsx'
import { resolveLabelVisibility } from '../utils/labels.js'
import { getArrivalView } from './cameraTravel.js'
import { CelestialBodies } from './CelestialBodies.jsx'
import { SceneCanvas } from './SceneCanvas.jsx'
import { getSceneDestinations } from './layout.js'
import { MapLines } from './MapLines.jsx'
import { MapNavigator } from './MapNavigator.jsx'
import { SCALE_LAYERS } from './scaleLayers.js'
import { formatSpan, getLayerView } from './scaleView.js'

export function ExplorationScene({
  destinations,
  selectedId,
  currentLocationId,
  onSelectDestination,
  onConfirmTravel,
  travel,
  onTravelComplete,
  travelMode,
  showLayers,
  labels,
  reducedMotion,
}) {
  const sceneDestinations = useMemo(() => getSceneDestinations(destinations), [destinations])
  const [initialView] = useState(() => getArrivalView(sceneDestinations.find(({ id }) => id === 'earth')))
  const viewRef = useRef(initialView)
  const [scale, setScale] = useState(() => ({ layerId: null, size: formatSpan(initialView.span) }))
  const [jump, setJump] = useState(null)
  const isTravelling = travel?.status === 'travelling'
  const [hoveredId, setHoveredId] = useState(null)
  const labelVisibility = resolveLabelVisibility(labels)
  const hoveredDestination = isTravelling || !labelVisibility.hover
    ? undefined
    : destinations.find(({ id }) => id === hoveredId)

  function handleSelectLayer(layerId) {
    const layer = SCALE_LAYERS.find(({ id }) => id === layerId)
    setJump({
      view: getLayerView(layer, sceneDestinations),
      travelMode: reducedMotion || travelMode === 'instant' ? 'instant' : 'short',
    })
  }

  return (
    <main className="exploration-scene" aria-label="Visão geral celeste navegável">
      <SceneCanvas isTravelling={isTravelling}>
        <MapNavigator
          viewRef={viewRef}
          bodies={sceneDestinations}
          travel={travel}
          jump={jump}
          onTravelComplete={onTravelComplete}
          onScaleChange={setScale}
        />
        <MapLines bodies={sceneDestinations} viewRef={viewRef} selectedId={selectedId} hoveredId={hoveredId} />
        <CelestialBodies
          destinations={sceneDestinations}
          viewRef={viewRef}
          selectedId={selectedId}
          currentLocationId={currentLocationId}
          hoveredId={hoveredId}
          showSceneLabels={labelVisibility.scene}
          reducedMotion={reducedMotion}
          onHoverChange={setHoveredId}
          onSelectDestination={onSelectDestination}
          onConfirmTravel={onConfirmTravel}
        />
      </SceneCanvas>
      {showLayers && (
        <ScaleLayers layers={SCALE_LAYERS} scale={scale} disabled={isTravelling} onSelectLayer={handleSelectLayer} />
      )}
      <HoverLabel
        destination={hoveredDestination}
        isSelected={hoveredId === selectedId}
        isCurrentLocation={hoveredId === currentLocationId}
      />
    </main>
  )
}
