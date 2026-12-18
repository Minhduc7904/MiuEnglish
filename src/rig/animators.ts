import { type Animator, type Pose, arc, bell, blink, clamp, ease, legCycle, lerp, seg, strideSpeed, wave } from './core'
import { reach } from './ik'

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

/* ───────────── two-legged, front-facing (Foxy, monkey, the child's companion) ───────────── */
/** Skeleton measurements the animator needs to place hands with IK. */
export type BOpt = {
  seed: number
  /** leg length hip → ankle */
  len: number
  /** jump height */
  H: number
  /** shoulder (±sx, sy), upper-arm and forearm lengths */
  sx: number; sy: number; u: number; l2: number
  /** hips (±hx, hipY) and head centre */
  hx: number; hipY: number; headY: number
  /** how far the arms swing up (deg): less for characters with a big head */
  up: number
  /** hand targets for "touch:<part>" */
  parts?: Record<string, number[]>
}
const ARM0 = 18 // arms hang 18° out from the body
/** how long one repetition lasts, for one-shot actions written as "clap!" */
const ONCE: Record<string, number> = { clap: 0.5, stomp: 0.75, jump: 1.25, nod: 0.6, wave: 1.4 }
type P2 = [number, number]
const mix2 = (a: P2, b: P2, s: number): P2 => [lerp(a[0], b[0], s), lerp(a[1], b[1], s)]

