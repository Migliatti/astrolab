import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { ARRIVAL_DIRECTION } from './cameraTravel.js'
import { FIELD_OF_VIEW, VIEW_DISTANCE } from './scaleView.js'
import { Starfield } from './Starfield.jsx'

const CAMERA = { position: ARRIVAL_DIRECTION.map((value) => value * VIEW_DISTANCE), fov: FIELD_OF_VIEW }

export function SceneCanvas({ children, isTravelling }) {
  return (
    <Canvas camera={CAMERA} dpr={[1, 1.5]}>
      <color attach="background" args={['#03050c']} />
      <Starfield />
      {children}
      <OrbitControls makeDefault enabled={!isTravelling} enablePan zoomSpeed={2.5} />
    </Canvas>
  )
}
