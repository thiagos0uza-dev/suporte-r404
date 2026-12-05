import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { Html, RoundedBox } from '@react-three/drei'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import { on, emit } from '../../game/interactions/director'
import { std } from '../../three/materials'
import { useCanvasTex } from '../../three/objects/Common'
import { fitText, roundRect } from '../../utils/canvas'
import { palette } from '../../content/config'

type G = ThreeElements['group']
export type RoomId = 'central' | 'supervisor' | 'farm' | 'archive' | 'launch' | 'studio'

/** Cor de fundo/névoa de cada sala. */
export const ROOM_BG: Record<RoomId, string> = {
  central: '#0b0918',
  supervisor: '#1d1208',
  farm: '#8fd3ff',
  archive: '#120c08',
  launch: '#05040f',
  studio: '#2a1d3d',
}

/* ===================================================================== */
/*  Peças comuns                                                          */
/* ===================================================================== */
function Floor({ color, r = 7.2 }: { color: string; r?: number }) {
  return (
    <mesh position-y={-0.05} material={std(color, { rough: 0.9 })}>
      <cylinderGeometry args={[r, r, 0.1, 12]} />
    </mesh>
  )
}

function BackWall({ color, h = 5 }: { color: string; h?: number }) {
  return (
    <mesh position-y={h / 2} material={std(color, { rough: 0.85, flat: true })}>
      <cylinderGeometry args={[6.6, 6.6, h, 14, 1, true, Math.PI * 0.6, Math.PI * 0.8]} />
    </mesh>
  )
}

function Sign({ text, w = 2, h = 0.5, bg = '#ffd27a', fg = '#1a1633', ...p }: G & { text: string; w?: number; h?: number; bg?: string; fg?: string }) {
  const tex = useCanvasTex(512, Math.round((512 * h) / w), (ctx, cw, ch) => {
    ctx.fillStyle = bg
    roundRect(ctx, 0, 0, cw, ch, 22)
    ctx.fill()
    fitText(ctx, text, { x: 18, y: 8, w: cw - 36, h: ch - 16, max: 90, color: fg, weight: 900 })
  }, [text, bg, fg])
  return (
    <mesh {...(p as ThreeElements['mesh'])}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} toneMapped={false} transparent />
    </mesh>
  )
}

/* ===================================================================== */
/*  Sala do Supervisor                                                    */
/* ===================================================================== */
function Frame({ label, ...p }: G & { label: string }) {
  const tex = useCanvasTex(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#f6efe0'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#1a1633'
    ctx.fillRect(58, 40, 140, 110)
    ctx.fillStyle = '#ece9ff'
    roundRect(ctx, 78, 60, 100, 70, 18)
    ctx.fill()
    ctx.fillStyle = '#7ff3ff'
    ctx.fillRect(105, 80, 12, 26)
    ctx.fillRect(140, 80, 12, 26)
    fitText(ctx, label, { x: 16, y: 170, w: w - 32, h: 120, max: 40, color: '#5b3a1a', weight: 800 })
  }, [label])
  return (
    <group {...p}>
      <mesh material={std('#8a5a2b')}>
        <boxGeometry args={[0.78, 0.96, 0.05]} />
      </mesh>
      <mesh position-z={0.03}>
        <planeGeometry args={[0.64, 0.8]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  )
}

