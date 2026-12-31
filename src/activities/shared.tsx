import { useEffect, useRef } from 'react'
import type { Activity, Item, Level } from '../content/types'
import { actions } from '../lib/store'

export const shuffle = <T,>(a: T[]) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
export const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
export const E = ({ children }: { children: React.ReactNode }) => <em>{children}</em>
export const PRAISE = ['e_great', 'e_super', 'e_wow']

export type StepProps = {
  /** the words this step practises */
  items: Item[]
  /** words the child already met: source of wrong options */
  pool: Item[]
  act: Activity
  level: Level
  onDone: () => void
  miss: () => void
}

/** Pairs that look alike on screen and must never be offered together. */
const ALIKE = [['act_up', 'act_down'], ['act_sit', 'act_stand'], ['act_sleep', 'act_wake'], ['act_run', 'act_walk', 'act_march'], ['act_dance', 'act_wiggle'], ['act_jump', 'act_hop'], ['vb_run', 'vb_walk'], ['vb_bike', 'vb_unicycle'], ['vb_bath', 'vb_wash'], ['vb_jump', 'vb_jumprope'], ['vb_milk', 'vb_medicine'], ['vb_baseball', 'vb_golf'], ['vb_draw', 'vb_photo'], ['vb_kite', 'vb_fly']]
export const alike = (a: string, b: string) => ALIKE.some((g) => g.includes(a) && g.includes(b))
/** the target plus n wrong options from the same topic */
export function options(target: Item, pool: Item[], n = 2, ok: (i: Item) => boolean = () => true) {
  const out: Item[] = []
  for (const c of shuffle(pool)) {
    if (out.length === n) break
    if (c.id === target.id || c.topic !== target.topic || !ok(c) || alike(c.id, target.id) || out.some((o) => alike(o.id, c.id))) continue
    out.push(c)
  }
  return shuffle([target, ...out])
}
/** marks whether the component is still mounted (async audio may finish later) */
export function useAlive() {
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  return alive
}
/** a right answer: spaced repetition, sticker, stars */
export function reward(item: Item, firstTry: boolean) {
  actions.grade(item.id, firstTry)
  actions.addSticker(item.id)
  actions.addStars(firstTry ? 2 : 1)
}
/** dev builds mark the right answer so the end-to-end script can play every game */
export const mark = (ok: boolean) => (import.meta.env.DEV && ok ? { 'data-correct': '' } : {})
/** like mark(), and the other choices carry data-wrong so the script can make one deliberate mistake */
export const tag = (ok: boolean) => (import.meta.env.DEV ? (ok ? { 'data-correct': '' } : { 'data-wrong': '' }) : {})
/** stands in for a game that is not written yet */
export const Stub = ({ name, items, onDone }: StepProps & { name: string }) => (
  <div className="find"><button type="button" className="prompt" data-correct="" onClick={onDone}><span><b>{name}</b> · {items.length} words · tap to finish</span></button></div>
)
/** Each video island dresses the old games (find, balloons) in its own look, so they do not feel the same every time. */
const SKINS = ['fruit', 'lunch', 'here']
export const skinOf = (level: Level) => { const id = level.id.replace(/-\d+$/, ''); return level.skin?.find ?? (SKINS.includes(id) ? id : '') }
/** what floats in the balloon game */
export const popOf = (level: Level) => level.skin?.pop ?? ({ fruit: 'bubble', lunch: 'hotair', here: 'gift' } as Record<string, string>)[level.id.replace(/-\d+$/, '')] ?? 'balloon'

export const RoundDots = ({ n, at, won, onStage }: { n: number; at: number; won?: boolean; onStage?: boolean }) => (
  <div className={`round-dots ${onStage ? 'on-stage' : ''}`} aria-label={`Round ${at + 1} of ${n}`}>
    {Array.from({ length: n }, (_, k) => <i key={k} className={k < at || (k === at && won) ? 'ok' : k === at ? 'now' : ''} />)}
  </div>
)
