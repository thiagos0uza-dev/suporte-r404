import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { Html, Stars } from '@react-three/drei'
import { Robot } from '../../three/characters/Robot'
import { Floaty } from '../../three/objects/Common'
import { on } from '../../game/interactions/director'
import { useGame } from '../../game/state/store'
import { useUIValue } from '../../game/state/ui'
import { CoffeeMachine, Desk, Lights, RedButton, Room } from './objects'
import { ArchiveRoom, DOOR_POS, Door3D, FarmRoom, LaunchRoom, ROOM_BG, StudioRoom, SupervisorRoom, type RoomId } from './rooms'
import { SPOT, tapButton } from './script'

export default function SupportScene() {
  const phase = useGame((s) => s.phase)
  const quality = useGame((s) => s.settings.quality)
  const btn = useUIValue<number | null>('btn')
  const robotRef = useRef<THREE.Group>(null!)
  const [room, setRoom] = useState<RoomId>('central')
  const doors = useUIValue<{ yes?: string; no?: string; active: boolean } | null>('doors')
  const btnActive = typeof btn === 'number' && btn > 0

  useEffect(() => {
    const offs = [
      on('room', (r) => setRoom(r as RoomId)),
      on('robot:place', (p) => {
        const { pos, rotY } = p as { pos: number[]; rotY: number }
        gsap.killTweensOf(robotRef.current.position)
        robotRef.current.position.set(pos[0], pos[1], pos[2])
        robotRef.current.rotation.y = rotY
      }),
      on('robot:to', (p) => {
        const { pos, rotY, dur } = p as { pos: number[]; rotY: number; dur: number }
        gsap.killTweensOf(robotRef.current.position)
        gsap.to(robotRef.current.position, { x: pos[0], y: pos[1], z: pos[2], duration: dur, ease: 'power2.inOut' })
        gsap.to(robotRef.current.rotation, { y: rotY, duration: Math.min(dur, 0.5) })
      }),
    ]
    return () => offs.forEach((f) => f())
  }, [])

  useEffect(() => {
    useGame.setState({ sceneReady: phase })
  }, [phase])

  return (
    <>
      <color attach="background" args={[ROOM_BG[room]]} />
      <fog attach="fog" args={[ROOM_BG[room], 14, 40]} />
      {(room === 'central' || room === 'launch' || room === 'archive') && <Stars radius={60} depth={30} count={quality === 'low' ? 500 : 1400} factor={3} fade speed={0.6} />}
      <Lights initial="normal" />
      {room === 'central' && (
        <>
          <Room />
          <Floaty seed={1}>
            <Desk position={[-1.7, 0, -0.9]} rotation-y={0.35} />
          </Floaty>
          <Floaty seed={2}>
            <CoffeeMachine position={[-3.7, 0, 0.1]} rotation-y={0.55} />
          </Floaty>
          <group position={[3.6, 0, 0.1]} rotation-y={-0.55}>
            <group
              onClick={(e) => {
                e.stopPropagation()
                if (e.delta > 10) return
                tapButton()
              }}
              onPointerOver={() => btnActive && (document.body.style.cursor = 'pointer')}
              onPointerOut={() => (document.body.style.cursor = '')}
            >
              <RedButton />
              <mesh visible={false} position-y={1}>
                <cylinderGeometry args={[0.7, 0.7, 1.4, 8]} />
              </mesh>
            </group>
            {btnActive && (
              <Html position={[0, 2.0, 0]} center zIndexRange={[20, 10]}>
                <button className="hotspot" onClick={tapButton} data-testid="stress-button">
                  APERTAR ({btn})
                </button>
              </Html>
            )}
          </group>
        </>
      )}
      {room === 'supervisor' && <SupervisorRoom />}
      {room === 'farm' && <FarmRoom />}
      {room === 'archive' && <ArchiveRoom />}
      {room === 'launch' && <LaunchRoom />}
      {room === 'studio' && <StudioRoom />}
      {doors?.yes && <Door3D kind="yes" label={doors.yes} active={doors.active} position={DOOR_POS.yes} rotation-y={0.15} />}
      {doors?.no && <Door3D kind="no" label={doors.no} active={doors.active} position={DOOR_POS.no} rotation-y={-0.25} />}
      <Robot ref={robotRef} position={SPOT.desk} rotation-y={Math.PI + 0.35} />
    </>
  )
}
