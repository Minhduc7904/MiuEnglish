import { useSyncExternalStore } from 'react'
import type { LessonId, WordId } from '../data/lessons'

/* Progress lives in localStorage on this device. Spaced repetition: Leitner boxes 0..4. */
export type State = {
  stars: number
  stickers: WordId[]
  srs: Partial<Record<WordId, { box: number; due: number }>>
  done: Partial<Record<LessonId | 'review', number>>
  viVoice: boolean
  unlockAll: boolean
}
const KEY = 'foxy.app.v1'
const DAY = 864e5
export const GAPS = [0, 1, 3, 7, 14]
const fresh = (): State => ({ stars: 0, stickers: [], srs: {}, done: {}, viVoice: true, unlockAll: false })

let state: State = fresh()
try {
  state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
} catch { /* private mode: play without saving */ }

const subs = new Set<() => void>()
function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  subs.forEach((f) => f())
}
export const getState = () => state
export const useStore = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), getState)

export const actions = {
  addStars: (n: number) => set({ stars: state.stars + n }),
  /** returns true when the sticker is new */
  addSticker(id: WordId) {
    if (state.stickers.includes(id)) return false
    set({ stickers: [...state.stickers, id] })
    return true
  },
  grade(id: WordId, ok: boolean) {
    const box = ok ? Math.min((state.srs[id]?.box ?? 0) + 1, 4) : 0
    set({ srs: { ...state.srs, [id]: { box, due: Date.now() + GAPS[box] * DAY } } })
  },
  finish(id: LessonId | 'review', stars: number) {
    set({ done: { ...state.done, [id]: Math.max(state.done[id] ?? 0, stars) } })
  },
  setVi: (viVoice: boolean) => set({ viVoice }),
  setUnlock: (unlockAll: boolean) => set({ unlockAll }),
  reset: () => set(fresh()),
}
export const dueWords = (s: State) => (Object.keys(s.srs) as WordId[]).filter((w) => s.srs[w]!.due <= Date.now())
