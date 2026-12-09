import { useSyncExternalStore } from 'react'
import { getState } from './store'

/* Pre-recorded voice clips in /audio:
   w_ word · s_ sentence · n_ animal noise · f_ "Find the…" · y_ praise · m_ movement · e_ Foxy (English) · vi_ Foxy (Vietnamese) */
const cache = new Map<string, HTMLAudioElement>()
const subs = new Set<() => void>()
let token = 0
let cur: HTMLAudioElement | null = null
let clip: string | null = null
const setClip = (c: string | null) => { clip = c; subs.forEach((f) => f()) }
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function one(name: string) {
  return new Promise<void>((res) => {
    try {
      let a = cache.get(name)
      if (!a) cache.set(name, (a = new Audio(`${import.meta.env.BASE_URL}audio/${name}.mp3`)))
      cur = a
      a.currentTime = 0
      a.onended = () => res()
      a.onerror = () => res()
      setClip(name)
      a.play().catch(() => res())
    } catch { res() }
  })
}

type Clip = string | false | null | undefined
/** Plays clips one after another; a newer call interrupts. Resolves true if it ran to the end. */
export async function play(...names: Clip[]) {
  const t = ++token
  cur?.pause()
  for (const n of names) {
    if (!n) continue
    if (t !== token) return false
    await one(n)
    if (t !== token) return false
    setClip(null)
    await wait(140)
  }
  return t === token
}
export function stop() { token++; cur?.pause(); setClip(null) }
/** Vietnamese guidance clip, or nothing when parents switched it off. */
export const vi = (name: string): Clip => (getState().viVoice ? `vi_${name}` : null)
export const useClip = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => clip)
export const isFoxy = (c: string | null) => !!c && /^(vi|e|f|y|m)_/.test(c)

/* Tiny synthesised sound effects (no files needed). */
let ac: AudioContext | null = null
function tone(freqs: number[], dur = 0.12, type: OscillatorType = 'sine', vol = 0.16) {
  try {
    ac ??= new AudioContext()
    const ctx = ac
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.type = type
      o.frequency.value = f
      const t = ctx.currentTime + i * dur
      g.gain.setValueAtTime(vol, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + dur * 1.6)
      o.connect(g).connect(ctx.destination)
      o.start(t)
      o.stop(t + dur * 1.7)
    })
  } catch { /* no audio */ }
}
export const sfx = {
  tap: () => tone([520], 0.05, 'triangle', 0.08),
  ok: () => tone([660, 880, 1320]),
  bad: () => tone([300, 220], 0.16, 'triangle'),
  pop: () => tone([1200, 500], 0.05, 'square', 0.07),
  flip: () => tone([700], 0.05, 'triangle', 0.08),
  win: () => tone([523, 659, 784, 1047, 1319], 0.13),
  tick: (i: number) => tone([420 + i * 50], 0.07, 'triangle', 0.07),
}
