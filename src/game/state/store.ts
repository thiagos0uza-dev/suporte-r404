import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Line, Mood } from '../../content/config'
import { audioPrefs } from '../../content/config'

export type Phase = 'boot' | 'support'

export type RobotAnim =
  | 'idle' | 'type' | 'panic' | 'wave' | 'dance' | 'bow' | 'run' | 'fall' | 'spin'
  | 'carry' | 'nervous' | 'sit' | 'hold' | 'thumbs' | 'stamp' | 'fly' | 'look'

export type Prop =
  | 'detective' | 'magnifier' | 'phone' | 'helmet' | 'chocolates' | 'firstaid' | 'stamp' | 'book'
  | 'partyhat' | 'bowler' | 'bowlerHand' | 'sweat' | 'stars' | 'sign' | 'planet'

export type Choice = { id: string; label: string }
export type DialogState = { lines: Line[]; index: number; choices?: Choice[] }

export type Settings = { sound: boolean; volume: number; reducedMotion: boolean; quality: 'auto' | 'low' | 'high'; speed: number; chaos: number; clueless: boolean }
export type Toast = { id: number; text: string; kind: 'alert' | 'success' | 'info' | 'item' }

type State = {
  phase: Phase
  runId: number
  curtain: string | null
  settings: Settings
  robotClicks: number
  tickets: number
  robot: { mood: Mood; anim: RobotAnim; props: Prop[]; sign: string; quip: string | null; quipId: number }
  dialog: DialogState | null
  toasts: Toast[]
  busy: boolean
  chaos: boolean
  alarm: boolean
  webgl: boolean
  sceneReady: string
  isTouch: boolean
  setPhase: (p: Phase) => void
  setSetting: <K extends keyof Settings>(k: K, v: Settings[K]) => void
  setRobot: (r: Partial<State['robot']>) => void
  addProp: (...p: Prop[]) => void
  removeProp: (...p: Prop[]) => void
  toast: (text: string, kind?: Toast['kind']) => void
  dismissToast: (id: number) => void
}

const prefersReduced = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

export const defaultSettings = (): Settings => ({
  sound: false,
  volume: audioPrefs.defaultVolume,
  reducedMotion: typeof window !== 'undefined' ? prefersReduced() : false,
  quality: 'auto',
  speed: 1,
  chaos: 0,
  clueless: false,
})

let toastSeq = 1

export const useGame = create<State>()(
  persist(
    (set, get) => ({
      phase: 'boot',
      runId: 0,
      curtain: null,
      settings: defaultSettings(),
      robotClicks: 0,
      tickets: 0,
      robot: { mood: 'idle', anim: 'idle', props: [], sign: '', quip: null, quipId: 0 },
      dialog: null,
      toasts: [],
      busy: false,
      chaos: false,
      alarm: false,
      webgl: true,
      sceneReady: '',
      isTouch: false,

      setPhase: (phase) =>
        set((s) => ({
          phase,
          runId: s.runId + 1,
          dialog: null,
          busy: true,
          chaos: false,
          alarm: false,
          robot: { ...s.robot, mood: 'idle', anim: 'idle', props: [], sign: '', quip: null },
        })),
      setSetting: (k, v) => set((s) => ({ settings: { ...s.settings, [k]: v } })),
      setRobot: (r) => set((s) => ({ robot: { ...s.robot, ...r } })),
      addProp: (...p) => set((s) => ({ robot: { ...s.robot, props: [...new Set([...s.robot.props, ...p])] } })),
      removeProp: (...p) => set((s) => ({ robot: { ...s.robot, props: s.robot.props.filter((x) => !p.includes(x)) } })),
      toast: (text, kind = 'info') => {
        const id = toastSeq++
        set((s) => ({ toasts: [...s.toasts.slice(-3), { id, text, kind }] }))
        setTimeout(() => get().dismissToast(id), kind === 'alert' ? 2600 : 3800)
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    }),
    {
      name: 'suporte-r404-v1',
      storage: createJSONStorage(() => {
        try {
          const t = '__t'
          localStorage.setItem(t, t)
          localStorage.removeItem(t)
          return localStorage
        } catch {
          const mem = new Map<string, string>()
          return {
            getItem: (k: string) => mem.get(k) ?? null,
            setItem: (k: string, v: string) => void mem.set(k, v),
            removeItem: (k: string) => void mem.delete(k),
          }
        }
      }),
      partialize: (s) => ({ settings: { ...s.settings, sound: false }, robotClicks: s.robotClicks, tickets: s.tickets }),
    },
  ),
)