export function SupervisorRoom() {
  return (
    <group>
      <Floor color="#5a3a22" />
      <mesh position-y={0.01} rotation-x={-Math.PI / 2} material={std('#8c2f39', { rough: 1 })}>
        <circleGeometry args={[3.2, 28]} />
      </mesh>
      <BackWall color="#3d2a1c" />
      {/* mesa chique */}
      <group position={[-2.6, 0, -1.6]} rotation-y={0.5}>
        <RoundedBox args={[2.2, 0.12, 1.0]} radius={0.04} position-y={0.95} material={std('#6b4423', { flat: false, rough: 0.35 })} />
        <mesh position={[0, 0.47, 0]} material={std('#4a2e17')}>
          <boxGeometry args={[2.0, 0.92, 0.8]} />
        </mesh>
        <Sign text="SUPERVISOR" w={0.9} h={0.22} position={[0, 1.13, 0.4]} rotation-x={-0.25} bg="#d4af37" />
        <mesh position={[0.65, 1.08, -0.1]} material={std('#ffffff')}>
          <cylinderGeometry args={[0.08, 0.07, 0.16, 10]} />
        </mesh>
        {/* cadeira giratória */}
        <group position={[0, 0, -0.95]}>
          <RoundedBox args={[0.8, 1.1, 0.18]} radius={0.08} position={[0, 1.25, -0.25]} material={std('#1a1633', { flat: false })} />
          <RoundedBox args={[0.8, 0.16, 0.7]} radius={0.06} position-y={0.62} material={std('#1a1633', { flat: false })} />
          <mesh position-y={0.3} material={std('#9a93c9', { metal: 0.6 })}>
            <cylinderGeometry args={[0.05, 0.05, 0.6, 8]} />
          </mesh>
        </group>
      </group>
      {/* planta */}
      <group position={[3.4, 0, -1.4]}>
        <mesh position-y={0.3} material={std('#c96f3b')}>
          <cylinderGeometry args={[0.32, 0.25, 0.6, 10]} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.sin(i * 1.3) * 0.2, 0.9 + (i % 3) * 0.25, Math.cos(i * 1.3) * 0.2]} rotation-z={Math.sin(i) * 0.6} material={std('#3f9a54')}>
            <coneGeometry args={[0.18, 0.7, 5]} />
          </mesh>
        ))}
      </group>
      {/* funcionário do mês */}
      {[-3.6, 3.6].map((x, i) => (
        <Frame key={x} label={i ? 'FUNCIONÁRIO DO MÊS: R-404' : 'FUNCIONÁRIO DO ANO: R-404'} position={[x, 2.6, -5.2]} rotation-y={x < 0 ? 0.55 : -0.55} />
      ))}
      <Frame label="SUPERVISOR DO MÊS: R-404" position={[0, 3.9, -6.0]} scale={0.8} />
      <pointLight position={[0, 3.5, 1]} color="#ffcc88" intensity={14} distance={12} decay={1.6} />
    </group>
  )
}

