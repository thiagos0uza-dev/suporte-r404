import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { on } from '../../game/interactions/director'

import { std } from '../../three/materials'
import { useCanvasTex } from '../../three/objects/Common'
import { FONT_DISPLAY, FONT_MONO, fitText, roundRect } from '../../utils/canvas'
import { palette } from '../../content/config'

type G = ThreeElements['group']

/* ===================================================================== */
/*  Sala                                                                  */
/* ===================================================================== */
export function Room() {
  const windowTex = useCanvasTex(512, 512, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w / 2, h / 2, w * 0.7)
    g.addColorStop(0, '#2a1f5c')
    g.addColorStop(1, '#07051a')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.9})`
      const s = Math.random() * 2.2
      ctx.fillRect(Math.random() * w, Math.random() * h, s, s)
    }
    const p = ctx.createRadialGradient(w * 0.66, h * 0.62, 10, w * 0.7, h * 0.66, 120)
    p.addColorStop(0, '#ffb0cf')
    p.addColorStop(0.6, '#a07cff')
    p.addColorStop(1, '#3a2a7a')
    ctx.fillStyle = p
    ctx.beginPath()
    ctx.arc(w * 0.7, h * 0.66, 110, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,220,240,.55)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.ellipse(w * 0.7, h * 0.66, 190, 34, -0.3, 0, Math.PI * 2)
    ctx.stroke()
  })
  return (
    <group>
      <mesh position-y={-0.05} material={std('#231c49', { rough: 0.9 })}>
        <cylinderGeometry args={[7.2, 7.2, 0.1, 10]} />
      </mesh>
      <mesh position-y={0.01} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[2.6, 2.68, 48]} />
        <meshBasicMaterial color={palette.violet} transparent opacity={0.35} toneMapped={false} />
      </mesh>
      <mesh position-y={0.01} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[5.2, 5.25, 64]} />
        <meshBasicMaterial color={palette.cyan} transparent opacity={0.15} toneMapped={false} />
      </mesh>
      {/* parede curva ao fundo */}
      <mesh position-y={2.4} material={std('#2c2458', { rough: 0.85, flat: true })}>
        <cylinderGeometry args={[6.6, 6.6, 4.9, 12, 1, true, Math.PI * 0.62, Math.PI * 0.76]} />
      </mesh>
      {/* frisos de luz */}
      {[0.6, 4.4].map((y) => (
        <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
          <torusGeometry args={[6.5, 0.025, 4, 64, Math.PI * 0.76]} />
          <meshBasicMaterial color={y < 1 ? palette.pink : palette.violet} toneMapped={false} />
        </mesh>
      ))}
      {/* janela redonda */}
      <group position={[0, 2.7, -6.25]}>
        <mesh>
          <circleGeometry args={[1.55, 40]} />
          <meshBasicMaterial map={windowTex} toneMapped={false} />
        </mesh>
        <mesh position-z={0.02} material={std('#d9d3ff', { rough: 0.4, metal: 0.4 })}>
          <torusGeometry args={[1.6, 0.12, 8, 40]} />
        </mesh>
      </group>
      {/* teto com luminárias */}
      <mesh position-y={4.85} rotation-x={Math.PI / 2} material={std('#1b1640', { rough: 1 })}>
        <circleGeometry args={[6.7, 12]} />
      </mesh>
    </group>
  )
}

/* ===================================================================== */
/*  Luzes com "humores"                                                  */
/* ===================================================================== */
type LightMode = 'off' | 'dark' | 'alarm' | 'normal' | 'love' | 'soft'
const MODES: Record<LightMode, { hemi: number; key: number; pink: number; cyan: number; red: number; color: string }> = {
  off: { hemi: 0.05, key: 0, pink: 0, cyan: 0.4, red: 0, color: '#ffffff' },
  dark: { hemi: 0.35, key: 0.25, pink: 4, cyan: 6, red: 0, color: '#c9bfff' },
  alarm: { hemi: 0.25, key: 0.2, pink: 1, cyan: 2, red: 30, color: '#ff8899' },
  normal: { hemi: 1.0, key: 1.4, pink: 8, cyan: 6, red: 0, color: '#ffffff' },
  love: { hemi: 1.0, key: 1.1, pink: 22, cyan: 4, red: 0, color: '#ffd6ea' },
  soft: { hemi: 0.55, key: 0.5, pink: 12, cyan: 3, red: 0, color: '#ffd6ea' },
}

export function Lights({ initial }: { initial: LightMode }) {
  const hemi = useRef<THREE.HemisphereLight>(null!)
  const key = useRef<THREE.DirectionalLight>(null!)
  const pink = useRef<THREE.PointLight>(null!)
  const cyan = useRef<THREE.PointLight>(null!)
  const red = useRef<THREE.PointLight>(null!)
  const mode = useRef<LightMode>(initial)
  const apply = (m: LightMode, dur: number) => {
    mode.current = m
    const c = MODES[m]
    gsap.to(hemi.current, { intensity: c.hemi, duration: dur })
    gsap.to(key.current, { intensity: c.key, duration: dur })
    gsap.to(pink.current, { intensity: c.pink, duration: dur })
    gsap.to(cyan.current, { intensity: c.cyan, duration: dur })
    gsap.to(red.current, { intensity: c.red, duration: dur * 0.3 })
    const col = new THREE.Color(c.color)
    gsap.to(key.current.color, { r: col.r, g: col.g, b: col.b, duration: dur })
  }
  useEffect(() => {
    apply(initial, 0.01)
    return on('lights', (m) => apply(m as LightMode, 1.2))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useFrame(({ clock }) => {
    if (mode.current === 'alarm') {
      const t = clock.elapsedTime
      red.current.intensity = 18 + Math.sin(t * 10) * 16
      red.current.position.x = Math.sin(t * 5) * 3
    }
  })
  return (
    <>
      <hemisphereLight ref={hemi} args={['#cfc6ff', '#1b1238', 1]} />
      <directionalLight ref={key} position={[3, 6, 5]} intensity={1.2} />
      <pointLight ref={pink} position={[0, 2.8, -5]} color={palette.pink} distance={14} decay={1.6} />
      <pointLight ref={cyan} position={[-1.7, 1.6, -0.2]} color={palette.cyan} distance={6} decay={1.6} />
      <pointLight ref={red} position={[0, 4, 0]} color={palette.alert} distance={18} decay={1.2} intensity={0} />
    </>
  )
}

/* ===================================================================== */
/*  Mesa + computador + caneca                                           */
/* ===================================================================== */
export function Desk(p: G) {
  const mug = useRef<THREE.Group>(null!)
  const spill = useRef<THREE.Mesh>(null!)
  const screen = useRef<THREE.Mesh>(null!)
  const [broken, setBroken] = useState(false)
  const codeTex = useCanvasTex(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#0d0b22'
    ctx.fillRect(0, 0, w, h)
    ctx.font = `600 22px ${FONT_MONO}`
    const words = ['chamado', 'sorriso', 'suporte', 'milkmoo', 'fila', 'resolver', 'if', 'humor', 'reboot', 'ticket', 'ok']
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = i % 5 === 0 ? palette.pink : i % 3 === 0 ? palette.cyan : '#8c84c9'
      let line = ' '.repeat((i * 7) % 6)
      for (let k = 0; k < 4; k++) line += words[(i * 3 + k * 5) % words.length] + (k % 2 ? '() ' : '.')
      ctx.fillText(line, 16, 26 + i * 24)
    }
  })
  const errTex = useCanvasTex(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#2a0b1d'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = palette.alert
    ctx.font = `900 120px ${FONT_DISPLAY}`
    ctx.textAlign = 'center'
    ctx.fillText('404', w / 2, 160)
    ctx.font = `600 24px ${FONT_MONO}`
    ctx.fillStyle = '#ffd6e6'
    ctx.fillText('humor não encontrado', w / 2, 230)
  })
  useFrame((_, dt) => {
    if (!broken) codeTex.offset.y = (codeTex.offset.y + dt * 0.05) % 1
  })
  useEffect(() => {
    codeTex.wrapS = codeTex.wrapT = THREE.RepeatWrapping
    const offs = [
      on('mug:fall', () => {
        const tl = gsap.timeline()
        tl.to(mug.current.rotation, { z: -1.7, duration: 0.35, ease: 'power2.in' })
          .to(mug.current.position, { x: 1.35, y: 0.08, z: 0.5, duration: 0.5, ease: 'power2.in' }, 0.15)
          .to(mug.current.rotation, { x: 2.5, duration: 0.5 }, 0.15)
          .to(spill.current.scale, { x: 1, y: 1, z: 1, duration: 1.2, ease: 'power2.out' }, 0.6)
      }),
      on('mug:reset', () => {
        mug.current.rotation.set(0, 0, 0)
        mug.current.position.set(0.85, 0.98, 0.15)
        spill.current.scale.setScalar(0.001)
      }),
      on('mug:fallen', () => {
        mug.current.rotation.set(2.5, 0, -1.7)
        mug.current.position.set(1.35, 0.08, 0.5)
        spill.current.scale.setScalar(1)
      }),
      on('computer:explode', () => {
        setBroken(true)
        gsap.fromTo(screen.current.scale, { x: 1.25, y: 1.25 }, { x: 1, y: 1, duration: 0.6, ease: 'elastic.out(1,0.4)' })
      }),
      on('computer:fix', () => setBroken(false)),
    ]
    return () => offs.forEach((f) => f())
  }, [codeTex])

  return (
    <group {...p}>
      <RoundedBox args={[2.2, 0.1, 0.95]} radius={0.04} position-y={0.92} material={std('#d9d3ff', { rough: 0.5, flat: false })} />
      {[-0.95, 0.95].map((x) => (
        <mesh key={x} position={[x, 0.45, 0]} material={std('#5b4fb3')}>
          <boxGeometry args={[0.12, 0.9, 0.8]} />
        </mesh>
      ))}
      {/* monitor */}
      <group position={[-0.15, 1.42, -0.2]}>
        <RoundedBox args={[1.25, 0.82, 0.08]} radius={0.05} material={std('#1a1633', { flat: false })} />
        <mesh ref={screen} position-z={0.045}>
          <planeGeometry args={[1.13, 0.7]} />
          <meshBasicMaterial map={broken ? errTex : codeTex} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.5, -0.05]} material={std('#5b4fb3')}>
          <cylinderGeometry args={[0.05, 0.12, 0.25, 8]} />
        </mesh>
      </group>
      {/* teclado */}
      <mesh position={[-0.15, 0.99, 0.22]} rotation-x={-0.08} material={std('#3b327a')}>
        <boxGeometry args={[0.8, 0.04, 0.26]} />
      </mesh>
      {/* caneca */}
      <group ref={mug} position={[0.85, 0.98, 0.15]}>
        <mesh position-y={0.12} material={std(palette.pink)}>
          <cylinderGeometry args={[0.1, 0.09, 0.24, 10]} />
        </mesh>
        <mesh position={[0.12, 0.13, 0]} material={std(palette.pink)}>
          <torusGeometry args={[0.06, 0.018, 6, 10]} />
        </mesh>
        <mesh position-y={0.23} material={std('#4a2a1a')}>
          <cylinderGeometry args={[0.085, 0.085, 0.01, 10]} />
        </mesh>
      </group>
      <mesh ref={spill} position={[1.05, 0.015, 0.75]} rotation-x={-Math.PI / 2} scale={0.001}>
        <circleGeometry args={[0.38, 12]} />
        <meshStandardMaterial color="#5a341f" roughness={0.15} />
      </mesh>
    </group>
  )
}

/* ===================================================================== */
/*  Máquina de café                                                      */
/* ===================================================================== */
export function CoffeeMachine(p: G) {
  const steam = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    steam.current.children.forEach((c, i) => {
      const k = (clock.elapsedTime * 0.5 + i / 3) % 1
      c.position.y = 1.0 + k * 0.6
      c.scale.setScalar(0.06 + k * 0.1)
      ;((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.4 * (1 - k)
    })
  })
  const label = useCanvasTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#120f26'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = palette.cyan
    ctx.font = `700 34px ${FONT_MONO}`
    ctx.textAlign = 'center'
    ctx.fillText('MILK MOO', w / 2, 56)
    ctx.fillStyle = palette.pink
    ctx.font = `600 22px ${FONT_MONO}`
    ctx.fillText('& café', w / 2, 96)
  })
  return (
    <group {...p}>
      <RoundedBox args={[0.9, 1.6, 0.7]} radius={0.12} position-y={0.8} material={std('#5b4fb3', { flat: false, rough: 0.5 })} />
      <RoundedBox args={[0.92, 0.35, 0.72]} radius={0.1} position-y={1.55} material={std(palette.shell, { flat: false })} />
      <mesh position={[0, 1.2, 0.36]}>
        <planeGeometry args={[0.6, 0.3]} />
        <meshBasicMaterial map={label} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.78, 0.33]} material={std('#1a1633')}>
        <boxGeometry args={[0.55, 0.5, 0.1]} />
      </mesh>
      <mesh position={[0, 0.95, 0.38]} material={std('#c9c3e6', { metal: 0.6, rough: 0.3 })}>
        <cylinderGeometry args={[0.04, 0.05, 0.12, 8]} />
      </mesh>
      <mesh position={[0, 0.62, 0.42]} material={std(palette.shell)}>
        <cylinderGeometry args={[0.1, 0.08, 0.18, 10]} />
      </mesh>
      <group ref={steam} position={[0, 0, 0.42]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* ===================================================================== */
/*  Botão vermelho                                                        */
/* ===================================================================== */
export function RedButton(p: G) {
  const btn = useRef<THREE.Mesh>(null!)
  const plate = useCanvasTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#ffd27a'
    roundRect(ctx, 0, 0, w, h, 24)
    ctx.fill()
    ctx.fillStyle = '#1a1633'
    for (let x = -h; x < w; x += 46) {
      ctx.beginPath()
      ctx.moveTo(x, h)
      ctx.lineTo(x + 22, h)
      ctx.lineTo(x + 22 + h * 0.3, h - 28)
      ctx.lineTo(x + h * 0.3, h - 28)
      ctx.fill()
    }
    fitText(ctx, 'ANTI-ESTRESSE', { x: 20, y: 6, w: w - 40, h: h - 44, max: 90, color: '#1a1633', weight: 900 })
  })
  useEffect(
    () =>
      on('button:press', () => {
        gsap.timeline().to(btn.current.position, { y: 1.08, duration: 0.08 }).to(btn.current.position, { y: 1.2, duration: 0.5, ease: 'elastic.out(1,0.4)' })
      }),
    [],
  )
  return (
    <group {...p}>
      <mesh position-y={0.5} material={std('#3b327a')}>
        <cylinderGeometry args={[0.38, 0.5, 1, 8]} />
      </mesh>
      <mesh position-y={1.03} material={std('#1a1633')}>
        <cylinderGeometry args={[0.45, 0.42, 0.08, 16]} />
      </mesh>
      <mesh ref={btn} position-y={1.2} material={std(palette.alert, { rough: 0.25, flat: false, emissive: palette.alert, ei: 0.35 })}>
        <sphereGeometry args={[0.34, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[0, 0.55, 0.47]} rotation-x={-0.12}>
        <planeGeometry args={[0.8, 0.25]} />
        <meshBasicMaterial map={plate} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* ===================================================================== */
/*  Caixa misteriosa (caixa dentro de caixa dentro de caixa...)          */
/* ===================================================================== */
