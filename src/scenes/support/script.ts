import { audioPrefs, people, solutions as S, support as T, type SolutionId } from '../../content/config'
import { useGame, type Prop, type RobotAnim } from '../../game/state/store'
import { ui } from '../../game/state/ui'
import { ask, emit, moveRobot, reduced, robot, run, say, until, wait } from '../../game/interactions/director'
import * as THREE from 'three'
import { cam, rigCamera } from '../../three/cameraRig'
import { DOOR_POS, type RoomId } from './rooms'
import { music, sfx } from '../../audio/sound'

const G = () => useGame.getState()
const name = () => people.herName.trim() || 'cliente'

type V3 = [number, number, number]
export const SPOT = {
  hub: [0.1, 0, 0.9] as V3,
  desk: [-1.37, 0, -0.01] as V3,
  coffee: [-2.7, 0, 1.0] as V3,
  button: [2.5, 0, -0.8] as V3,
}
export const SHOT = {
  hub: () => cam.shot([0, 2.7, 7.6], [0, 1.2, 0], 1.4),
  desk: () => cam.shot([-0.7, 3.5, 2.3], [-1.7, 1.4, -1.0], 1.1),
  coffee: () => cam.shot([-1.0, 2.2, 4.8], [-3, 1.1, 0.3], 1.1),
  button: () => cam.shot([0.6, 2.4, 5.4], [3.1, 1.1, -0.2], 1.1),
}

