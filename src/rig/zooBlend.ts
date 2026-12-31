import { type Animator, type BonePose, type Pose, clamp, ease, lerp } from './core'

/* Helpers for characters that change action in the middle of a movement (the customers of the shop):
   a short cross-fade between two poses, joint by joint, and the distance a body covers while its feet push. */

/** pose between a and b (s = 0 → a, 1 → b); a joint missing in one of them is at rest there */
export function mixPose(a: Pose, b: Pose, s: number, only?: (id: string) => boolean): Pose {
  const out: Pose = {}
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const p: BonePose = a[id] ?? {}, q: BonePose = b[id] ?? {}
    if (only && !only(id)) { out[id] = p; continue }
    const m: BonePose = {
      r: lerp(p.r ?? 0, q.r ?? 0, s), x: lerp(p.x ?? 0, q.x ?? 0, s), y: lerp(p.y ?? 0, q.y ?? 0, s),
      sx: lerp(p.sx ?? 1, q.sx ?? 1, s), sy: lerp(p.sy ?? 1, q.sy ?? 1, s),
    }
    if (p.o !== undefined || q.o !== undefined) m.o = lerp(p.o ?? 1, q.o ?? 1, s)
    out[id] = m
  }
  return out
}

/** The same animator, but a new action starts from the pose the joints are in, instead of snapping.
 *  It remembers the last pose, so every character needs its own. */
export function smooth(base: Animator, dur = 0.2): Animator {
  let last: Pose | null = null, from: Pose | null = null, was = '', wasAt = -1
  return (t, at, action) => {
    if (last && (action !== was || at < wasAt - 0.001)) from = last
    was = action; wasAt = at
    let p = base(t, at, action)
    if (from && at < dur) p = mixPose(from, p, ease.inOut(clamp(at / dur)))
    else from = null
    last = p
    return p
  }
}

/** how far a body goes between two moments of an action, summing its foot speed in small steps */
export function travel(speed: (at: number) => number, a: number, b: number) {
  if (!(b > a)) return 0
  const n = Math.min(480, Math.ceil((b - a) * 240)), h = (b - a) / n
  let d = 0
  for (let i = 0; i < n; i++) d += Math.abs(speed(a + (i + 0.5) * h)) * h
  return d
}
