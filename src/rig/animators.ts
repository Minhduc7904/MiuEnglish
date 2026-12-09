import { type Animator, type Pose, arc, bell, blink, clamp, ease, legCycle, seg, strideSpeed, wave } from './core'

/* Every motion below is produced by rotating real joints (hips, knees, wings, tails, jaws),
   never by sliding or bouncing a flat picture. */

const talkMouth = (at: number) => ({ sx: 1, sy: 0.3 + 0.7 * Math.abs(wave(at, 3.6)) })
const crouchAngle = (d: number, len: number) => (Math.acos(clamp(1 - d / len, 0, 1)) * 180) / Math.PI
const earTwitch = (t: number, seed: number) => {
  const p = (t + seed * 2.3) % 4.7
  return p < 0.35 ? -Math.sin((Math.PI * p) / 0.35) * 14 : 0
}
const fxOff = (): Pose => ({ fx1: { o: 0 }, fx2: { o: 0 }, fx3: { o: 0 }, dustL: { o: 0 }, dustR: { o: 0 } })

function rings(p: Pose, at: number, from: number, to: number) {
  if (at < from || at > to + 0.4) return
  const fade = at < to ? 1 : clamp(1 - (at - to) / 0.4)
  for (let i = 0; i < 3; i++) {
    const s = (at - from) / 0.7 - i / 3
    if (s < 0) continue
    const q = s % 1
    p[`fx${i + 1}`] = { x: q * 48, sx: 0.6 + q, sy: 0.6 + q, o: (1 - q) * fade }
  }
}
function dust(p: Pose, id: string, s: number) {
  if (s > 0 && s < 1) p[id] = { o: 1 - s, sx: 0.5 + s * 1.3, sy: 0.5 + s * 1.1, y: -s * 10 }
}
/** crouch amount 0..1 and airborne arc 0..1 for a hop of normalised phase c */
const hopCurve = (c: number) => ({
  cr: c < 0.28 ? ease.out(c / 0.28) : c < 0.36 ? 1 - seg(c, 0.28, 0.36) : c > 0.8 ? bell(c, 0.8, 1) * 0.7 : 0,
  air: arc(c, 0.33, 0.8),
})

/* ───────────── four-legged animals ───────────── */
export type QOpt = {
  seed: number
  len: number
  walk: [f: number, A: number, duty: number]
  run: [f: number, A: number, duty: number]
  gait: 'trot' | 'gallop'
  wag: number
}
type Offs = Record<'fl' | 'fr' | 'bl' | 'br', number>
const WALK: Offs = { bl: 0, fl: 0.25, br: 0.5, fr: 0.75 }
const TROT: Offs = { fl: 0, br: 0, fr: 0.5, bl: 0.5 }
const GALLOP: Offs = { bl: 0, br: 0.1, fl: 0.48, fr: 0.58 }
const LEGS = ['fl', 'fr', 'bl', 'br'] as const