const shuffle = <T,>(a: T[]) => {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

/* ---------------------------------------------------------------------- */
/*  Atendimento                                                           */
/* ---------------------------------------------------------------------- */
export function enter() {
  return run(
    async () => {
      if (audioPrefs.ambientMusic) music('ambient')
      emit('lights', 'normal')
      emit('robot:place', { pos: SPOT.desk, rotY: Math.PI + 0.35 })
      robot.set('type', 'focused')
      cam.cut([0.6, 2.0, 2.8], [-1.6, 1.3, -0.6])
      for (let i = 0; i < 8; i++) {
        sfx('type', { rate: 0.8 + Math.random() * 0.5 })
        await wait(160)
      }
      sfx('blip')
      robot.set('look', 'happy')
      await wait(300)
      SHOT.hub()
      await moveRobot(SPOT.hub, 0, 0.9)
      robot.set('wave', 'happy')
      const n = G().tickets
      await say(n === 0 ? T.welcomeFirst(name()) : T.welcomeBack(name(), n + 1))
      let first = true
      for (;;) {
        await ticket(first)
        first = false
        await until('again')
        ui.set('closing', null)
        robot.clearProps()
        emit('lights', 'normal')
        SHOT.hub()
        await moveRobot(SPOT.hub, 0, 0.6)
        robot.set('wave', 'happy')
        await say(pick(['Mais um chamado? Cliente fiel! Pode falar.', 'De volta à fila. Que, de novo, só tem você.', 'Opa! Atendimento imediato. A fila tá vazia, como sempre.']), 'happy')
      }
    },
    { enter: true },
  )
}

async function ticket(first: boolean) {
  const num = G().tickets + 1
  robot.set('idle', 'focused')
  ui.set('ticket', num)
  sfx('open')
  const mood = (await until('ticket:mood')) as string
  ui.set('ticket', null)
  sfx('success')

  // diagnóstico no computador
  robot.set('run', 'focused')
  SHOT.desk()
  await moveRobot(SPOT.desk, Math.PI + 0.35, 0.8)
  robot.set('type', 'focused')
  ui.set('diag', mood)
  await until('diag:done')
  ui.set('diag', null)
  robot.set('look', 'proud')
  SHOT.hub()
  await moveRobot(SPOT.hub, 0, 0.8)

  // solução sorteada (e escalonamento se não resolveu)
  const pool = shuffle(T.solutionsFor[mood] ?? T.solutionsFor.meh)
  const used = new Set<SolutionId>()
  const next = () => {
    const ok = (p: SolutionId) => room === 'central' || p !== 'button'
    const s = pool.find((p) => !used.has(p) && ok(p)) ?? pick(pool.filter(ok).length ? pool.filter(ok) : (['joke'] as SolutionId[]))
    used.add(s)
    return s
  }
  await apply(next())
  let status = 'resolvido'
  const ladder: RoomId[] = ['supervisor', 'farm', 'archive', 'launch']
  let lastDoor: 'yes' | 'no' = 'yes'
  for (let level = 0; level < ladder.length; level++) {
    lastDoor = await chooseDoor(level, T.doors.no[level])
    if (lastDoor === 'yes') break
    await goRoom(ladder[level], 'no')
    if (level === 0) {
      robot.props('bowler')
      sfx('pop')
      await say(T.resolved.escalate.slice(2))
      await apply(next())
    } else if (level === 1) {
      await cowCall(used)
    } else if (level === 2) {
      await manual()
    } else {
      status = await spaceTrip()
      await chooseDoor(-1, null)
    }
  }
  robot.drop('bowler', 'phone', 'book')
  await goRoom('studio', 'yes')
  await polaroid(num, status)
  await goRoom('central')
  robot.set('thumbs', 'proud')

  // fechamento
  sfx('success')
  useGame.setState({ tickets: num })
  ui.set('closing', { num, mood, step: 'stamp', status })
  await wait(700)
  sfx('stamp')
  cam.shake(0.08, 0.3)
  emit('confetti', { pos: [0, 3, 1.5], n: 90 })
  await wait(900)
  ui.set('closing', { num, mood, step: 'rate', status })
  const stars = (await until('rate')) as number
  sfx(stars >= 4 ? 'firework' : 'blip')
  if (stars === 5) {
    robot.props('partyhat')
    robot.set('dance', 'happy')
    emit('confetti', { pos: [0, 3.2, 1], n: 160 })
  } else robot.set(stars <= 2 ? 'nervous' : 'idle', stars <= 2 ? 'sad' : 'happy')
  robot.quip(T.rating.reactions[stars])
  ui.set('closing', { num, mood, step: 'done', stars, status })
  if (first) await wait(400)
}

/* ---------------------------------------------------------------------- */
/*  Soluções                                                              */
/* ---------------------------------------------------------------------- */
async function apply(id: SolutionId) {
  switch (id) {
    case 'compliment':
      return compliment()
    case 'joke':
      return joke()
    case 'milkmoo':
      return milkmoo()
    case 'dance':
      return dance()
    case 'nap':
      return nap()
    case 'button':
      return button()
  }
}

async function compliment() {
  await say(S.compliment.intro)
  robot.set('hold', 'focused')
  ui.set('compliment', true)
  await until('compliment:done')
  ui.set('compliment', false)
  robot.set('idle', 'proud')
  emit('sparks', { pos: [0.1, 2.2, 1], n: 40, spread: 0.6 })
  await say(S.compliment.after)
}

let lastJokes: number[] = []
async function joke() {
  await say(S.joke.intro)
  let i = Math.floor(Math.random() * S.joke.list.length)
  for (let k = 0; k < S.joke.list.length && lastJokes.includes(i); k++) i = (i + 1) % S.joke.list.length
  lastJokes = [...lastJokes.slice(-2), i]
  const [q, a] = S.joke.list[i]
  robot.set('idle', 'focused')
  await say(q, 'focused')
  robot.set('nervous', 'nervous')
  await wait(500)
  robot.set('bow', 'happy')
  sfx('pop')
  const r = await ask(a, [
    { id: 'laugh', label: S.joke.laugh },
    { id: 'cringe', label: S.joke.cringe },
  ], 'happy')
  if (r === 'laugh') {
    robot.set('dance', 'happy')
    emit('confetti', { pos: [0, 3, 1], n: 80 })
    sfx('firework')
    await say(S.joke.afterLaugh)
  } else {
    robot.set('fall', 'sad')
    sfx('thud')
    await wait(700)
    robot.set('idle', 'confused')
    await say(S.joke.afterCringe)
  }
}

async function milkmoo(skipIntro = false) {
  if (!skipIntro) await say(S.milkmoo.intro)
  const walk = room === 'central'
  if (walk) {
    robot.set('run', 'focused')
    SHOT.coffee()
    await moveRobot(SPOT.coffee, -0.5, 0.8)
  }
  robot.set('type', 'focused')
  for (let i = 0; i < 3; i++) {
    sfx('pop', { rate: 0.8 + i * 0.2 })
    await wait(300)
  }
  emit('sparks', { pos: walk ? [-3.5, 1.2, 0.6] : [0.1, 2.2, 1.2], n: 50, spread: 0.5 })
  sfx('sparkle')
  robot.set('hold', 'proud')
  await wait(500)
  ui.set('milkmoo', true)
  await until('milkmoo:close')
  ui.set('milkmoo', false)
  SHOT.hub()
  await moveRobot(SPOT.hub, 0, 0.8)
  robot.set('idle', 'happy')
  await say(S.milkmoo.after)
}

async function dance() {
  await say(S.dance.intro)
  robot.props('partyhat')
  emit('lights', 'love')
  robot.set('dance', 'happy')
  cam.shot([0, 2.2, 5.4], [0.1, 1.3, 0.9], 1)
  for (let i = 0; i < 4; i++) {
    sfx('firework')
    emit('confetti', { pos: [(i % 2 ? 1 : -1) * 1.2, 3.2, 1], n: 60 })
    await wait(reduced() ? 400 : 850)
  }
  robot.set('spin', 'happy')
  await wait(900)
  robot.set('fall', 'dizzy')
  sfx('crash')
  cam.shake(0.12, 0.5)
  await wait(1000)
  robot.set('idle', 'dizzy')
  await say(S.dance.after)
  robot.drop('partyhat')
  emit('lights', 'normal')
  SHOT.hub()
}

async function nap() {
  await say(S.nap.intro)
  emit('lights', 'off')
  sfx('powerdown')
  robot.set('sit', 'idle')
  for (let s = 5; s > 0; s--) {
    ui.set('nap', s)
    await wait(1000)
  }
  ui.set('nap', 0)
  emit('lights', 'normal')
  sfx('powerup')
  robot.set('wave', 'happy')
  await wait(500)
  await say(S.nap.after)
}

/* Botão anti-estresse: a cena chama tapButton() a cada toque. */
const BTN_TAPS = 8
export function tapButton() {
  const left = ui.get<number>('btn')
  if (left === undefined || left === null || left <= 0) return
  const k = left - 1
  ui.set('btn', k)
  emit('button:press')
  sfx(k === 0 ? 'firework' : 'click', { rate: 0.9 + (BTN_TAPS - k) * 0.06 })
  emit('sparks', { pos: [3.6, 1.4, 0.2], n: 18, spread: 0.4 })
  cam.shake(0.04 + (BTN_TAPS - k) * 0.01, 0.25)
  robot.quip(S.button.quips[Math.min(S.button.quips.length - 1, BTN_TAPS - 1 - k)])
  robot.set(k % 2 ? 'panic' : 'thumbs', 'happy')
  if (k === 0) emit('btn:done')
}

async function button() {
  await say(S.button.intro)
  robot.set('run', 'focused')
  SHOT.button()
  await moveRobot(SPOT.button, -0.2, 0.8)
  robot.set('idle', 'nervous')
  ui.set('btn', BTN_TAPS)
  await until('btn:done')
  await wait(400)
  ui.set('btn', null)
  emit('confetti', { pos: [3, 3, 0.5], n: 100 })
  robot.set('idle', 'happy')
  SHOT.hub()
  await moveRobot(SPOT.hub, 0, 0.8)
  await say(S.button.after)
}

/* ---------------------------------------------------------------------- */
/*  Escalada do "não resolveu"                                            */
/* ---------------------------------------------------------------------- */
async function cowCall(used: Set<SolutionId>) {
  robot.drop('bowler')
  await moveRobot([0.7, 0, 1.1], -1.4, 0.7)
  cam.shot([-0.4, 2.3, 5.8], [-0.9, 1.2, 0.6], 1.1)
  robot.set('nervous', 'nervous')
  await say(T.cow.lines)
  const moo = async (text: string) => {
    emit('cow:moo', text)
    for (let i = 0; i < 3; i++) {
      sfx('squeak', { rate: 0.32 + i * 0.04 })
      await wait(260)
    }
    cam.shake(0.05, 0.4)
    await wait(1600)
  }
  await moo(T.cow.moo)
  robot.set('look', 'focused')
  await say(T.cow.translate)
  await moo(T.cow.moo2)
  if (used.has('milkmoo')) {
    robot.set('idle', 'sad')
    await say(T.cow.alreadyHad)
    return
  }
  used.add('milkmoo')
  robot.set('thumbs', 'proud')
  await say(T.cow.verdict)
  await milkmoo(true)
}

async function manual() {
  await moveRobot([1.9, 0, 1.1], 2.3, 0.7)
  robot.props('book')
  robot.set('hold', 'nervous')
  cam.shot([0.2, 2.2, 4.6], [2.2, 1.3, 0.6], 1)
  await say(T.manual.lines)
  robot.set('hold', 'focused')
  ui.set('manual', true)
  await until('manual:close')
  ui.set('manual', false)
  await say(T.manual.after)
  robot.drop('book')
  robot.set('panic', 'focused')
  for (let i = 0; i < 4; i++) {
    sfx('whoosh', { rate: 1.4 + i * 0.1 })
    emit('sparks', { pos: [2.4, 1.6, 0.8], n: 20, spread: 0.5 })
    await wait(320)
  }
  robot.set('idle', 'confused')
  await say(T.manual.blow)
  SHOT.hub()
  await moveRobot(SPOT.hub, 0, 0.6)
}

async function spaceTrip(): Promise<string> {
  robot.set('idle', 'focused')
  await say(T.space.lines)
  cam.shot([0, 1.6, 6.5], [0.1, 1.6, 0.9], 0.8)
  for (const c of T.space.countdown) {
    robot.quip(c)
    sfx(c.includes('!') ? 'powerup' : 'blip')
    robot.set(c.includes('!') ? 'fly' : 'nervous', c.includes('!') ? 'proud' : 'nervous')
    await wait(800)
  }
  cam.shake(0.25, 1.2)
  emit('sparks', { pos: [0.1, 0.5, 0.9], n: 80, spread: 0.8 })
  sfx('whoosh')
  cam.shot([0, 6, 7], [0.1, 9, 0.9], 1.6)
  await moveRobot([0.1, 16, 0.9], 0, 1.6)
  sfx('crash')
  ui.set('spaceWait', true)
  emit('lights', 'soft')
  cam.shot([0, 2.7, 7.6], [0, 3.5, 0], 1.2)
  await wait(2600)
  ui.set('spaceWait', false)
  emit('lights', 'normal')
  emit('robot:place', { pos: [0.1, 16, 0.9], rotY: 0 })
  robot.set('fly', 'happy')
  await moveRobot(SPOT.hub, 0, 1.4)
  sfx('thud')
  cam.shake(0.15, 0.4)
  emit('sparks', { pos: [0.1, 2, 0.9], n: 120, spread: 1 })
  emit('confetti', { pos: [0, 3.5, 1], n: 120 })
  robot.set('thumbs', 'happy')
  SHOT.hub()
  await say(T.space.back)
  ui.set('newDay', true)
  sfx('sparkle')
  await until('newDay:ok')
  ui.set('newDay', false)
  sfx('firework')
  emit('confetti', { pos: [0, 3.2, 1], n: 120 })
  const r = await ask(T.space.lastAsk, [
    { id: 'yes', label: T.space.lastYes },
    { id: 'no', label: T.space.lastNo },
  ], 'panic')
  if (r === 'yes') return 'resolvido (finalmente)'
  robot.set('idle', 'sad')
  await say(T.space.giveUp)
  return 'resolvido (+ ou -)'
}

/* ---------------------------------------------------------------------- */
/*  Polaroid                                                              */
/* ---------------------------------------------------------------------- */
async function polaroid(num: number, status: string) {
  const P = T.polaroid
  robot.set('wave', 'happy')
  await say(P.intro)
  const sticker = await ask(P.ask, P.stickers, 'happy')
  const pose = pick<[RobotAnim, Prop | null]>([
    ['thumbs', 'partyhat'],
    ['wave', 'bowler'],
    ['thumbs', 'detective'],
    ['dance', null],
    ['hold', 'partyhat'],
  ])
  emit('lights', 'love')
  await cam.shot([0, 1.95, 3.6], [0.1, 1.55, 0.9], 1)
  for (const c of P.countdown) {
    robot.quip(c)
    sfx('blip')
    await wait(750)
  }
  if (pose[1]) robot.props(pose[1])
  robot.set(pose[0], 'happy')
  await wait(350)
  const photo = await snapshot()
  ui.set('camflash', Date.now())
  sfx('stamp')
  emit('lights', 'normal')
  const date = new Date().toLocaleDateString('pt-BR')
  ui.set('polaroid', { photo, sticker, caption: P.caption(String(num).padStart(4, '0'), date), caption2: P.caption2, status, num })
  await until('polaroid:close')
  ui.set('polaroid', null)
  if (pose[1]) robot.drop(pose[1])
  SHOT.hub()
}

/** Tira um "print" do canvas 3D (precisa de preserveDrawingBuffer). */
async function snapshot(): Promise<string | null> {
  await new Promise((r) => requestAnimationFrame(() => r(null)))
  const c = document.querySelector('.stage canvas') as HTMLCanvasElement | null
  if (!c || !c.width) return null
  // centraliza o recorte no robô (funciona em tela deitada e em pé)
  let cx = c.width / 2
  let cy = c.height / 2
  if (rigCamera) {
    const v = new THREE.Vector3(SPOT.hub[0], 1.45, SPOT.hub[2]).project(rigCamera)
    cx = ((v.x + 1) / 2) * c.width
    cy = ((1 - v.y) / 2) * c.height
  }
  const side = Math.min(c.width, c.height) * 0.92
  const sx = Math.min(Math.max(0, cx - side / 2), c.width - side)
  const sy = Math.min(Math.max(0, cy - side / 2), c.height - side)
  const out = document.createElement('canvas')
  out.width = out.height = 540
  const ctx = out.getContext('2d')!
  try {
    ctx.drawImage(c, sx, sy, side, side, 0, 0, 540, 540)
    return out.toDataURL('image/jpeg', 0.9)
  } catch {
    return null
  }
}

/* ---------------------------------------------------------------------- */
/*  Salas e portas                                                        */
/* ---------------------------------------------------------------------- */
let room: RoomId = 'central'

/** Mostra as portas. level = -1: só a saída verde (depois do espaço). */
async function chooseDoor(level: number, noLabel: string | null): Promise<'yes' | 'no'> {
  const yes = level < 0 ? T.doors.exitAfterSpace : T.doors.yes
  robot.set('run', 'focused')
  await moveRobot([0.85, 0, -2.6], 0, 0.6)
  robot.set('idle', level >= 2 ? 'panic' : 'nervous')
  ui.set('doors', { yes, no: noLabel ?? undefined, active: false })
  emit('door:reset')
  sfx('open')
  await cam.shot([0.3, 2.5, 5.4], [0.8, 1.4, -3.2], 1)
  if (level >= 0) await say(level === 0 ? T.doors.ask : T.doors.askAgain[Math.min(level - 1, T.doors.askAgain.length - 1)], level >= 2 ? 'panic' : 'nervous')
  ui.set('doors', { yes, no: noLabel ?? undefined, active: true })
  const k = (await until('door')) as 'yes' | 'no'
  ui.set('doors', { yes, no: noLabel ?? undefined, active: false })
  sfx('click')
  return k
}

/** Atravessa uma porta (ou só troca de sala, se via não vier). */
async function goRoom(to: RoomId, via?: 'yes' | 'no') {
  if (via) {
    const d = DOOR_POS[via]
    robot.set('run', via === 'yes' ? 'happy' : 'nervous')
    await moveRobot([d[0], 0, d[2] + 1.1], Math.PI, 0.8)
    emit('door:open', via)
    sfx('open')
    cam.shot([d[0] * 0.8, 1.7, d[2] + 3.2], [d[0], 1.3, d[2] - 2], 0.9)
    await wait(350)
    await moveRobot([d[0], 0, d[2] - 0.6], Math.PI, 0.6)
  }
  ui.set('roomFx', { ...(T.rooms[to] ?? T.rooms.central), kind: via ?? 'none' })
  sfx('whoosh')
  await wait(reduced() ? 300 : 650)
  ui.set('doors', null)
  emit('door:reset')
  emit('room', to)
  room = to
  emit('lights', 'normal')
  emit('robot:place', { pos: SPOT.hub, rotY: 0 })
  robot.set('wave', 'happy')
  cam.cut([0, 2.7, 7.6], [0, 1.2, 0])
  await wait(reduced() ? 500 : 1300)
  ui.set('roomFx', null)
  await wait(300)
  robot.set('idle', 'happy')
}
