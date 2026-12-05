import { Suspense, lazy, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { useGame } from '../game/state/store'
import { CameraRig } from './cameraRig'
import { Bursts } from './effects/Bursts'
import { isLowEnd } from '../utils/device'

const SupportScene = lazy(() => import('../scenes/support/SupportScene'))

export default function Stage() {
  const phase = useGame((s) => s.phase)
  const quality = useGame((s) => s.settings.quality)
  const [autoDpr, setAutoDpr] = useState(() => (isLowEnd() ? 1 : 1.5))
  const dpr = quality === 'low' ? 1 : quality === 'high' ? Math.min(2, window.devicePixelRatio || 1) : autoDpr

  return (
    <Canvas
      className="stage"
      dpr={dpr}
      camera={{ fov: 50, near: 0.1, far: 200, position: [0, 2, 8] }}
      gl={{ antialias: quality !== 'low', preserveDrawingBuffer: true, powerPreference: 'high-performance', alpha: false }}
      onCreated={({ gl }) => gl.setClearColor('#0b0918')}
    >
      {quality === 'auto' && (
        <PerformanceMonitor onDecline={() => setAutoDpr(1)} onIncline={() => setAutoDpr(Math.min(1.75, window.devicePixelRatio || 1))} flipflops={3} />
      )}
      <CameraRig />
      <Bursts />
      <Suspense fallback={null}>{phase === 'support' && <SupportScene />}</Suspense>
    </Canvas>
  )
}