export const quadAnim = (o: QOpt): Animator => (t, at, action) => {
  const br = wave(t, 0.3, o.seed * 0.21)
  const p: Pose = {
    ...fxOff(),
    root: {}, shadow: {},
    body: { sy: 1 + br * 0.012, sx: 1 - br * 0.006 },
    head: { r: wave(t, 0.21, o.seed * 0.4) * 2.5, y: br * 0.8 },
    eyes: { sy: blink(t, o.seed) },
    mouth: { sx: 0, sy: 0 },
    mane: {},
    tail: { r: wave(t, 0.55, o.seed) * 9 * o.wag },
    tail2: { r: wave(t, 0.55, o.seed - 0.2) * 14 * o.wag },
    earL: { r: earTwitch(t, o.seed) },
    earR: { r: -earTwitch(t, o.seed + 1.1) },
    trunk1: { r: wave(t, 0.28) * 5 }, trunk2: { r: wave(t, 0.28, -0.15) * 8 }, trunk3: { r: wave(t, 0.28, -0.3) * 10 },
  }
  for (const id of LEGS) { p[`leg_${id}`] = {}; p[`leg_${id}_low`] = {} }
  const legs = (offs: Offs, f: number, A: number, duty: number, bend: number) => {
    for (const id of LEGS) {
      const c = legCycle(at * f + offs[id], A, duty)
      p[`leg_${id}`] = { r: c.r }
      p[`leg_${id}_low`] = { r: c.lift * bend }
    }
  }
  switch (action) {
    case 'talk':
      p.mouth = talkMouth(at)
      p.head = { r: wave(at, 1.8) * 4, y: -Math.abs(wave(at, 1.8)) * 2 }
      p.tail.r! *= 2
      break
    case 'walk': {
      const [f, A, d] = o.walk
      legs(WALK, f, A, d, 50)
      p.root = { y: 1 - Math.abs(wave(at, f * 2)) * 1.5 }
      p.head.r = wave(at, f * 2, 0.1) * 2.5
      p.body.r = wave(at, f * 2) * 0.8
      p.trunk1 = { r: wave(at, f) * 9 }; p.trunk2 = { r: wave(at, f, -0.15) * 12 }; p.trunk3 = { r: wave(at, f, -0.3) * 14 }
      break
    }
    case 'run': {
      const [f, A, d] = o.run
      if (o.gait === 'gallop') {
        legs(GALLOP, f, A, d, 72)
        p.root = { y: -7 - 7 * wave(at, f, 0.62) }
        p.body.r = wave(at, f, 0.4) * 6
        p.head = { r: -wave(at, f, 0.4) * 4 - 3, y: -2 }
        p.tail = { r: 26 + wave(at, f) * 9 }
        p.tail2 = { r: 10 + wave(at, f, -0.2) * 12 }
        p.earL = { r: -16 + wave(at, f) * 9 }
        p.earR = { r: 16 - wave(at, f) * 9 }
        p.mouth = { sx: 1, sy: 0.7 }
      } else {
        legs(TROT, f, A, d, 62)
        const b = Math.abs(wave(at, f))
        p.root = { y: -6 * b }
        p.body = { sy: 1 + 0.03 * b, sx: 1 - 0.02 * b, r: wave(at, f * 2) * 1.5 }
        p.head = { r: wave(at, f * 2, 0.1) * 3, y: -b * 2 }
        p.earL = { r: -b * 14 }
        p.earR = { r: b * 14 }
        p.tail.r = wave(at, f * 2) * 20
        p.mouth = { sx: 1, sy: 0.5 }
      }
      p.shadow = { sx: 0.9 }
      break
    }
    case 'cheer': {
      const { cr, air } = hopCurve((at % 0.85) / 0.85)
      const d = o.len * 0.3 * cr, a = crouchAngle(d, o.len)
      for (const id of LEGS) {
        p[`leg_${id}`] = { r: -a + (id[0] === 'f' ? -28 : 28) * air }
        p[`leg_${id}_low`] = { r: 2 * a + 14 * air }
      }
      p.root = { y: d - 24 * air }
      p.body = { sy: 1 - cr * 0.08 + air * 0.03, sx: 1 + cr * 0.05 }
      p.shadow = { sx: 1 - air * 0.25, o: 1 - air * 0.4 }
      p.mouth = { sx: 1, sy: 0.8 }
      p.tail.r = wave(at, 3) * 22 * Math.max(o.wag, 0.6)
      p.earL = { r: -air * 16 }
      p.earR = { r: air * 16 }
      break
    }
    case 'roar': {
      const c = at % 2.8
      const wind = bell(c, 0, 0.5)
      const R = c < 0.5 ? 0 : c < 0.62 ? seg(c, 0.5, 0.62) : c < 1.9 ? 1 : c < 2.1 ? 1 - seg(c, 1.9, 2.1) : 0
      const sh = R * wave(at, 11)
      p.head = { r: wind * 7 - R * 13 + sh * 1.2, y: wind * 3 - R * 4 }
      p.mouth = { sx: R ? 1 + R * 0.7 : 0, sy: R * 1.9 + sh * 0.15 }
      p.mane = { sx: 1 + R * 0.08 + sh * 0.02, sy: 1 + R * 0.08 - sh * 0.02 }
      p.body = { r: -R * 3, sy: 1 + R * 0.02 }
      p.root = { x: sh * 0.8 }
      p.leg_fl = { r: -R * 9 }
      p.leg_fr = { r: -R * 9 }
      p.tail = { r: -R * 26 + sh * 3 }
      p.earL = { r: -R * 10 }
      p.earR = { r: R * 10 }
      if (R > 0.5) p.eyes = { sy: 0.4 }
      rings(p, c, 0.6, 1.9)
      break
    }
    case 'stomp': {
      const c = at % 1.7
      const which = c < 0.85 ? 'fl' : 'fr'
      const k = c < 0.85 ? c : c - 0.85
      const lift = k < 0.4 ? ease.out(k / 0.4) : k < 0.5 ? 1 - ease.in(seg(k, 0.4, 0.5)) : 0
      const imp = bell(k, 0.5, 0.75)
      p[`leg_${which}`] = { r: -44 * lift }
      p[`leg_${which}_low`] = { r: 80 * lift }
      p.body = { r: -3 * lift, sy: 1 - imp * 0.05, sx: 1 + imp * 0.03 }
      p.root = { y: imp * 2 }
      p.head = { r: -6 * lift + imp * 5, y: imp * 3 }
      p.earL = { r: lift * 14 - imp * 22 }
      p.earR = { r: -lift * 14 + imp * 22 }
      p.trunk1 = { r: -55 * lift }; p.trunk2 = { r: -50 * lift }; p.trunk3 = { r: -42 * lift }
      dust(p, which === 'fl' ? 'dustL' : 'dustR', seg(k, 0.5, 0.85))
      break
    }
  }
  return p
}
export const quadSpeed = (o: QOpt) => (action: string) =>
  action === 'walk' ? strideSpeed(o.len, o.walk[1], o.walk[2], o.walk[0]) : action === 'run' ? strideSpeed(o.len, o.run[1], o.run[2], o.run[0]) * 1.15 : 0

