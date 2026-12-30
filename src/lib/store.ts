import { useSyncExternalStore } from 'react'
import { ISLANDS, OLD_FIRST, hasItem, level } from '../content/islands'
import type { Island } from '../content/types'

/* Progress lives in localStorage on this device. Spaced repetition: Leitner boxes 0..4. */
export type Done = { at: number; perfect: boolean }
export type State = {
  stars: number
  stickers: string[]
  srs: Record<string, { box: number; due: number }>
  /** finished levels, keyed by level id ("move-1") */
  done: Record<string, Done>
  viVoice: boolean
  unlockAll: boolean
  musicOn: boolean
  musicVol: number
  kid: 'boy' | 'girl'
  /** coins earned in the shop game: they bring new things for the stall */
  coins: number
}
const KEY = 'foxy.app.v1'
const DAY = 864e5
export const GAPS = [0, 1, 3, 7, 14]
const fresh = (): State => ({ stars: 0, stickers: [], srs: {}, done: {}, viVoice: true, unlockAll: false, musicOn: true, musicVol: 0.5, kid: 'girl', coins: 0 })

/** Saves from the first version used lesson ids and a 1-3 score: map them to levels. */
const OLD: Record<string, string> = { pets: 'animals-1', wild: 'animals-2', review: 'review-1' }
function migrate(raw: Record<string, unknown>): Partial<State> {
  const done: Record<string, Done> = {}
  for (const [k, v] of Object.entries((raw.done ?? {}) as Record<string, unknown>)) {
    if (typeof v === 'number') { if (OLD[k]) done[OLD[k]] = { at: 0, perfect: v >= 3 } }
    else if (v && typeof v === 'object') done[k] = v as Done
  }
  return { ...(raw as Partial<State>), done }
}

let state: State = fresh()
try {
  state = { ...state, ...migrate(JSON.parse(localStorage.getItem(KEY) || '{}')) }
} catch { /* private mode: play without saving */ }

const subs = new Set<() => void>()
function set(patch: Partial<State>) {
  state = { ...state, ...patch }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
  subs.forEach((f) => f())
}
export const getState = () => state
export const subscribeStore = (f: () => void) => (subs.add(f), () => { subs.delete(f) })
export const useStore = () => useSyncExternalStore(subscribeStore, getState)

export const actions = {
  addStars: (n: number) => set({ stars: state.stars + n }),
  /** returns true when the sticker is new */
  addSticker(id: string) {
    if (state.stickers.includes(id)) return false
    set({ stickers: [...state.stickers, id] })
    return true
  },
  grade(id: string, ok: boolean) {
    const box = ok ? Math.min((state.srs[id]?.box ?? 0) + 1, 4) : 0
    set({ srs: { ...state.srs, [id]: { box, due: Date.now() + GAPS[box] * DAY } } })
  },
  /** a level's star is earned by finishing it; "perfect" is remembered once achieved */
  finish(id: string, perfect: boolean) {
    set({ done: { ...state.done, [id]: { at: Date.now(), perfect: perfect || !!state.done[id]?.perfect } } })
  },
  setUnlock: (unlockAll: boolean) => set({ unlockAll }),
  setMusic: (musicOn: boolean) => set({ musicOn }),
  setMusicVol: (musicVol: number) => set({ musicVol }),
  setKid: (kid: 'boy' | 'girl') => set({ kid }),
  addCoins: (n: number) => set({ coins: (state.coins || 0) + n }),
  reset: () => set(fresh()),
}

export const dueWords = (s: State) => Object.keys(s.srs).filter((w) => hasItem(w) && s.srs[w].due <= Date.now())
/** how many of the island's three levels are finished */
export const islandStars = (s: State, i: Island) => i.levels.filter((l) => s.done[l.id]).length

/** ★ of an island opens after ★ of the previous playable island; ★★ after ★; ★★★ after ★★.
    Two chains start open: the video islands at the front of the map, and the older islands from Move Your Body on. */
export function levelOpen(s: State, id: string) {
  const l = level(id)
  if (l.soon) return false
  if (s.unlockAll || s.done[id]) return true
  const live = ISLANDS.filter((i) => !i.soon)
  const k = live.findIndex((i) => i.levels.includes(l))
  if (live[k].id === 'review') return Object.keys(s.done).length > 0
  if (l.stars > 1) return !!s.done[live[k].levels[l.stars - 2].id]
  return k === 0 || live[k].id === OLD_FIRST || !!s.done[live[k - 1].levels[0].id]
}
/** the next level worth playing on this island, if any is open */
export function nextLevel(s: State, i: Island) {
  return i.levels.find((l) => !l.soon && !s.done[l.id] && levelOpen(s, l.id))
}
