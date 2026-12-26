import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { finishLoading } from '../utils/loadingScreen.js'
import { ARRIVAL_DIRECTION } from './cameraTravel.js'
import { FIELD_OF_VIEW, VIEW_DISTANCE } from './scaleView.js'
import { Starfield } from './Starfield.jsx'

const CAMERA = { position: ARRIVAL_DIRECTION.map((value) => value * VIEW_DISTANCE), fov: FIELD_OF_VIEW }

// useFrame roda antes do desenho: no segundo quadro, o primeiro já está na tela.
function FirstFrame() {
  const frames = useRef(0)
  useFrame(() => {
    frames.current += 1
    if (frames.current === 2) finishLoading()
  })
  return null
}

export function SceneCanvas({ children, isTravelling }) {
  return (
    <Canvas camera={CAMERA} dpr={[1, 1.5]}>
      <color attach="background" args={['#03050c']} />
      <Starfield />
      <FirstFrame />
      {children}
      <OrbitControls makeDefault enabled={!isTravelling} enablePan zoomSpeed={2.5} />
    </Canvas>
  )
}