/* ───────────── two-legged, front-facing (Foxy, monkey) ───────────── */
export const bipedAnim = (o: { seed: number; len: number; H: number }): Animator => (t, at, action) => {
  const br = wave(t, 0.3, o.seed * 0.2)
  const p: Pose = {
    root: {}, shadow: {},
    body: { sy: 1 + br * 0.015 },
    head: { r: wave(t, 0.2, o.seed) * 2.5, y: br },
    eyes: { sy: blink(t, o.seed) },
    mouth: { sx: 0, sy: 0 },
    tail: { r: wave(t, 0.5) * 7 }, tail2: { r: wave(t, 0.5, -0.2) * 10 },
    earL: { r: earTwitch(t, o.seed) }, earR: { r: -earTwitch(t, o.seed + 1.3) },
    armL: { r: br * 2 }, armR: { r: -br * 2 }, armL_low: {}, armR_low: {},
    legL: {}, legR: {}, legL_low: {}, legR_low: {},
  }
  const jump = (T: number, H: number, armsUp: number) => {
    const c = (at % T) / T
    const { cr, air } = hopCurve(c)
    const d = o.len * 0.42 * cr, a = crouchAngle(d, o.len)
    p.legL = { r: a + 20 * air }; p.legL_low = { r: -2 * a - 38 * air }
    p.legR = { r: -a - 20 * air }; p.legR_low = { r: 2 * a + 38 * air }
    p.root = { y: d - H * air }
    p.body = { sy: 1 - cr * 0.08 + air * 0.04, sx: 1 + cr * 0.05 }
    const s = c < 0.3 ? -cr * 0.18 : c < 0.9 ? ease.out(seg(c, 0.3, 0.45)) : 1 - seg(c, 0.9, 1)
    p.armL = { r: armsUp * s }; p.armR = { r: -armsUp * s }
    p.armL_low = { r: wave(at, 5) * 12 * Math.max(s, 0) }; p.armR_low = { r: -wave(at, 5) * 12 * Math.max(s, 0) }
    p.head = { y: cr * 2 - air * 3 }
    p.tail = { r: -18 * air + wave(at, 3) * 8 }
    p.earL = { r: -air * 12 }; p.earR = { r: air * 12 }
    p.shadow = { sx: 1 - air * 0.3, o: 1 - air * 0.4 }
    p.mouth = { sx: 1, sy: 0.25 + 0.75 * air }
  }
  switch (action) {
    case 'talk':
      p.mouth = talkMouth(at)
      p.head = { r: wave(at, 1.6) * 3.5, y: -Math.abs(wave(at, 1.6)) * 2 }
      p.armR = { r: -26 + wave(at, 1.6) * 7 }
      p.armR_low = { r: -34 }
      break
    case 'wave': {
      const k = ease.out(seg(at, 0, 0.3))
      p.armR = { r: -128 * k }
      p.armR_low = { r: (-10 + wave(at, 2.6) * 28) * k }
      p.head = { r: 5 * k }
      p.body.r = 2 * k
      p.mouth = { sx: 1, sy: 0.7 * k }
      break
    }
    case 'cheer': jump(0.78, o.H * 0.35, 128); break
    case 'jump': jump(1.25, o.H, 142); break
    case 'oops': {
      const k = ease.out(seg(at, 0, 0.25))
      p.head = { r: 9 * k, y: 4 * k }
      p.earL = { r: -24 * k }; p.earR = { r: 24 * k }
      p.eyes = { sy: 0.55 }
      p.tail = { r: 14 * k }
      p.armL = { r: -8 * k }; p.armR = { r: 8 * k }
      break
    }
  }
  return p
}