/* ===================================================================== */
/*  Fazenda da Dona Vaca                                                  */
/* ===================================================================== */
export function Cow(p: G) {
  const head = useRef<THREE.Group>(null!)
  const [moo, setMoo] = useState<string | null>(null)
  useEffect(
    () =>
      on('cow:moo', (t) => {
        setMoo((t as string) ?? 'MUUUU')
        gsap.fromTo(head.current.rotation, { x: 0 }, { x: -0.45, duration: 0.18, yoyo: true, repeat: 5 })
        setTimeout(() => setMoo(null), 2600)
      }),
    [],
  )
  useFrame(({ clock }) => {
    if (!moo) head.current.rotation.z = Math.sin(clock.elapsedTime * 1.2) * 0.08
  })
  const white = std('#f7f5f0')
  const black = std('#1d1a24')
  return (
    <group {...p}>
      <RoundedBox args={[1.5, 0.85, 0.8]} radius={0.15} position-y={1.05} material={std('#f7f5f0', { flat: false })} />
      {[[-0.35, 1.3, 0.41], [0.3, 0.95, 0.41], [0.45, 1.35, -0.41], [-0.2, 0.9, -0.41]].map((q, i) => (
        <mesh key={i} position={q as [number, number, number]} material={black}>
          <boxGeometry args={[0.3 + (i % 2) * 0.12, 0.25, 0.02]} />
        </mesh>
      ))}
      {[[-0.55, 0.3], [0.55, 0.3], [-0.55, -0.3], [0.55, -0.3]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.33, z]} material={white}>
          <boxGeometry args={[0.18, 0.66, 0.18]} />
        </mesh>
      ))}
      <mesh position={[-0.85, 1.15, 0]} rotation-z={0.5} material={black}>
        <cylinderGeometry args={[0.03, 0.03, 0.5, 5]} />
      </mesh>
      {/* cabeça */}
      <group ref={head} position={[0.85, 1.45, 0]}>
        <RoundedBox args={[0.6, 0.55, 0.55]} radius={0.12} position={[0.18, 0, 0]} material={std('#f7f5f0', { flat: false })} />
        <RoundedBox args={[0.22, 0.34, 0.5]} radius={0.08} position={[0.5, -0.1, 0]} material={std('#ffb3c8', { flat: false })} />
        {[-0.14, 0.14].map((z) => (
          <group key={z}>
            <mesh position={[0.4, 0.1, z]} material={black}>
              <sphereGeometry args={[0.05, 8, 6]} />
            </mesh>
            <mesh position={[0.1, 0.33, z * 1.6]} rotation-x={z > 0 ? -0.5 : 0.5} material={std('#f0e2b6')}>
              <coneGeometry args={[0.05, 0.22, 5]} />
            </mesh>
            <mesh position={[0.0, 0.18, z * 2.6]} rotation-x={z > 0 ? 0.9 : -0.9} material={black}>
              <boxGeometry args={[0.12, 0.04, 0.22]} />
            </mesh>
          </group>
        ))}
        {/* telefone */}
        <mesh position={[0.18, -0.05, 0.36]} rotation-x={0.3} material={std('#ff6fa5')}>
          <boxGeometry args={[0.12, 0.34, 0.06]} />
        </mesh>
        {moo && (
          <Html position={[0.3, 0.75, 0]} center zIndexRange={[25, 15]}>
            <div className="moo-bubble">{moo}</div>
          </Html>
        )}
      </group>
    </group>
  )
}

export function FarmRoom() {
  const fence = useMemo(() => Array.from({ length: 13 }, (_, i) => -Math.PI * 0.85 + (i / 12) * Math.PI * 0.7), [])
  return (
    <group>
      <Floor color="#6cc24a" r={9} />
      {/* colinas */}
      {[[-7, -9, 4], [3, -11, 5.5], [10, -8, 3.5]].map(([x, z, r], i) => (
        <mesh key={i} position={[x, -r * 0.35, z]} material={std(i % 2 ? '#58ad3d' : '#7fd35a', { rough: 1 })}>
          <sphereGeometry args={[r, 10, 8]} />
        </mesh>
      ))}
      {/* cerca */}
      {fence.map((a, i) => (
        <group key={i} position={[Math.cos(a) * 6.2, 0, Math.sin(a) * 6.2]}>
          <mesh position-y={0.5} material={std('#c9965b')}>
            <boxGeometry args={[0.12, 1, 0.12]} />
          </mesh>
          {i < fence.length - 1 && (
            <mesh position={[(Math.cos(fence[i + 1]) - Math.cos(a)) * 3.1, 0.7, (Math.sin(fence[i + 1]) - Math.sin(a)) * 3.1]} rotation-y={-a - Math.PI / 2} material={std('#d9a86b')}>
              <boxGeometry args={[1.75, 0.08, 0.05]} />
            </mesh>
          )}
        </group>
      ))}
      {/* feno */}
      <mesh position={[3.6, 0.35, -0.6]} rotation-z={Math.PI / 2} material={std('#e8c35a')}>
        <cylinderGeometry args={[0.45, 0.45, 0.9, 12]} />
      </mesh>
      <Cow position={[-2.4, 0, 0.6]} rotation-y={0.35} />
      {/* sol */}
      <mesh position={[6, 7, -14]}>
        <sphereGeometry args={[1.4, 16, 12]} />
        <meshBasicMaterial color="#fff2a8" toneMapped={false} />
      </mesh>
      <directionalLight position={[5, 8, 4]} intensity={1.6} color="#fff4d6" />
      <hemisphereLight args={['#bfe6ff', '#4c8a3a', 0.9]} />
    </group>
  )
}