export const bipedAnim = (o: BOpt): Animator => (t, at, action) => {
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
    backHead: { o: 0 }, front: { o: 1 }, spark: { o: 0 }, dustL: { o: 0 }, dustR: { o: 0 },
    z1: { o: 0 }, z2: { o: 0 }, z3: { o: 0 },
    browL: {}, browR: {}, smile: { o: 1 }, frown: { o: 0 }, tear: { o: 0 }, flush: { o: 0 }, bubble: { o: 0 },
  }
  const L = o.u + o.l2
  const rad = (ARM0 * Math.PI) / 180
  const restL: P2 = [-o.sx - L * Math.sin(rad), o.sy + L * Math.cos(rad)]
  const restR: P2 = [-restL[0], restL[1]]
  /** put a hand at (x, y); dy lowers the shoulder with the torso */
  const armTo = (side: -1 | 1, [x, y]: P2, dy = 0, stretch = 1) => {
    const ax = side * o.sx, ay = o.sy + dy
    // a big cartoon head is further away than a short arm is long: the arm may stretch a little
    const far = Math.hypot(x - ax, y - ay) / ((o.u + o.l2) * 0.97)
    const s = Math.min(stretch, Math.max(1, far))
    const k = reach(ax, ay, o.u, o.l2, ax + (x - ax) / s, ay + (y - ay) / s, side < 0 ? 1 : -1)
    const id = side < 0 ? 'armL' : 'armR'
    p[id] = { r: k.up + side * ARM0, y: dy, sy: s }
    p[`${id}_low`] = { r: k.low }
    p[`${id}_end`] = { sy: 1 / s }
  }
  const hands = (l: P2, r: P2, s = 1, dy = 0, stretch = 1) => { armTo(-1, mix2(restL, l, s), dy, stretch); armTo(1, mix2(restR, r, s), dy, stretch) }
  const armsUp = (k: number, lo = 0) => {
    p.armL = { r: o.up * k }; p.armR = { r: -o.up * k }
    p.armL_low = { r: lo }; p.armR_low = { r: -lo }
  }
  /** lower the hips by d: thighs open, shins fold back, feet stay planted */
  const squat = (d: number) => {
    const a = crouchAngle(d, o.len)
    p.legL = { r: a }; p.legL_low = { r: -2 * a }
    p.legR = { r: -a }; p.legR_low = { r: 2 * a }
    p.root = { ...p.root, y: d }
    return a
  }
  /** raise one knee towards the viewer (the shin foreshortens) */
  const knee = (side: -1 | 1, lift: number) => {
    const id = side < 0 ? 'legL' : 'legR'
    p[id] = { r: -side * 24 * lift }
    p[`${id}_low`] = { r: side * 78 * lift, sy: 1 - 0.3 * clamp(lift) }
  }
  const jump = (c: number, H: number, up: number) => {
    const { cr, air } = hopCurve(c)
    const d = o.len * 0.42 * cr, a = crouchAngle(d, o.len)
    p.legL = { r: a + 20 * air }; p.legL_low = { r: -2 * a - 38 * air }
    p.legR = { r: -a - 20 * air }; p.legR_low = { r: 2 * a + 38 * air }
    p.root = { y: d - H * air }
    p.body = { sy: 1 - cr * 0.08 + air * 0.04, sx: 1 + cr * 0.05 }
    const s = c < 0.3 ? -cr * 0.18 : c < 0.9 ? ease.out(seg(c, 0.3, 0.45)) : 1 - seg(c, 0.9, 1)
    p.armL = { r: up * s }; p.armR = { r: -up * s }
    p.armL_low = { r: wave(at, 5) * 12 * Math.max(s, 0) }; p.armR_low = { r: -wave(at, 5) * 12 * Math.max(s, 0) }
    p.head = { y: cr * 2 - air * 3 }
    p.tail = { r: -18 * air + wave(at, 3) * 8 }
    p.earL = { r: -air * 12 }; p.earR = { r: air * 12 }
    p.shadow = { sx: 1 - air * 0.3, o: 1 - air * 0.4 }
    p.mouth = { sx: 1, sy: 0.25 + 0.75 * air }
  }
  /** k = 1 sitting on the ground, 0 standing */
  const sitPose = (k: number) => {
    const kk = clamp(k)
    const a = (squat(o.len * 0.86 * kk) * Math.PI) / 180
    if (k < 0) p.root = { y: k * 12 }
    const kx = o.hx + (o.len / 2) * Math.sin(a), ky = o.hipY + (o.len / 2) * Math.cos(a)
    hands([-kx - 2, ky - 5], [kx + 2, ky - 5], kk)
    p.body = { sy: 1 - 0.05 * kk, sx: 1 + 0.04 * kk }
    p.head = { y: 2 * kk, r: p.head.r }
    p.shadow = { sx: 1 + 0.12 * kk }
  }
  const sleepPose = (k: number) => {
    hands([-27, o.headY + 17], [-15, o.headY + 22], k)
    p.head = { r: -14 * k, y: 3 * k }
    p.eyes = { sy: lerp(p.eyes.sy ?? 1, 0.1, k) }
    p.body = { sy: 1 + wave(t, 0.22) * 0.03 * k + br * 0.015 * (1 - k), r: -2 * k }
    if (k > 0.9) for (let i = 0; i < 3; i++) {
      const s = (at / 2.4 + i / 3) % 1
      p[`z${i + 1}`] = { x: 34 + s * 30 + wave(at + i, 0.4) * 4, y: -24 - s * 46, sx: 0.5 + s * 0.8, sy: 0.5 + s * 0.8, o: Math.sin(Math.PI * s) }
    }
  }

  /** fold the torso forward (front view: it shortens and the head comes down); returns the shoulder drop */
  const bend = (k: number, amt = 0.82) => {
    const d = (o.hipY - o.sy) * amt * k
    p.body = { y: d * 0.5, sy: 1 - 0.41 * amt * k, sx: 1 + 0.05 * k }
    p.head = { y: d + 3 * k, r: wave(at, 0.9) * 2 * k }
    return d
  }
  if (action === 'show:teeth') { p.mouth = { sx: 1.3, sy: 1.2 }; p.smile = { o: 0 }; return p }
  if (action.startsWith('touch:')) {
    const part = action.slice(6), tg = o.parts?.[part]
    if (tg) {
      const [x, y, mode, bd = 0] = tg
      const k = ease.out(seg(at, 0, 0.35))
      const top = part === 'head' || part === 'hair'
      const d = bd ? bend(k, bd) : top ? -4 * k : 0
      if (top) p.head = { y: 5 * k, r: 0 }
      const ty = y + Math.sin(at * 8) * 1.3 * k
      if (part === 'fingers') { armsUp(0.62 * k, wave(at, 3) * 16 * k) } else if (mode === 1) {
        armTo(1, mix2(restR, [x, ty], k), d, 2); p.armL = { r: p.armL.r, y: d }
      } else hands(mode === 3 ? [x, ty] : [-x, ty], mode === 3 ? [-x, ty] : [x, ty], k, d, 2)
      p.mouth = part === 'teeth' ? { sx: 1.25, sy: 1.15 * k } : { sx: 1, sy: 0.45 * k }
      if (part === 'eyes') p.eyes = { sy: 1 }
    }
    return p
  }
  if (action.startsWith('feel:')) {
    const k = ease.out(seg(at, 0, 0.3)), bl = p.eyes.sy ?? 1
    switch (action.slice(5)) {
      case 'happy':
        jump((at % 0.9) / 0.9, o.H * 0.22, o.up * 0.8)
        p.eyes = { sy: 0.6 }; p.browL = { y: -2 }; p.browR = { y: -2 }
        break
      case 'sad': {
        const s = (at / 1.7) % 1
        p.head = { r: 5 * k, y: 5 * k }; p.body = { sy: 1 - 0.03 * k, y: 1 }
        p.browL = { r: -22 * k, y: 1 }; p.browR = { r: 22 * k, y: 1 }
        p.smile = { o: 0 }; p.frown = { o: 1 }; p.eyes = { sy: 0.72 * bl }
        p.armL = { r: -11 * k }; p.armR = { r: 11 * k }
        p.tear = { y: s * 24, o: 1 - s * s }
        break
      }
      case 'angry': {
        const st = bell(at % 0.8, 0.5, 0.75)
        hands([-o.hx - 13, o.hipY - 12], [o.hx + 13, o.hipY - 12], k)
        p.browL = { r: 24 * k, y: 3 * k }; p.browR = { r: -24 * k, y: 3 * k }
        p.smile = { o: 0 }; p.frown = { o: 1 }; p.eyes = { sy: 0.72 }
        p.flush = { o: 0.75 + 0.25 * wave(at, 1.2) }
        p.root = { y: st * 2 }; p.body = { sx: 1.04, sy: 1 - st * 0.04 }; p.head = { x: wave(at, 7) * 0.8, y: 2 }
        break
      }
      case 'scared':
        squat(3)
        hands([-27, o.headY + 16], [27, o.headY + 16], k)
        p.root = { ...p.root, x: wave(at, 11) * 1.4 }
        p.browL = { r: -12, y: -4 * k }; p.browR = { r: 12, y: -4 * k }
        p.smile = { o: 0 }; p.eyes = { sy: 1.22 }; p.mouth = { sx: 0.6, sy: 0.9 }
        break
      case 'tired': {
        const y = bell((at % 3.4) / 3.4, 0.25, 0.75)
        p.head = { r: -8 * k, y: 4 * k }; p.body = { sy: 1 - 0.03 * k, y: 1 }
        p.browL = { r: -9 }; p.browR = { r: 9 }
        p.eyes = { sy: y > 0.3 ? 0.12 : 0.34 }
        p.smile = { o: y > 0.08 ? 0 : 1 }; p.mouth = { sx: 0.95, sy: y * 1.3 }
        armTo(1, mix2(restR, [7, o.headY + 24], ease.inOut(y)))
        p.armL = { r: -8 * k }
        break
      }
      case 'hungry': {
        const a = at * 4.2, ty = (o.hipY + o.sy) / 2 + 4
        hands([-5 + Math.cos(a) * 5, ty + Math.sin(a) * 4], [7 + Math.cos(a + 1) * 5, ty + 5 + Math.sin(a + 1) * 4], k)
        p.bubble = { o: k, y: wave(at, 0.5) * 2.5, sx: 0.9 + 0.1 * k, sy: 0.9 + 0.1 * k }
        p.browL = { r: -10 }; p.browR = { r: 10 }
        p.mouth = { sx: 0.8, sy: 0.35 + 0.25 * Math.abs(wave(at, 1)) }
        break
      }
      case 'surprised': {
        const c = (at % 2.6) / 2.6
        const pop = Math.min(ease.outBack(seg(c, 0, 0.12)), 1 - seg(c, 0.82, 1))
        p.browL = { y: -6 * pop }; p.browR = { y: -6 * pop }
        p.eyes = { sy: bl * (1 + 0.26 * pop) }
        p.smile = { o: pop > 0.3 ? 0 : 1 }; p.mouth = { sx: 0.62, sy: 1.15 * pop }
        p.armL = { r: 72 * pop }; p.armR = { r: -72 * pop }; p.armL_low = { r: -30 * pop }; p.armR_low = { r: 30 * pop }
        p.root = { y: -9 * arc(c, 0, 0.24) }
        p.earL = { r: -14 * pop }; p.earR = { r: 14 * pop }
        break
      }
    }
    return p
  }

  const once = action.endsWith('!')
  let act = once ? action.slice(0, -1) : action
  if (once && at >= (ONCE[act] ?? 1)) act = 'idle'

  switch (act) {
    case 'talk':
      p.mouth = talkMouth(at)
      p.head = { r: wave(at, 1.6) * 3.5, y: -Math.abs(wave(at, 1.6)) * 2 }
      p.armR = { r: -26 + wave(at, 1.6) * 7 }
      p.armR_low = { r: -34 }
      break
    case 'wave': {
      const k = once ? Math.min(ease.out(seg(at, 0, 0.3)), 1 - seg(at, 1.1, 1.4)) : ease.out(seg(at, 0, 0.3))
      p.armR = { r: -128 * k }
      p.armR_low = { r: (-10 + wave(at, 2.6) * 28) * k }
      p.head = { r: 5 * k }
      p.body.r = 2 * k
      p.mouth = { sx: 1, sy: 0.7 * k }
      break
    }
    case 'cheer': jump((at % 0.78) / 0.78, o.H * 0.35, o.up * 0.88); break
    case 'jump': jump((at % 1.25) / 1.25, o.H, o.up * 0.97); break
    case 'oops': {
      const k = ease.out(seg(at, 0, 0.25))
      p.head = { r: 9 * k, y: 4 * k }
      p.earL = { r: -24 * k }; p.earR = { r: 24 * k }
      p.eyes = { sy: 0.55 }
      p.tail = { r: 14 * k }
      p.armL = { r: -8 * k }; p.armR = { r: 8 * k }
      break
    }
    case 'sit': {
      const c = (at % 3.4) / 3.4
      sitPose(c < 0.16 ? 0 : c < 0.34 ? ease.inOut(seg(c, 0.16, 0.34)) : c < 0.88 ? 1 : 1 - ease.inOut(seg(c, 0.88, 1)))
      break
    }
    case 'stand': {
      const c = (at % 3.4) / 3.4
      sitPose(c < 0.2 ? 1 : c < 0.38 ? 1 - ease.outBack(seg(c, 0.2, 0.38)) : c < 0.86 ? 0 : ease.inOut(seg(c, 0.86, 1)))
      const up = bell(c, 0.34, 0.62)
      if (up > 0) { armsUp(up * 0.34); p.mouth = { sx: 1, sy: 0.6 * up } }
      break
    }
    case 'handsUp': case 'handsDown': {
      const c = (at % 3) / 3
      const k = act === 'handsUp'
        ? (c < 0.14 ? ease.outBack(seg(c, 0, 0.14)) : c < 0.72 ? 1 : 1 - ease.inOut(seg(c, 0.72, 0.9)))
        : (c < 0.22 ? 1 : c < 0.4 ? 1 - ease.inOut(seg(c, 0.22, 0.4)) : c < 0.86 ? 0 : ease.inOut(seg(c, 0.86, 1)))
      armsUp(k, wave(at, 1.3) * 5 * k)
      p.body = { sy: 1 + 0.035 * k }
      p.head = { y: -2 * k, r: p.head.r }
      p.mouth = { sx: 1, sy: 0.55 * clamp(k) }
      break
    }
    case 'clap': {
      const inn = once ? Math.min(seg(at, 0, 0.12), 1 - seg(at, 0.36, 0.5)) : ease.out(seg(at, 0, 0.2))
      const open = Math.abs(Math.cos(Math.PI * (once ? seg(at, 0.04, 0.44) : at * 2.4)))
      const gap = 2.5 + 15 * open, y = o.sy + 17
      hands([-gap, y], [gap, y], inn)
      const hit = (1 - clamp(open * 3.5)) * inn
      p.spark = { o: hit, sx: 0.6 + hit * 0.6, sy: 0.6 + hit * 0.6 }
      p.root = { y: hit * 1.5 }
      p.head = { r: wave(at, 1.2) * 4, y: hit }
      p.mouth = { sx: 1, sy: 0.5 * inn }
      break
    }
    case 'turn': {
      const c = (at % 2.8) / 2.8
      const th = Math.PI * 2 * ease.inOut(seg(c, 0.08, 0.8))
      const cs = Math.cos(th)
      p.root = { sx: Math.abs(cs) < 0.07 ? (cs < 0 ? -0.07 : 0.07) : cs, y: -3 * Math.abs(Math.sin(th * 2)) }
      p.backHead = { o: cs < 0 ? 1 : 0 }
      p.front = { o: cs < 0 ? 0 : 1 }
      const st = Math.sin(th * 3)
      knee(-1, Math.max(0, st) * 0.5); knee(1, Math.max(0, -st) * 0.5)
      const sw = Math.sin(th) * 14
      p.armL = { r: 16 + sw }; p.armR = { r: -16 + sw }
      p.mouth = { sx: 1, sy: 0.5 * Math.sin(Math.PI * seg(c, 0.08, 0.8)) }
      break
    }
    case 'toes': {
      const c = (at % 3.2) / 3.2
      const k = c < 0.12 ? 0 : c < 0.36 ? ease.inOut(seg(c, 0.12, 0.36)) : c < 0.72 ? 1 : 1 - ease.inOut(seg(c, 0.72, 0.92))
      const d = bend(k)
      hands([-o.hx - 2, -7], [o.hx + 2, -7], k, d)
      p.eyes = { sy: (p.eyes.sy ?? 1) * (1 - 0.3 * k) }
      p.tail = { r: -16 * k }
      break
    }
    case 'stomp': {
      const side = Math.floor(at / 0.75) % 2 ? 1 : -1
      const k = at % 0.75
      const lift = k < 0.3 ? ease.out(k / 0.3) : k < 0.4 ? 1 - ease.in(seg(k, 0.3, 0.4)) : 0
      const imp = bell(k, 0.4, 0.62)
      knee(side, lift)
      const inn = once ? Math.min(seg(at, 0, 0.15), 1 - seg(at, 0.6, 0.75)) : ease.out(seg(at, 0, 0.25))
      hands([-o.hx - 13, o.hipY - 12], [o.hx + 13, o.hipY - 12], inn)
      p.root = { y: imp * 2.5, r: -side * 3 * lift }
      p.body = { sy: 1 - imp * 0.06, sx: 1 + imp * 0.04 }
      p.head = { r: side * 4 * lift, y: imp * 3 }
      dust(p, side < 0 ? 'dustL' : 'dustR', seg(k, 0.4, 0.72))
      break
    }
    case 'nod': {
      const n = once ? bell(at, 0.05, 0.55) : 0.5 - 0.5 * Math.cos(Math.PI * 2 * 1.5 * at)
      p.head = { y: 7 * n, sy: 1 - 0.07 * n }
      p.eyes = { sy: (p.eyes.sy ?? 1) * (1 - 0.3 * n), y: 2 * n }
      p.mouth = { sx: 1, sy: 0.4 }
      break
    }
    case 'shake': {
      const s = wave(at, 1.5) * ease.out(seg(at, 0, 0.3))
      p.head = { x: 6 * s, r: 5 * s }
      p.eyes = { sy: p.eyes.sy, x: 3 * s }
      p.body.r = -1.5 * s
      p.earL = { r: -8 * s }; p.earR = { r: -8 * s }
      break
    }
    case 'run': case 'walk': case 'march': {
      const [f, amp, bob] = act === 'run' ? [2.7, 1, 5] : act === 'walk' ? [1.3, 0.55, 2] : [1.7, 1.2, 3]
      const s = wave(at, f), lL = Math.max(0, s), lR = Math.max(0, -s)
      knee(-1, lL * amp); knee(1, lR * amp)
      p.root = { y: -bob * Math.abs(s), r: s * 1.5 }
      if (act === 'march') {
        p.armL = { r: 78 * lR }; p.armR = { r: -78 * lL }
      } else {
        const k = act === 'run' ? 1 : 0.55
        armTo(-1, mix2([-o.sx - 7, o.sy + L * 0.72], [-o.sx + 5, o.sy + 8], lR * k))
        armTo(1, mix2([o.sx + 7, o.sy + L * 0.72], [o.sx - 5, o.sy + 8], lL * k))
      }
      p.body.r = -s * 2
      p.head = { r: s * 2.5, y: -Math.abs(s) * 1.5 }
      p.tail = { r: s * 14 }
      p.earL = { r: -Math.abs(s) * 8 * amp }; p.earR = { r: Math.abs(s) * 8 * amp }
      p.mouth = { sx: 1, sy: act === 'walk' ? 0.3 : 0.6 }
      break
    }
    case 'hop': {
      const { cr, air } = hopCurve((at % 0.72) / 0.72)
      const inn = ease.out(seg(at, 0, 0.25))
      const d = o.len * 0.3 * cr, a = crouchAngle(d, o.len)
      p.legL = { r: a }; p.legL_low = { r: -2 * a }
      p.legR = { r: -16 * inn }; p.legR_low = { r: 112 * inn, sy: 1 - 0.2 * inn }
      p.root = { y: d - 22 * air, x: -5 * inn, r: 3 * inn }
      p.body = { sy: 1 - cr * 0.06 + air * 0.03 }
      p.armL = { r: 52 * inn + wave(at, 2.8) * 10 }; p.armR = { r: -52 * inn + wave(at, 2.8) * 10 }
      p.head = { r: -3 * inn, y: cr * 2 - air * 2 }
      p.earL = { r: -air * 12 }; p.earR = { r: air * 12 }
      p.shadow = { sx: 1 - air * 0.2, o: 1 - air * 0.3 }
      p.mouth = { sx: 1, sy: 0.3 + 0.5 * air }
      break
    }
    case 'swim': {
      // a breaststroke on dry land (songs): reach up together, sweep wide and down, tuck, and again
      const c = (at % 1.5) / 1.5
      const reachK = c < 0.3 ? ease.out(seg(c, 0, 0.3)) : 1 - ease.inOut(seg(c, 0.3, 0.8))
      const wide = bell(c, 0.3, 0.85)
      p.armL = { r: 28 + (o.up - 28) * reachK + 30 * wide }; p.armR = { r: -(28 + (o.up - 28) * reachK + 30 * wide) }
      p.armL_low = { r: -58 * (1 - reachK) * (1 - wide) }; p.armR_low = { r: 58 * (1 - reachK) * (1 - wide) }
      squat(2 + 4 * (1 - reachK))
      p.body = { sy: 1 + 0.03 * reachK, r: 0 }
      p.head = { y: -2 * reachK, r: 3 * wave(at, 1 / 1.5) }
      p.mouth = { sx: 0.7, sy: 0.6 * wide }
      break
    }
    case 'fly': {
      // arms out like wings, flapping, up on the toes
      const s = wave(at, 1.6), inn = ease.out(seg(at, 0, 0.3))
      p.armL = { r: (88 + 24 * s) * inn }; p.armR = { r: -(88 + 24 * s) * inn }
      p.armL_low = { r: -10 * s * inn }; p.armR_low = { r: 10 * s * inn }
      p.root = { y: (-3 + 3 * s) * inn, r: 4 * wave(at, 0.5) * inn }
      p.head = { r: 5 * wave(at, 0.5), y: -1 }
      p.mouth = { sx: 1, sy: 0.6 * inn }
      break
    }
    case 'dance': {
      const f = 1.15, s = wave(at, f), s2 = wave(at, f * 2)
      squat(3 + 3 * s2)
      p.root = { ...p.root, x: 8 * s, r: 4 * s }
      p.body = { r: -3 * s, sy: 1 }
      p.head = { r: 7 * wave(at, f, -0.08), y: s2 }
      p.armL = { r: 78 + 52 * s }; p.armL_low = { r: -34 + 26 * s2 }
      p.armR = { r: -78 + 52 * s }; p.armR_low = { r: 34 + 26 * s2 }
      p.tail = { r: 18 * s }
      p.earL = { r: -9 * s }; p.earR = { r: -9 * s }
      p.mouth = { sx: 1, sy: 0.7 }
      break
    }
    case 'stretch': {
      const c = (at % 4.2) / 4.2
      const k = c < 0.18 ? ease.inOut(seg(c, 0, 0.18)) : c < 0.82 ? 1 : 1 - ease.inOut(seg(c, 0.82, 1))
      const lean = (bell(c, 0.26, 0.52) - bell(c, 0.52, 0.78)) * 9
      armsUp(k * 1.1, -6 * k)
      p.root = { y: -3 * k, r: lean }
      p.body = { sy: 1 + 0.06 * k }
      p.head = { y: -3 * k, r: lean * 0.5 }
      p.eyes = { sy: lerp(p.eyes.sy ?? 1, 0.22, k) }
      p.mouth = { sx: 0.8, sy: 0.5 * k }
      break
    }
    case 'sleep': sleepPose(ease.inOut(seg(at, 0, 0.7))); break
    case 'wake': {
      const c = (at % 4.2) / 4.2
      const sl = c < 0.24 ? 1 : 1 - seg(c, 0.24, 0.31)
      const st = Math.min(ease.inOut(seg(c, 0.31, 0.42)), 1 - ease.inOut(seg(c, 0.62, 0.76)))
      sleepPose(sl)
      if (sl === 0) {
        armsUp(st * 1.08, -5 * st)
        p.root = { y: -3 * st }
        p.body = { sy: 1 + 0.05 * st }
        p.mouth = { sx: 0.9, sy: st > 0 ? st : 0.5 }
        p.eyes = { sy: st > 0.5 ? 0.3 : 1.08 }
        const hop = arc(c, 0.8, 0.97)
        p.root.y = -3 * st - 10 * hop
      }
      break
    }
    case 'wiggle': {
      const f = 3, s = wave(at, f), inn = ease.out(seg(at, 0, 0.25))
      squat(4 + 2 * wave(at, f * 2))
      p.root = { ...p.root, x: 4 * s, r: 5 * s }
      p.body = { sx: 1 + 0.05 * s, r: -4 * s }
      p.head = { r: -7 * wave(at, f, 0.08), x: -2 * s }
      p.armL = { r: 44 * inn + 14 * s }; p.armL_low = { r: (-62 + 20 * wave(at, f, 0.2)) * inn }
      p.armR = { r: -44 * inn + 14 * s }; p.armR_low = { r: (62 + 20 * wave(at, f, 0.2)) * inn }
      p.tail = { r: 22 * s }
      p.earL = { r: 10 * s }; p.earR = { r: 10 * s }
      p.mouth = { sx: 1, sy: 0.6 }
      break
    }
    case 'freeze': {
      const k = ease.outBack(seg(at, 0, 0.22))
      p.armL = { r: 118 * k }; p.armL_low = { r: -34 * k }
      p.armR = { r: -38 * k }; p.armR_low = { r: 74 * k }
      p.legL = {}; p.legL_low = {}
      p.legR = { r: -22 * k }; p.legR_low = { r: 62 * k, sy: 1 - 0.15 * k }
      p.root = { r: -3 * k }
      p.body = { sy: 1 }
      p.head = { r: -8 * k }
      p.eyes = { sy: 1.12 }
      p.mouth = { sx: 0.55, sy: 0.6 }
      p.tail = { r: -10 }; p.tail2 = {}
      p.earL = { r: -8 }; p.earR = { r: 8 }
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