/* ───────────── frog ───────────── */
export const frogAnim: Animator = (t, at, action) => {
  const pulse = wave(t, 0.9)
  const p: Pose = {
    ...fxOff(),
    root: {}, shadow: {}, body: {},
    eyes: { sy: blink(t, 3) }, mouth: { sx: 0, sy: 0 },
    throat: { sx: 1 + pulse * 0.06, sy: 1 + pulse * 0.14 },
    armF: {}, armFar: {},
    thighN: {}, shinN: {}, footN: {}, thighF: {}, shinF: {}, footF: {},
  }
  const leap = (H: number, e: number) => {
    const c = at % 1.5
    const cr = c < 0.35 ? ease.out(c / 0.35) : 0
    const land = bell(c, 1.0, 1.22)
    const ext = e * Math.min(ease.out(seg(c, 0.35, 0.47)), 1 - ease.inOut(seg(c, 0.62, 0.98)))
    const air = arc(c, 0.35, 1.0)
    const inAir = c > 0.35 && c < 1
    for (const s of ['N', 'F']) {
      p['thigh' + s] = { r: 150.6 * ext - cr * 6 }
      p['shin' + s] = { r: -162.2 * ext }
      p['foot' + s] = { r: 150 * ext }
    }
    p.root = { y: cr * 5 + land * 5 - H * air }
    const pitch = inAir ? (-24 * Math.cos(Math.PI * seg(c, 0.35, 1)) - 4) * e * seg(c, 0.35, 0.45) * (1 - seg(c, 0.9, 1)) : cr * 3
    p.body = { r: pitch, sy: 1 - cr * 0.07 - land * 0.1, sx: 1 + cr * 0.04 + land * 0.07 }
    const reach = inAir ? Math.sin(Math.PI * seg(c, 0.35, 1)) : 0
    p.armF = { r: -55 * reach + cr * 10 }
    p.armFar = { r: -55 * reach + cr * 10 }
    if (inAir) p.mouth = { sx: 1, sy: 0.8 * reach }
    p.shadow = { sx: 1 - air * 0.35, o: 1 - air * 0.5 }
    dust(p, 'dustL', seg(c, 1.0, 1.35))
    dust(p, 'dustR', seg(c, 1.02, 1.37))
  }
  if (action === 'jump') leap(105, 1)
  else if (action === 'cheer') leap(42, 0.55)
  else if (action === 'talk') {
    const k = Math.abs(wave(at, 2.2))
    p.mouth = { sx: 1, sy: 0.3 + 0.7 * k }
    p.throat = { sx: 1 + k * 0.35, sy: 1 + k * 0.7 }
    p.body = { r: -3 * k }
    rings(p, at, 0, 99)
  }
  return p
}
export const frogSpeed = (action: string, at: number) => {
  const c = at % 1.5
  return action === 'jump' && c > 0.35 && c < 1 ? 270 : 0
}