/* ===================================================================== */
/*  Arquivo Morto                                                         */
/* ===================================================================== */
const BOOK_COLORS = ['#7c6cff', '#ff6fa5', '#ffd27a', '#7ff3ff', '#c0392b', '#3f9a54', '#e8e1d0', '#5b4fb3']
function Shelf(p: G) {
  const books = useMemo(() => {
    const out: { x: number; y: number; h: number; w: number; c: string }[] = []
    for (let row = 0; row < 5; row++) {
      let x = -0.85
      let k = row * 7
      while (x < 0.8) {
        const w = 0.08 + ((k * 37) % 7) * 0.015
        const h = 0.42 + ((k * 13) % 5) * 0.05
        out.push({ x: x + w / 2, y: 0.25 + row * 0.75 + h / 2, h, w, c: BOOK_COLORS[(k * 5) % BOOK_COLORS.length] })
        x += w + 0.01
        k++
      }
    }
    return out
  }, [])
  return (
    <group {...p}>
      <mesh position-y={2} material={std('#4a2e17')}>
        <boxGeometry args={[1.9, 4, 0.5]} />
      </mesh>
      {books.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, 0.2]} material={std(b.c)}>
          <boxGeometry args={[b.w, b.h, 0.3]} />
        </mesh>
      ))}
    </group>
  )
}

export function ArchiveRoom() {
  return (
    <group>
      <Floor color="#3a2a1e" />
      <BackWall color="#231811" h={6} />
      {[-0.95, -0.7, 0.7, 0.95].map((a, i) => (
        <Shelf key={i} position={[Math.sin(a) * 5.6, 0, -Math.cos(a) * 5.6]} rotation-y={-a} />
      ))}
      {/* mesa de leitura com o manual gigante */}
      <group position={[2.9, 0, 0.2]} rotation-y={-0.6}>
        <mesh position-y={0.5} material={std('#5b3a1a')}>
          <boxGeometry args={[1.2, 1, 0.8]} />
        </mesh>
        <mesh position-y={1.18} rotation-x={-0.1} material={std('#7c6cff')}>
          <boxGeometry args={[1.1, 0.35, 0.75]} />
        </mesh>
        <Sign text="MANUAL DO DIA" w={0.9} h={0.2} position={[0, 1.18, 0.39]} bg="#f3ead6" />
      </group>
      {/* pilhas de papel */}
      {[[-3, -1], [-2.2, 1.5], [3.6, -2.2]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.25 + i * 0.1, z]} rotation-y={i} material={std('#e8e1d0')}>
          <boxGeometry args={[0.6, 0.5 + i * 0.2, 0.45]} />
        </mesh>
      ))}
      <Sign text="ARQUIVO MORTO" w={2.2} h={0.5} position={[0, 4.4, -6.1]} bg="#8a6d45" fg="#f3ead6" />
      <pointLight position={[2.6, 2.6, 0.8]} color="#ffcf87" intensity={12} distance={8} decay={1.5} />
    </group>
  )
}

