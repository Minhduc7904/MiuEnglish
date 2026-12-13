import { useSyncExternalStore } from 'react'
import { music } from './music'
import { getState } from './store'

/* Pre-recorded voice clips in /audio:
   w_ word · s_ sentence · n_ animal noise · f_ "Find the…" · y_ praise · m_ movement · act_ command · ss_ "Simon says…"
   show_/fingers_/pop_/hm_ numbers games · part_/where_/touch_ body · robot_ build · x_ "…three times!" · ing_ "He is jumping." · num_ numbers · song_ chant · e_/q_ Foxy (English) · vi_ Foxy (Vietnamese) */
import INDEX from './audioIndex.json'

/* The clips are stored in a few pack files (see tools/pack_audio.mjs); each clip is cut out of its pack on first use. */
const IX = INDEX as unknown as { packs: string[]; clips: Record<string, [pack: number, at: number, len: number]> }
const packs = new Map<number, Promise<ArrayBuffer>>()
const loadPack = (k: number) => {
  let p = packs.get(k)
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}audio/${IX.packs[k]}`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer() })
    p.catch(() => packs.delete(k)) // offline hiccup: try again next time
    packs.set(k, p)
  }
  return p
}
const urls = new Map<string, string>()
async function urlOf(name: string) {
  const had = urls.get(name)
  if (had) return had
  const c = IX.clips[name]
  if (!c) return null
  try {
    const buf = await loadPack(c[0])
    const url = URL.createObjectURL(new Blob([buf.slice(c[1], c[1] + c[2])], { type: 'audio/mpeg' }))
    urls.set(name, url)
    return url
  } catch { return null }
}
/** cut these clips out of their packs now, so the first one is not late */
export const preload = (names: string[]) => { names.forEach((n) => { void urlOf(n) }) }
/** fetch every pack in the background, the shared one first, so no game waits for its voices */
export function warmAudio() {
  const order = [IX.packs.length - 1, ...IX.packs.map((_, i) => i).slice(0, -1)]
  order.reduce((p, k) => p.then(() => loadPack(k)).then(() => undefined, () => undefined), Promise.resolve())
}

const cache = new Map<string, HTMLAudioElement>()
const subs = new Set<() => void>()
let token = 0
let cur: HTMLAudioElement | null = null
/** settles the clip being played: a clip that gets cut short must still let its caller go on */
let done: (() => void) | null = null
const cut = () => { cur?.pause(); done?.(); done = null }
let clip: string | null = null
const setClip = (c: string | null) => {
  clip = c; subs.forEach((f) => f())
  // dev: the end-to-end checks read when each clip really started
  if (import.meta.env.DEV && c) { const w = window as unknown as { __clips?: [number, string][] }; (w.__clips ??= []).push([Math.round(performance.now()), c]) }
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function one(name: string, url: string) {
  return new Promise<void>((res) => {
    try {
      let a = cache.get(name)
      if (!a) cache.set(name, (a = new Audio(url)))
      cur = a
      a.currentTime = 0
      done = res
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
  cut()
  music.duck(true)
  for (const n of names) {
    if (!n) continue
    if (t !== token) return false
    const url = await urlOf(n)
    if (t !== token) return false
    if (!url) continue
    await one(n, url)
    if (t !== token) return false
    setClip(null)
    await wait(140)
  }
  if (t === token) music.duck(false)
  return t === token
}
export function stop() { token++; cut(); setClip(null); music.duck(false) }
/** Vietnamese guidance clip, or nothing when parents switched it off. */
export const vi = (name: string): Clip => (getState().viVoice ? `vi_${name}` : null)
export const useClip = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => clip)
export const isFoxy = (c: string | null) => !!c && /^(vi|e|f|y|m|ss|x|q|song|show|fingers|pop|hm|where|touch|robot|paint|wc|mix|catch|feed|home|put|puton|isit|go)_/.test(c)

export { sfx } from './music'