/* ───────────── bird ───────────── */
export const birdAnim: Animator = (t, at, action) => {
  const p: Pose = {
    root: {}, shadow: {},
    body: { sy: 1 + wave(t, 0.4) * 0.015 },
    head: { r: wave(t, 0.25) * 3 },
    eyes: { sy: blink(t, 5) }, jaw: {},
    tail: { r: wave(t, 0.6) * 5 },
    wing: {}, wingFar: {}, legL: {}, legR: {},
  }
  if (action === 'fly') {
    const up = ease.inOut(seg(at, 0, 0.9))
    const f = 3.4, fl = wave(at, f)
    p.root = { y: -95 * up + (wave(at, f, 0.25) * 7 + wave(at, 0.4) * 10) * up }
    p.wing = { r: 20 + 62 * fl, sy: 1.14, sx: 1.05 }
    p.wingFar = { r: 20 + 62 * wave(at, f, -0.05), sy: 1.14 }
    p.body = { r: -10 * up + fl * 2 }
    p.tail = { r: 8 + fl * 6 }
    p.legL = { r: 55 * up, sy: 1 - 0.45 * up }
    p.legR = { r: 55 * up, sy: 1 - 0.45 * up }
    p.head = { r: 4 * up }
    p.shadow = { sx: 1 - 0.4 * up, o: 1 - 0.5 * up }
  } else if (action === 'talk') {
    const k = Math.abs(wave(at, 3.6))
    p.jaw = { r: 24 * k }
    p.head = { r: -8 + wave(at, 1.8) * 4 }
    p.wing = { r: -10 * k }
  } else if (action === 'cheer') {
    const air = arc((at % 0.6) / 0.6, 0.1, 0.9)
    p.root = { y: -26 * air }
    p.wing = { r: 30 + 40 * wave(at, 6), sy: 1.1 }
    p.wingFar = { r: 30 + 40 * wave(at, 6, -0.05), sy: 1.1 }
    p.jaw = { r: 14 }
    p.shadow = { sx: 1 - air * 0.2 }
  } else {
    const h = t % 3.2
    const hop = arc(h, 0, 0.3) + arc(h, 0.35, 0.6) * 0.6
    p.root = { y: -hop * 9 }
    p.head.r! += bell(h, 1.6, 2.0) * 20
    p.wing = { r: -hop * 14 }
  }
  return p
}
export const birdSpeed = (action: string, at: number) => (action === 'fly' ? 175 * ease.inOut(seg(at, 0, 0.9)) : 0)