/* ===================================================================== */
/*  Plataforma de lançamento                                              */
/* ===================================================================== */
export function LaunchRoom() {
  const stripes = useCanvasTex(512, 64, (ctx, w, h) => {
    ctx.fillStyle = '#ffd27a'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#1a1633'
    for (let x = -h; x < w; x += 48) {
      ctx.beginPath()
      ctx.moveTo(x, h)
      ctx.lineTo(x + 24, h)
      ctx.lineTo(x + 24 + h, 0)
      ctx.lineTo(x + h, 0)
      ctx.fill()
    }
  })
  stripes.wrapS = THREE.RepeatWrapping
  stripes.repeat.set(6, 1)
  return (
    <group>
      <Floor color="#2b2840" r={9} />
      {/* plataforma */}
      <mesh position={[0.1, 0.15, 0.9]} material={std('#5c5a78', { metal: 0.4, rough: 0.5 })}>
        <cylinderGeometry args={[1.4, 1.6, 0.3, 16]} />
      </mesh>
      <mesh position={[0.1, 0.31, 0.9]}>
        <cylinderGeometry args={[1.42, 1.42, 0.04, 32, 1, true]} />
        <meshBasicMaterial map={stripes} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0.1, 0.32, 0.9]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.6, 0.75, 32]} />
        <meshBasicMaterial color={palette.alert} toneMapped={false} />
      </mesh>
      {/* torre */}
      <group position={[-2.6, 0, -0.4]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position-y={0.5 + i * 1} material={std(i % 2 ? '#c0392b' : '#e8e1d0')}>
            <boxGeometry args={[0.7, 1, 0.7]} />
          </mesh>
        ))}
        <mesh position={[0.9, 4.2, 0.4]} material={std('#9a93c9', { metal: 0.6 })}>
          <boxGeometry args={[1.6, 0.12, 0.2]} />
        </mesh>
        <mesh position={[0, 6.2, 0]}>
          <sphereGeometry args={[0.15, 8, 6]} />
          <meshBasicMaterial color={palette.alert} toneMapped={false} />
        </mesh>
      </group>
      <Sign text="⚠ ÚLTIMO RECURSO ⚠" w={2.6} h={0.5} position={[2.6, 2.4, -3.2]} rotation-y={-0.4} />
      <Sign text="CONTAGEM: SEMPRE 3, 2, 1" w={2.2} h={0.36} position={[2.6, 1.8, -3.2]} rotation-y={-0.4} bg="#1a1633" fg="#7ff3ff" />
      <pointLight position={[0, 3, 2]} color="#ff9a7a" intensity={10} distance={10} decay={1.5} />
    </group>
  )
}

/* ===================================================================== */
/*  Estúdio de fotos                                                      */
/* ===================================================================== */
export function StudioRoom() {
  return (
    <group>
      <Floor color="#3a2a55" />
      {/* fundo infinito de papel */}
      <mesh position={[0.1, 2.2, -2.2]} material={std('#ffc6dc', { rough: 1, flat: false })}>
        <cylinderGeometry args={[3, 3, 4.4, 24, 1, true, Math.PI * 0.72, Math.PI * 0.56]} />
      </mesh>
      <mesh position={[0.1, 0.005, 0.3]} rotation-x={-Math.PI / 2} material={std('#ffc6dc', { rough: 1 })}>
        <circleGeometry args={[2.6, 24, Math.PI, Math.PI]} />
      </mesh>
      {/* softboxes */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 3.2, 0, 1.4]} rotation-y={s * -0.7}>
          <mesh position-y={1.1} material={std('#1a1633')}>
            <cylinderGeometry args={[0.04, 0.04, 2.2, 6]} />
          </mesh>
          <mesh position-y={2.35} material={std('#ffffff', { emissive: '#ffffff', ei: 0.9 })}>
            <boxGeometry args={[1.1, 1.1, 0.25]} />
          </mesh>
        </group>
      ))}
      {/* câmera no tripé (de costas para nós) */}
      <group position={[2.9, 0, 3.0]} rotation-y={-0.7}>
        {[0, 2.1, 4.2].map((a) => (
          <mesh key={a} position={[Math.sin(a) * 0.25, 0.6, Math.cos(a) * 0.25]} rotation={[Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35]} material={std('#1a1633')}>
            <cylinderGeometry args={[0.025, 0.025, 1.25, 5]} />
          </mesh>
        ))}
        <mesh position-y={1.35} material={std('#2b2840')}>
          <boxGeometry args={[0.5, 0.35, 0.3]} />
        </mesh>
        <mesh position={[0, 1.35, -0.25]} rotation-x={Math.PI / 2} material={std('#0d0b22', { metal: 0.5 })}>
          <cylinderGeometry args={[0.12, 0.14, 0.25, 12]} />
        </mesh>
      </group>
      <pointLight position={[0, 3, 3]} color="#ffffff" intensity={16} distance={10} decay={1.4} />
    </group>
  )
}

