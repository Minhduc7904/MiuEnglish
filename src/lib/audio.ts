import { useSyncExternalStore } from 'react'
import { music } from './music'
import { getState } from './store'

/* Pre-recorded voice clips in /audio:
   w_ word · s_ sentence · n_ animal noise · f_ "Find the…" · y_ praise · m_ movement · act_ command · ss_ "Simon says…"
   x_ "…three times!" · ing_ "He is jumping." · num_ numbers · song_ chant · e_/q_ Foxy (English) · vi_ Foxy (Vietnamese) */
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
  music.duck(true)
  for (const n of names) {
    if (!n) continue
    if (t !== token) return false
    await one(n)
    if (t !== token) return false
    setClip(null)
    await wait(140)
  }
  if (t === token) music.duck(false)
  return t === token
}
export function stop() { token++; cur?.pause(); setClip(null); music.duck(false) }
/** Vietnamese guidance clip, or nothing when parents switched it off. */
export const vi = (name: string): Clip => (getState().viVoice ? `vi_${name}` : null)
export const useClip = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => clip)
export const isFoxy = (c: string | null) => !!c && /^(vi|e|f|y|m|ss|x|q|song)_/.test(c)

export { sfx } from './music'