/* ───────────── duck ───────────── */
const DUCK = { f: 1.7, A: 24, duty: 0.6, len: 26 }
export const duckAnim: Animator = (t, at, action) => {
  const p: Pose = {
    root: {}, shadow: {},
    body: { sy: 1 + wave(t, 0.35) * 0.015 },
    head: { r: wave(t, 0.25) * 3 },
    eyes: { sy: blink(t, 7) }, jaw: {},
    tail: { r: wave(t, 0.7) * 8 },
    wing: {}, legL: {}, legR: {},
  }
  if (action === 'walk') {
    const { f, A, duty } = DUCK
    const a = legCycle(at * f, A, duty), b = legCycle(at * f + 0.5, A, duty)
    p.legL = { r: a.r, y: -a.lift * 6 }
    p.legR = { r: b.r, y: -b.lift * 6 }
    p.root = { r: wave(at, f, 0.1) * 7, y: -Math.abs(wave(at, f, 0.1)) * 2 }
    p.head = { r: -wave(at, f, 0.1) * 6, y: -Math.abs(wave(at, f * 2)) * 1.5 }
    p.tail = { r: wave(at, f * 2) * 16 }
    p.wing = { r: -4 + wave(at, f) * 6 }
  } else if (action === 'talk') {
    const k = Math.abs(wave(at, 3.6))
    p.jaw = { r: 22 * k }
    p.head = { r: -8 + wave(at, 1.8) * 4 }
    p.tail = { r: wave(at, 4) * 14 }
  } else if (action === 'cheer') {
    const air = arc((at % 0.6) / 0.6, 0.1, 0.9)
    p.root = { y: -22 * air }
    p.wing = { r: -30 - 30 * Math.abs(wave(at, 6)), sy: 1.15 }
    p.jaw = { r: 14 }
    p.legL = { r: 14 * air }; p.legR = { r: -14 * air }
    p.shadow = { sx: 1 - air * 0.2 }
  }
  return p
}
export const duckSpeed = (action: string) => (action === 'walk' ? strideSpeed(DUCK.len, DUCK.A, DUCK.duty, DUCK.f) : 0)

/* ───────────── fish ───────────── */
function bubbles(p: Pose, at: number) {
  for (let i = 0; i < 3; i++) {
    const s = (at / 1.4 + i / 3) % 1
    p[`fx${i + 1}`] = { x: s * 8 + wave(at + i, 0.8) * 5, y: -s * 72, sx: 0.5 + s * 0.8, sy: 0.5 + s * 0.8, o: 1 - s }
  }
}
export const fishAnim: Animator = (t, at, action) => {
  const p: Pose = {
    ...fxOff(),
    root: { y: wave(t, 0.35) * 6 },
    body: { r: wave(t, 0.9) * 2 },
    tail: { r: wave(t, 0.9, -0.25) * 14 },
    fin: { r: wave(t, 1.8) * 14 },
    eyes: { sy: blink(t, 9) },
    mouth: { sx: 0.8, sy: 0.35 + 0.25 * wave(t, 1.1) },
  }
  if (action === 'swim') {
    const f = 2.4
    p.body = { r: wave(at, f) * 5 }
    p.tail = { r: wave(at, f, -0.22) * 34, sx: 1 - Math.abs(wave(at, f, -0.22)) * 0.12 }
    p.fin = { r: wave(at, f * 2) * 24 }
    p.root = { y: wave(at, 0.5) * 12, x: wave(at, f) * 2 }
    bubbles(p, at)
  } else if (action === 'talk') {
    p.mouth = { sx: 1, sy: 0.3 + 0.9 * Math.abs(wave(at, 3)) }
    bubbles(p, at)
  } else if (action === 'cheer') {
    p.body = { r: wave(at, 3) * 12 }
    p.tail = { r: wave(at, 3, -0.2) * 36 }
    p.root = { y: -Math.abs(wave(at, 1.5)) * 26 }
    p.fin = { r: wave(at, 6) * 26 }
    bubbles(p, at)
  }
  return p
}
export const fishSpeed = (action: string) => (action === 'swim' ? 125 : 0)