/* ===================================================================== */
/*  Porta clicável                                                        */
/* ===================================================================== */
export const DOOR_POS = { yes: [-0.3, 0, -4.3] as [number, number, number], no: [2.0, 0, -4.0] as [number, number, number] }

export function Door3D({ kind, label, active, ...p }: G & { kind: 'yes' | 'no'; label: string; active: boolean }) {
  const panel = useRef<THREE.Group>(null!)
  const glowRef = useRef<THREE.Mesh>(null!)
  const color = kind === 'yes' ? '#22c55e' : '#ff3b5c'
  useEffect(() => {
    const offs = [
      on('door:open', (k) => {
        if (k !== kind) return
        gsap.to(panel.current.rotation, { y: -1.7, duration: 0.7, ease: 'power2.out' })
      }),
      on('door:reset', () => {
        panel.current.rotation.y = 0
      }),
    ]
    return () => offs.forEach((f) => f())
  }, [kind])
  useFrame(({ clock }) => {
    const m = glowRef.current.material as THREE.MeshBasicMaterial
    m.opacity = active ? 0.55 + Math.sin(clock.elapsedTime * 4) * 0.25 : 0.15
  })
  const click = (e?: { stopPropagation: () => void; delta?: number }) => {
    e?.stopPropagation()
    if (e?.delta && e.delta > 10) return
    if (active) emit('door', kind)
  }
  return (
    <group {...p}>
      {/* luz do outro lado */}
      <mesh position={[0, 1.2, -0.06]}>
        <planeGeometry args={[1.1, 2.3]} />
        <meshBasicMaterial color={kind === 'yes' ? '#d9ffe6' : '#ffe0b0'} toneMapped={false} />
      </mesh>
      {/* batente */}
      <mesh position={[0, 2.42, 0]} material={std('#ece9ff')}>
        <boxGeometry args={[1.4, 0.16, 0.2]} />
      </mesh>
      {[-0.63, 0.63].map((x) => (
        <mesh key={x} position={[x, 1.2, 0]} material={std('#ece9ff')}>
          <boxGeometry args={[0.14, 2.4, 0.2]} />
        </mesh>
      ))}
      {/* folha da porta, com dobradiça na esquerda */}
      <group ref={panel} position={[-0.56, 0, 0.02]} onClick={click} onPointerOver={() => active && (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
        <mesh position={[0.56, 1.17, 0]} material={std(color, { rough: 0.4 })}>
          <boxGeometry args={[1.1, 2.3, 0.08]} />
        </mesh>
        <mesh position={[0.95, 1.15, 0.07]} material={std('#ffd27a', { metal: 0.7, rough: 0.3 })}>
          <sphereGeometry args={[0.06, 8, 6]} />
        </mesh>
        <mesh position={[0.56, 1.7, 0.05]}>
          <planeGeometry args={[0.6, 0.35]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
        <mesh position={[0.56, 1.7, 0.051]}>
          <planeGeometry args={[0.45, 0.2]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      </group>
      {/* brilho no chão */}
      <mesh ref={glowRef} position={[0, 0.02, 0.5]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.4, 0.9]} />
        <meshBasicMaterial color={color} transparent opacity={0.4} toneMapped={false} depthWrite={false} />
      </mesh>
      <pointLight position={[0, 1.4, 0.6]} color={color} intensity={active ? 3 : 0} distance={3} />
      {active && (
        <Html position={[kind === 'yes' ? -0.15 : 0.15, kind === 'yes' ? 2.75 : 3.35, 0]} center zIndexRange={[20, 10]}>
          <button className={`door-label ${kind}`} onClick={() => click()} data-testid={`door-${kind}`}>
            {label}
          </button>
        </Html>
      )}
    </group>
  )
}
