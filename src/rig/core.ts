/* Rig core: shared ticker + math helpers used by every character animator. */

export type BonePose = { r?: number; x?: number; y?: number; sx?: number; sy?: number; o?: number }
export type Pose = Record<string, BonePose>
/** t = global seconds, at = seconds since the current action started */
export type Animator = (t: number, at: number, action: string) => Pose

type Sub = (t: number) => void
const subs = new Set<Sub>()
let raf = 0
const loop = (ms: number) => {
  const t = ms / 1000
  subs.forEach((f) => f(t))
  raf = subs.size ? requestAnimationFrame(loop) : 0
}
export function subscribe(f: Sub) {
  subs.add(f)
  if (!raf) raf = requestAnimationFrame(loop)
  return () => {
    subs.delete(f)
  }
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, s: number) => a + (b - a) * s
export const TAU = Math.PI * 2
export const wave = (t: number, f: number, ph = 0) => Math.sin(TAU * (f * t + ph))
/** progress of `at` inside [a,b] clamped to 0..1 */
export const seg = (at: number, a: number, b: number) => clamp((at - a) / (b - a))
export const ease = {
  inOut: (s: number) => (s < 0.5 ? 2 * s * s : 1 - (-2 * s + 2) ** 2 / 2),
  out: (s: number) => 1 - (1 - s) ** 3,
  in: (s: number) => s * s * s,
  outBack: (s: number) => 1 + 2.4 * (s - 1) ** 3 + 1.4 * (s - 1) ** 2,
}
/** 0..1 bell that peaks at the middle of [a,b] */
export const bell = (at: number, a: number, b: number) => Math.sin(Math.PI * seg(at, a, b))
/** eye scaleY: blinks every few seconds, per-character seed so they don't sync */
export const blink = (t: number, seed = 0) => {
  const p = (t + seed * 1.37) % 3.9
  return p < 0.07 ? 1 - p / 0.07 * 0.9 : p < 0.14 ? 0.1 + (p - 0.07) / 0.07 * 0.9 : 1
}
/** jump arc 0..1..0 over [a,b] (parabola) */
export const arc = (at: number, a: number, b: number) => {
  const s = seg(at, a, b)
  return 4 * s * (1 - s)
}

/** Leg cycle for locomotion. phase 0..1, duty = fraction of the cycle the foot is planted.
 *  Returns upper swing angle (deg, negative = forward) and lift 0..1 for knee bend. */
export function legCycle(phase: number, A: number, duty: number) {
  const p = ((phase % 1) + 1) % 1
  if (p < duty) {
    const s = p / duty
    return { r: lerp(-A, A, s), lift: 0 }
  }
  const s = (p - duty) / (1 - duty)
  return { r: lerp(A, -A, ease.inOut(s)), lift: Math.sin(Math.PI * s) }
}

/** Ground speed (units/s) that keeps planted feet from sliding. */
export const strideSpeed = (legLen: number, A: number, duty: number, freq: number) =>
  (2 * legLen * Math.sin((A * Math.PI) / 180) * freq) / duty

export const reducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
