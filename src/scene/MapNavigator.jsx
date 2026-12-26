// Dono da vista do mapa. O OrbitControls gira, desloca e faz a pinça; aqui o que
// ele moveu vira escala do mapa, e a câmera volta à distância fixa.

import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { ARRIVAL_DIRECTION, getArrivalView, getFlightView, getTravelDurationMs } from './cameraTravel.js'
import { SCALE_LAYERS } from './scaleLayers.js'
import { clampSpan, formatSpan, getActiveLayerId, VIEW_DISTANCE } from './scaleView.js'

const LINE_HEIGHT = 16

function pointCamera(camera, controls, direction) {
  const length = Math.hypot(...direction) || 1
  camera.position.set(...direction.map((value) => (value / length) * VIEW_DISTANCE))
  controls?.target.set(0, 0, 0)
  camera.lookAt(0, 0, 0)
}

export function MapNavigator({ viewRef, bodies, travel, jump, onTravelComplete, onScaleChange }) {
  const camera = useThree((state) => state.camera)
  const controls = useThree((state) => state.controls)
  const gl = useThree((state) => state.gl)
  const flightRef = useRef(null)
  const reportedRef = useRef('')
  const status = travel?.status
  const destination = bodies.find(({ id }) => id === travel?.destinationId)

  useEffect(() => {
    if (!destination) return

    const to = getArrivalView(destination)
    if (status === 'travelling') {
      flightRef.current = { to, durationMs: getTravelDurationMs(travel.travelMode), onEnd: onTravelComplete }
    } else {
      flightRef.current = null
      viewRef.current = to
      pointCamera(camera, controls, ARRIVAL_DIRECTION)
    }
    // onTravelComplete muda a cada render e não reinicia a viagem.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, controls, destination, status, viewRef])

  useEffect(() => {
    if (jump) flightRef.current = { to: jump.view, durationMs: getTravelDurationMs(jump.travelMode) }
  }, [jump])

  // Um gesto da pessoa interrompe a troca de camada, mas não a viagem.
  useEffect(() => {
    if (!controls) return
    const cancelJump = () => {
      if (status !== 'travelling') flightRef.current = null
    }

    // A roda do OrbitControls dá um passo fixo por evento, rápido demais no
    // trackpad para um mapa deste tamanho: aqui o passo segue o gesto.
    function handleWheel(event) {
      event.preventDefault()
      event.stopPropagation()
      if (status === 'travelling') return
      cancelJump()
      const pixels = event.deltaY * (event.deltaMode === 1 ? LINE_HEIGHT : 1)
      const step = Math.max(-120, Math.min(120, pixels * (event.ctrlKey ? 8 : 1)))
      viewRef.current = { ...viewRef.current, span: viewRef.current.span * Math.exp(step * 0.004) }
    }

    const scene = gl.domElement.closest('.exploration-scene')
    scene.addEventListener('wheel', handleWheel, { capture: true, passive: false })
    controls.addEventListener('start', cancelJump)
    return () => {
      scene.removeEventListener('wheel', handleWheel, { capture: true })
      controls.removeEventListener('start', cancelJump)
    }
  }, [controls, gl, status, viewRef])

  // Depois do OrbitControls (-1) e antes dos corpos (-0.4).
  useFrame(({ clock }) => {
    const flight = flightRef.current

    if (flight) {
      flight.startedAt ??= clock.elapsedTime
      flight.from ??= viewRef.current
      flight.direction ??= camera.position.toArray().map((value) => value / VIEW_DISTANCE)
      const progress = flight.durationMs
        ? Math.min(1, ((clock.elapsedTime - flight.startedAt) * 1000) / flight.durationMs)
        : 1
      viewRef.current = getFlightView(flight.from, flight.to, progress)
      pointCamera(camera, controls, flight.direction.map(
        (value, axis) => value + (ARRIVAL_DIRECTION[axis] - value) * progress,
      ))
      if (progress === 1) {
        flightRef.current = null
        flight.onEnd?.()
      }
    } else if (controls) {
      const { focus, span } = viewRef.current
      const unit = span / VIEW_DISTANCE
      const offset = camera.position.clone().sub(controls.target)
      const moved = controls.target.toArray()
      const view = {
        focus: focus.map((value, axis) => value + moved[axis] * unit),
        span: span * (offset.length() / VIEW_DISTANCE),
      }
      viewRef.current = { ...view, span: clampSpan(view, bodies) }
      camera.position.copy(offset.setLength(VIEW_DISTANCE))
      controls.target.set(0, 0, 0)
    }

    const size = formatSpan(viewRef.current.span)
    const layerId = getActiveLayerId(viewRef.current, SCALE_LAYERS, bodies)
    const report = `${layerId} ${size}`
    if (report !== reportedRef.current) {
      reportedRef.current = report
      onScaleChange({ layerId, size })
    }
  }, -0.5)

  return null
}
