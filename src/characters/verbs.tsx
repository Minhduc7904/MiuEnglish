import { type FC, type ReactNode, useId, useMemo } from 'react'
import { B, Rig } from '../rig/Rig'
import { type Animator, type Pose, bell, clamp, ease, lerp, seg, wave } from '../rig/core'
import { reach } from '../rig/ik'
import { Clouds, SCENES, type SceneDef } from '../scenes/scenes'
import { CHARS } from '.'
import { Biped, type BSpec, Wearing, bipedGeo } from './Biped'
import { type Hold, Holding, boy, girl } from './Kid'
import { Shine, blob, stroke } from './parts'
import { Thing } from './things'

/* "Action words": 24 little scenes, one per verb of the talking flashcards (swim, ride a bike, brush my teeth…).
   The companion does each one with its own joints (IK for hands and feet on pedals, handlebars, a comb…), and the
   props that move (wheels, water, a kite, a ball) are bones of the same rig, so one clock drives the whole picture.
   A scene is drawn in the companion's own space: ground at y = 0, the child about 165 tall. */

const G = bipedGeo(girl) // boy and girl share one skeleton
const ARM = G.u + G.l2
const D2R = Math.PI / 180
type P2 = [number, number]
type Side = -1 | 1

/** IK helpers on one frame's pose (the same moves bipedAnim uses, open to the scenes) */
function kit(p: Pose) {
  const R = () => p.root ?? (p.root = {})
  const world = ([x, y]: P2): P2 => {
    const r = R(), a = (r.r ?? 0) * D2R, c = Math.cos(a), s = Math.sin(a)
    return [x * c - y * s + (r.x ?? 0), x * s + y * c + (r.y ?? 0)]
  }
  const local = ([x, y]: P2): P2 => {
    const r = R(), a = -(r.r ?? 0) * D2R, c = Math.cos(a), s = Math.sin(a), dx = x - (r.x ?? 0), dy = y - (r.y ?? 0)
    return [dx * c - dy * s, dx * s + dy * c]
  }
  /** a hand to (x, y); `stretch` lets a short cartoon arm reach a little further (never with a held thing);
      `flip` bends the elbow the other way (down and out when the hand is out at shoulder height or above) */
  const arm = (side: Side, t: P2, o: { world?: boolean; stretch?: number; flip?: boolean } = {}) => {
    const [x, y] = o.world ? local(t) : t
    const ax = side * G.sx, ay = G.sy
    const s = Math.min(o.stretch ?? 1, Math.max(1, Math.hypot(x - ax, y - ay) / (ARM * 0.97)))
    const k = reach(ax, ay, G.u, G.l2, ax + (x - ax) / s, ay + (y - ay) / s, (side < 0) !== !!o.flip ? 1 : -1)
    const id = side < 0 ? 'armL' : 'armR'
    p[id] = { r: k.up + side * 18, sy: s }
    p[`${id}_low`] = { r: k.low }
    p[`${id}_end`] = { sy: 1 / s }
  }
  /** an ankle to (x, y); knee -1 points both knees to +x (pedalling to the right) */
  const leg = (side: Side, t: P2, o: { world?: boolean; knee?: 1 | -1; hip?: number } = {}) => {
    const [x, y] = o.world ? local(t) : t
    // `hip` moves the top of the leg (hidden under the clothes) towards the middle: a side-on stride
    const hx = o.hip ?? side * G.hx
    const k = reach(hx, G.hipY, 15, 15, x, y, o.knee ?? (side < 0 ? 1 : -1))
    const id = side < 0 ? 'legL' : 'legR'
    p[id] = { r: k.up, x: hx - side * G.hx }
    p[`${id}_low`] = { r: k.low }
  }
  /** lower the hips by d with the feet planted */
  const squat = (d: number) => {
    const a = Math.acos(clamp(1 - d / 30, 0, 1)) / D2R
    p.legL = { r: a }; p.legL_low = { r: -2 * a }
    p.legR = { r: -a }; p.legR_low = { r: 2 * a }
    R().y = (R().y ?? 0) + d
  }
  const knee = (side: Side, lift: number) => {
    const id = side < 0 ? 'legL' : 'legR'
    p[id] = { r: -side * 24 * lift }
    p[`${id}_low`] = { r: side * 78 * lift, sy: 1 - 0.3 * clamp(lift) }
  }
  /** turn the held thing so it points at `want` degrees on screen, whatever the arm does */
  const grip = (side: Side, want = 0) => {
    const id = side < 0 ? 'armL' : 'armR'
    const abs = (side < 0 ? 18 : -18) + (p[id]?.r ?? 0) + (p[`${id}_low`]?.r ?? 0) + (R().r ?? 0)
    p[side < 0 ? 'heldL' : 'heldR'] = { r: want - abs }
  }
  /** a bone drawn from 0,0 to 0,100 laid from a to b (strings, sticks) */
  const span = (id: string, [ax, ay]: P2, [bx, by]: P2) => {
    const dx = bx - ax, dy = by - ay
    p[id] = { x: ax, y: ay, r: Math.atan2(-dx, dy) / D2R, sy: Math.hypot(dx, dy) / 100 }
  }
  return { world, local, arm, leg, squat, knee, grip, span }
}
type Kit = ReturnType<typeof kit>
type Ctx = { p: Pose; k: Kit; t: number; at: number }

/** puffs that rise and fade on a loop: ids `${id}1…n`, from (x, y), drifting dx, rising h */
function floaters(p: Pose, at: number, id: string, n: number, x: number, y: number, o: { period?: number; dx?: number; h?: number; sway?: number; size?: number } = {}) {
  const per = o.period ?? 2.2
  for (let i = 0; i < n; i++) {
    const s = (at / per + i / n) % 1
    const sc = (o.size ?? 1) * (0.55 + 0.6 * Math.min(1, s * 3))
    p[`${id}${i + 1}`] = { x: x + (o.dx ?? 0) * s + (o.sway ?? 6) * Math.sin((s * 3 + i) * Math.PI), y: y - (o.h ?? 70) * s, sx: sc, sy: sc, o: Math.min(1, s * 6) * (1 - s) }
  }
}

/* ───────────── small props ───────────── */
const NOTE = 'M2 6 V-10 l9 -3 v4 l-7 2.4 V8 a4.5 3.6 -20 1 1 -2 -2z'
const Notes = ({ id, n = 3, c = ['#ff6fa5', '#8a6cff', '#3b9eff'] }: { id: string; n?: number; c?: string[] }) => (
  <>{Array.from({ length: n }, (_, i) => <B key={i} id={`${id}${i + 1}`}><path d={NOTE} fill={c[i % c.length]} stroke="#fff" strokeWidth={2} paintOrder="stroke" transform="scale(1.3)" /></B>)}</>
)
const HEART = 'M0 7 c-13 -9 -8 -17 0 -11 c8 -6 13 2 0 11z'
const Hearts = ({ id, n = 3 }: { id: string; n?: number }) => (
  <>{Array.from({ length: n }, (_, i) => <B key={i} id={`${id}${i + 1}`}><path d={HEART} fill={['#ff6f8f', '#ff9ab8', '#ff4f7a'][i % 3]} stroke="#fff" strokeWidth={2.2} paintOrder="stroke" transform="scale(1.6)" /></B>)}</>
)
const Bubbles = ({ id, n = 4 }: { id: string; n?: number }) => (
  <>{Array.from({ length: n }, (_, i) => (
    <B key={i} id={`${id}${i + 1}`}>
      <circle r={5 + (i % 2) * 2.5} fill="#e8f8ff" fillOpacity={0.55} stroke="#8fd3f5" strokeWidth={1.6} />
      <circle cx={-2} cy={-2} r={1.6} fill="#fff" />
    </B>
  ))}</>
)
const Sparkles = ({ id, n = 3 }: { id: string; n?: number }) => (
  <>{Array.from({ length: n }, (_, i) => <B key={i} id={`${id}${i + 1}`}><path d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2z" fill="#ffd34d" stroke="#fff" strokeWidth={1.5} paintOrder="stroke" /></B>)}</>
)
const Drops = ({ id, n = 3, c = '#7fd0ff' }: { id: string; n?: number; c?: string }) => (
  <>{Array.from({ length: n }, (_, i) => <B key={i} id={`${id}${i + 1}`}><path d="M0 -6 q5 6 0 9 q-5 -3 0 -9z" fill={c} stroke="#2f8fd8" strokeWidth={1.4} /></B>)}</>
)
const Puffs = ({ id, n = 3, c = '#fff' }: { id: string; n?: number; c?: string }) => (
  <>{Array.from({ length: n }, (_, i) => <B key={i} id={`${id}${i + 1}`}><g fill={c}><circle r={7} /><circle cx={-6} cy={2} r={5} /><circle cx={6} cy={2} r={5} /></g></B>)}</>
)
/** a wavy band (water, snow) from x0 to x1: top edge at y, down to `bottom` */
function waveBand(y: number, amp: number, per: number, x0: number, x1: number, bottom: number) {
  let d = `M${x0} ${bottom} V${y}`
  for (let x = x0; x < x1; x += per) d += ` q${per / 4} ${-amp} ${per / 2} 0 t${per / 2} 0`
  return `${d} V${bottom}Z`
}
function waveLine(y: number, amp: number, per: number, x0: number, x1: number) {
  let d = `M${x0} ${y}`
  for (let x = x0; x < x1; x += per) d += ` q${per / 4} ${-amp} ${per / 2} 0 t${per / 2} 0`
  return d
}
/** a wheel whose spokes turn (bone id) */
const Wheel = ({ id, x, y, r, tyre = '#3d4663', rim = '#dfe6f3', spoke = '#9aa5c4' }: { id: string; x: number; y: number; r: number; tyre?: string; rim?: string; spoke?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={rim} fillOpacity={0.35} stroke={tyre} strokeWidth={r * 0.28} />
    <B id={id}>
      {[0, 45, 90, 135].map((a) => <path key={a} d={`M0 ${-r * 0.82} V${r * 0.82}`} stroke={spoke} strokeWidth={1.8} transform={`rotate(${a})`} />)}
      <circle cy={-r * 0.82} r={2.2} fill="#ffd34d" />
    </B>
    <circle r={r * 0.2} fill="#ffd34d" {...stroke('#c98a1a', 2)} />
  </g>
)
const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-6} y={-40} width={12} height={42} rx={5} fill="#9a6a3c" />
    <circle cx={-16} cy={-52} r={20} fill="#3a9a49" /><circle cx={16} cy={-50} r={21} fill="#3a9a49" /><circle cy={-68} r={26} fill="#4fb65a" />
    <circle cx={-9} cy={-76} r={8} fill="#fff" opacity={0.18} />
  </g>
)
const Grass = ({ id, y = 3 }: { id: string; y?: number }) => (
  <B id={id}>{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${-300 + i * 40} ${y} q2 -9 -2 -13 q7 3 6 13 q1 -10 6 -14 q1 8 -2 14z`} fill="#3f9f4a" opacity={0.7} />)}</B>
)

/* ───────────── the 24 scenes ───────────── */
type BgId = 'park' | 'meadow' | 'sky' | 'pool' | 'snow' | 'road' | 'stage' | 'bedroom' | 'night' | 'bathroom' | 'living' | 'kitchen' | 'class'
export type VerbDef = {
  bg: BgId
  /** a body action of the companion to start from (jump, walk…); default idle */
  base?: string
  pose?: (c: Ctx) => void
  Back?: FC
  Front?: FC
  hold?: Hold
  wear?: string[]
  /** changes to the companion's drawing (a cape, a teddy in its arms, a book) */
  spec?: (s: BSpec) => BSpec
  /** a moment that reads well as a still picture */
  poster: number
  /** viewBox of the small picture */
  box: string
  /** how fast the world goes by (units/s in the companion's space) */
  move?: number
  /** zoom and horizontal shift on the big stage */
  k?: number
  x?: number
}

/* swim: a front crawl. The body lies in the water (root turned 90°), the head turns back up to look at us, the arms
   windmill through a full circle (over the water forwards, under it back), the legs flutter-kick. */
const swim: VerbDef = {
  bg: 'pool', move: 70, k: 1.3, poster: 0.62, box: '-150 -140 300 180',
  pose: ({ p, at }) => {
    const ph = (at / 1.3) % 1, bob = wave(at, 0.77)
    p.root = { x: -80, y: -22 + 3 * bob, r: 66 + 3 * wave(at, 0.77, 0.25) }
    p.shadow = { o: 0 }
    p.head = { r: -52 + 5 * bob }
    p.armL = { r: 360 * ph - 18 }; p.armL_low = { r: -14 }
    p.armR = { r: 360 * ((ph + 0.5) % 1) + 18 }; p.armR_low = { r: 14 }
    const f = wave(at, 2.4)
    p.legL = { r: 12 * f }; p.legL_low = { r: -10 - 8 * f }
    p.legR = { r: -12 * f }; p.legR_low = { r: 10 - 8 * f }
    p.mouth = { sx: 1, sy: 0.3 + 0.4 * Math.max(0, bob) }
    p.vWave = { x: -((at * 70) % 120) }
    p.vWave2 = { x: -((at * 50 + 30) % 120) }
    // a splash each time a hand goes into the water in front of the head
    const q = (((ph - 0.06) % 0.5) + 0.5) % 0.5, s = q / 0.22
    for (let i = 0; i < 3; i++) p[`vDrop${i + 1}`] = s < 1 ? { x: 62 + (i - 1) * (8 + s * 16), y: -50 - 34 * s * (1 - s) * (1.2 - 0.25 * Math.abs(i - 1)) * 4 / 1.2, o: 1 - s } : { o: 0 }
  },
  Front: () => (
    <>
      <g opacity={0.82}><B id="vWave"><path d={waveBand(-48, 5, 60, -360, 420, 46)} fill="#4cc0f0" /></B></g>
      <B id="vWave2"><path d={waveLine(-47, 5, 60, -360, 420)} fill="none" {...stroke('#e9fbff', 3.5)} /><path d={waveLine(-12, 3, 60, -360, 420)} fill="none" stroke="#9fe0ff" strokeWidth={3} strokeLinecap="round" opacity={0.7} /></B>
      <Drops id="vDrop" />
    </>
  ),
}

const jump: VerbDef = { bg: 'park', base: 'jump', poster: 0.72, box: '-95 -245 190 255' }

/* walk and run: going along to the right while the park goes by. The body faces us (the picture-book way), the legs
   step in the picture plane: a planted foot slides back at exactly the ground's speed (so it never skates), the other
   one swings forwards through the air; the arms swing against the legs. Run: longer, quicker strides, knees up, a
   lean, elbows bent and pumping, and a moment with both feet off the ground. */
type Gait = { P: number; A: number; duty: number; H: number; bob: number; arm: number; lean: number; run?: boolean }
const gaitSpeed = (g: Gait) => (2 * g.A) / (g.duty * g.P)
const ANKLE = G.hipY + 30 // the ankle's height when standing
function stride({ p, k, at }: Ctx, g: Gait) {
  const ph = (at / g.P) % 1
  const foot = (q: number) => {
    if (q < g.duty) return { u: g.A - (2 * g.A * q) / g.duty, y: 0, down: q }
    const s = (q - g.duty) / (1 - g.duty)
    return { u: -g.A + 2 * g.A * ease.inOut(s), y: -g.H * Math.sin(Math.PI * s), down: -1 }
  }
  const L = foot(ph), R = foot((ph + 0.5) % 1)
  // walking: highest over the planted foot; running: lowest there, highest in the flight between steps
  const c = Math.cos(4 * Math.PI * (ph - g.duty / 2))
  // the hips come down as far as the planted feet need (short cartoon legs, long strides)
  let drop = 0
  for (const [f, hx] of [[L, -3], [R, 3]] as const) if (f.down >= 0) drop = Math.max(drop, 30 - Math.sqrt(Math.max(0, 29.4 ** 2 - (f.u - hx) ** 2)))
  p.root = { y: drop + (g.run ? g.bob * (c - 1) : -g.bob * c), r: g.lean + (g.run ? 1.5 : 1) * Math.sin(2 * Math.PI * ph) }
  // both hips near the middle, so the legs scissor like a side view instead of crossing in an X
  k.leg(-1, [L.u - 1, ANKLE + L.y], { world: true, knee: -1, hip: -3 })
  k.leg(1, [R.u + 1, ANKLE + R.y], { world: true, knee: -1, hip: 3 })
  // arms against the legs, each staying on its own side: the arm going forwards bends up, the other hangs back
  const sw = Math.cos(2 * Math.PI * ph)
  for (const side of [-1, 1] as Side[]) {
    const f = -side * sw // 1 = this arm's forward swing
    if (g.run) k.arm(side, [side * (G.sx + 5) + 6 * f, G.sy + ARM * 0.6 - g.arm * f])
    else k.arm(side, [side * (G.sx + 8) + 4 * f, G.sy + ARM * 0.95 - g.arm * Math.max(0, f)])
  }
  p.body = { ...p.body, r: -0.6 * g.lean }
  p.head = { r: (g.run ? -3 : -1) + 2 * Math.sin(2 * Math.PI * ph + 1), y: 0 }
  p.eyes = { sy: p.eyes.sy ?? 1, x: 3 }
  p.mouth = { sx: 1, sy: g.run ? 0.55 + 0.25 * Math.abs(sw) : 0.35 }
  p.shadow = { sx: g.run ? 0.9 - 0.12 * (1 - c) / 2 : 1, o: 1 }
  // a puff of dust as each foot lands (running)
  if (g.run) for (const [id, f] of [['dustL', L], ['dustR', R]] as const) {
    const s = f.down < 0 ? 1 : f.down / g.duty
    p[id] = s < 1 ? { x: f.u - 8 * s, y: -4 * s, o: 1 - s, sx: 0.5 + 0.6 * s, sy: 0.5 + 0.6 * s } : { o: 0 }
  }
}
const WALK: Gait = { P: 0.8, A: 11, duty: 0.58, H: 13, bob: 1.2, arm: 12, lean: 3 }
const RUN: Gait = { P: 0.6, A: 19, duty: 0.4, H: 17, bob: 3, arm: 15, lean: 9, run: true }
const walk: VerbDef = { bg: 'park', move: gaitSpeed(WALK), poster: 0.12, box: '-95 -185 190 195', pose: (c) => stride(c, WALK) }
const run: VerbDef = { bg: 'park', move: gaitSpeed(RUN), poster: 0.1, box: '-95 -185 190 195', pose: (c) => stride(c, RUN) }

/* fly: a superhero cape on the companion's back, body flat in the air, arms reaching forwards, clouds rushing by */
const Cape = () => (
  <>
    <path d="M-33 -38 L3 -38 L10 22 L-40 22 Z" fill="#ff5d5d" {...stroke('#c23b32')} />
    <B id="tail2" x={-15} y={20}>
      <path d="M-25 0 L25 0 L36 44 L22 38 L12 48 L0 40 L-12 48 L-22 38 L-36 44 Z" fill="#ff5d5d" {...stroke('#c23b32')} />
      <path d="M-20 6 L20 6" stroke="#ffd34d" strokeWidth={4} strokeLinecap="round" />
    </B>
  </>
)
const fly: VerbDef = {
  bg: 'sky', move: 160, k: 1.25, poster: 0.4, box: '-170 -220 330 210',
  spec: (s) => ({ ...s, Tail: Cape }),
  pose: ({ p, k, at }) => {
    const b = wave(at, 0.5)
    p.root = { x: -70, y: -96 + 8 * b, r: 62 + 4 * wave(at, 0.5, 0.2) }
    p.shadow = { o: 0 }
    p.head = { r: -34 + 3 * b }
    // one fist out in front (the way she flies), the other arm back along the side
    k.arm(1, [46 + 2 * wave(at, 1.1), -104 + 3 * wave(at, 1.1, 0.3)], { stretch: 1.25 })
    k.arm(-1, [-34, -32 + 3 * wave(at, 1.1)])
    p.legL = { r: 4 + 7 * wave(at, 1.6) }; p.legL_low = { r: 14 }
    p.legR = { r: -4 + 7 * wave(at, 1.6, 0.5) }; p.legR_low = { r: -10 }
    p.tail = { r: 4 * wave(at, 2.6) }
    p.tail2 = { r: 10 * wave(at, 3.2), sx: 1 + 0.08 * wave(at, 3.2, 0.25) }
    p.eyes = { sy: 0.85 * (p.eyes.sy ?? 1) }
    p.mouth = { sx: 1, sy: 0.6 }
    for (let i = 0; i < 3; i++) {
      const s = ((at * 1.4 + i / 3) % 1)
      p[`vWind${i + 1}`] = { x: 40 - s * 320, y: -150 + i * 26, o: Math.sin(Math.PI * s) }
    }
    for (let i = 0; i < 3; i++) p[`vCloud${i + 1}`] = { x: 260 - ((at * (90 + i * 30) + i * 210) % 560) }
  },
  Back: () => (
    <>
      {[0, 1, 2].map((i) => (
        <B key={i} id={`vCloud${i + 1}`}>
          <g transform={`translate(0 ${[-190, -60, -20][i]}) scale(${[0.55, 0.45, 0.6][i]})`} fill="#fff" opacity={0.9}>
            <ellipse rx={48} ry={17} /><circle cx={-20} cy={-10} r={18} /><circle cx={8} cy={-18} r={23} /><circle cx={32} cy={-6} r={14} />
          </g>
        </B>
      ))}
      {[0, 1, 2].map((i) => <B key={i} id={`vWind${i + 1}`}><path d="M0 0 h46" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.85} /></B>)}
    </>
  ),
}

const dance: VerbDef = {
  bg: 'stage', base: 'dance', poster: 0.22, box: '-100 -200 200 210',
  pose: ({ p, at }) => floaters(p, at, 'vNote', 3, 0, -150, { dx: 60, h: 80, sway: 30, period: 2.4 }),
  Front: () => <Notes id="vNote" />,
}

/* sing a song: a microphone in one hand, the other arm swinging out, mouth opening on the beat, notes floating up */
const Mic = () => (
  <>
    <rect x={-4.5} y={-6} width={9} height={24} rx={4.5} fill="#4a5578" {...stroke('#232a44', 2.4)} />
    <circle cy={-14} r={10} fill="#c9d1e4" {...stroke('#6d7896', 2.6)} />
    <path d="M-7 -17 h14 M-8 -12 h16 M-4 -21.5 h8" stroke="#8a95b2" strokeWidth={1.6} />
    <circle cx={-3.5} cy={-17} r={2.6} fill="#fff" opacity={0.7} />
    <rect x={-6} y={-6} width={12} height={4} rx={2} fill="#ff6fa5" />
  </>
)
const sing: VerbDef = {
  bg: 'stage', poster: 0.32, box: '-110 -195 220 205',
  hold: { R: <Mic /> },
  pose: ({ p, k, at }) => {
    const beat = 0.5 + 0.5 * wave(at, 1.8), sw = wave(at, 0.9)
    p.root = { r: 3 * sw }
    k.squat(2 + 3 * beat)
    p.head = { r: 7 * wave(at, 0.9, -0.1), y: 1 }
    k.arm(1, [13, -96 + beat])
    k.grip(1, -28)
    k.arm(-1, [-50 + 8 * sw, -92 - 14 * sw])
    p.mouth = { sx: 1, sy: 0.25 + 0.85 * Math.abs(wave(at, 1.8)) }
    p.eyes = { sy: 0.55 }
    floaters(p, at, 'vNote', 3, 14, -140, { dx: 70, h: 70, sway: 10, period: 2.1 })
  },
  Front: () => <Notes id="vNote" />,
}

/* ski: crouched on two skis, poles in hand, leaning into the slope; snow sprays behind and the hill rushes past */
const Pole = () => (
  <>
    <path d="M0 -4 V50" stroke="#6d7896" strokeWidth={3.4} strokeLinecap="round" />
    <ellipse cy={42} rx={7} ry={2.4} fill="#3b9eff" stroke="#1f5fbd" strokeWidth={1.6} />
    <rect x={-3.5} y={-7} width={7} height={12} rx={3} fill="#ff6b6b" />
  </>
)
const Ski = ({ y, c, l }: { y: number; c: string; l: string }) => (
  <path d={`M-48 ${y} h92 q12 0 14 -10 q4 2 2 6 q-4 10 -16 10 h-92 q-4 0 -4 -3 q0 -3 4 -3z`} fill={c} {...stroke(l, 2.6)} />
)
const ski: VerbDef = {
  bg: 'snow', move: 150, k: 1.25, poster: 0.45, box: '-115 -190 230 200', wear: ['clo_coat', 'clo_scarf', 'clo_boots'],
  hold: { L: <Pole />, R: <Pole /> },
  pose: ({ p, k, at }) => {
    const b = wave(at, 0.6)
    p.root = {}
    // knees a little bent (not sitting on the skis), the poles held out to the sides and trailing behind
    k.squat(3 + 2.5 * b)
    p.root!.r = 7 + 3 * wave(at, 0.6, 0.25)
    p.shadow = { o: 0 }
    const push = wave(at, 0.6, 0.1)
    k.arm(-1, [-42, -64 + 3 * push]); k.grip(-1, 30 + 6 * push)
    k.arm(1, [38, -62 + 3 * push]); k.grip(1, 24 + 6 * push)
    p.head = { r: -4, y: 2 }
    p.mouth = { sx: 1, sy: 0.55 }
    p.vTrack = { x: -((at * 150) % 80) }
    floaters(p, at, 'vSnow', 4, -56, -4, { dx: -60, h: 22, sway: 4, period: 0.9, size: 1.1 })
  },
  Back: () => (
    <>
      <B id="vTrack">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-320 + i * 80} 6 h40`} stroke="#c9def2" strokeWidth={3} strokeLinecap="round" />)}</B>
      <Puffs id="vSnow" n={4} />
      <Ski y={-2} c="#ff6b6b" l="#c23b32" />
    </>
  ),
  Front: () => <g transform="translate(6 5)"><Ski y={0} c="#3b9eff" l="#1f5fbd" /></g>,
}

/* sleep: tucked up in bed, breathing slowly under the blanket, Zs floating up */
const ZED = 'M-7 -7 h14 l-14 14 h14'
const Bed = () => (
  <>
    <rect x={-168} y={-150} width={22} height={150} rx={9} fill="#b9743a" {...stroke('#7a4520')} />
    <path d="M-160 -132 q0 -26 26 -26 h0 q8 0 8 8 v80 h-34z" fill="#d18a48" {...stroke('#7a4520')} />
    <rect x={150} y={-78} width={18} height={78} rx={8} fill="#b9743a" {...stroke('#7a4520')} />
    <rect x={-150} y={-56} width={304} height={30} rx={10} fill="#fff" {...stroke('#c3d2e6')} />
    <rect x={-152} y={-28} width={310} height={14} rx={6} fill="#d18a48" {...stroke('#7a4520')} />
    <rect x={-150} y={-16} width={12} height={16} rx={4} fill="#7a4520" /><rect x={142} y={-16} width={12} height={16} rx={4} fill="#7a4520" />
    <ellipse cx={-92} cy={-66} rx={46} ry={17} fill="#fff6e0" {...stroke('#e0c38a')} />
    <Shine cx={-104} cy={-74} rx={16} ry={4} r={-6} />
  </>
)
const Blanket = () => (
  <B id="vBlanket" x={60} y={-30}>
    <path d={blob([[-90, -2], [-86, -50], [-50, -64], [0, -60], [50, -66], [92, -52], [100, -6], [100, 22], [-92, 22]])} fill="#8fc9ff" {...stroke('#4f8fd6')} />
    <path d="M-88 -34 q90 -18 186 -6" fill="none" stroke="#fff" strokeWidth={5} opacity={0.65} strokeLinecap="round" />
    {[[-50, -20], [-10, 4], [30, -26], [70, 0], [10, -42], [-60, 8]].map(([x, y]) => <path key={`${x}${y}`} d="M0 -6 l1.8 3.8 4.2 .6 -3 2.900 .7 4.100 -3.700 -2 -3.700 2 .7 -4.100 -3 -2.900 4.200 -.6z" transform={`translate(${x} ${y})`} fill="#ffe27a" />)}
    <path d="M-92 -38 q6 -26 50 -28 l4 14 q-40 2 -50 24z" fill="#c7e4ff" {...stroke('#4f8fd6', 3)} />
  </B>
)
const sleep: VerbDef = {
  bg: 'night', poster: 1.2, k: 1.25, box: '-175 -175 350 180',
  pose: ({ p, at }) => {
    const br = wave(at, 0.25)
    p.root = { x: 72, y: -84, r: -90 }
    p.shadow = { o: 0 }
    p.head = { r: 66, y: 0 }
    p.eyes = { sy: 0.1 }
    p.mouth = { sx: 0.6, sy: 0.25 + 0.15 * br }
    p.body = { sy: 1 + 0.03 * br }
    p.armL = { r: 6 }; p.armR = { r: -6 }
    p.vBlanket = { sy: 1 + 0.025 * br, y: -1.2 * br }
    for (let i = 0; i < 3; i++) {
      const s = (at / 2.6 + i / 3) % 1
      p[`vZ${i + 1}`] = { x: -60 + s * 40 + 4 * Math.sin(s * 7 + i), y: -120 - s * 60, sx: 0.6 + s * 0.8, sy: 0.6 + s * 0.8, o: Math.sin(Math.PI * s) }
    }
  },
  Back: Bed,
  Front: () => (
    <>
      <Blanket />
      {[1, 2, 3].map((i) => (
        <B key={i} id={`vZ${i}`}>
          <path d={ZED} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <path d={ZED} fill="none" stroke="#6c7ae0" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
        </B>
      ))}
    </>
  ),
}

/* hug: a big squeeze of the teddy, swaying, eyes shut tight, hearts floating up */
const hug: VerbDef = {
  bg: 'living', poster: 0.5, box: '-100 -200 200 210',
  spec: (s) => ({ ...s, Deco: () => <B id="vTeddy" y={-60}><g transform="scale(0.58)"><Thing id="toy_teddy" /></g></B> }),
  pose: ({ p, k, at }) => {
    const sw = wave(at, 0.45), sq = 0.5 + 0.5 * wave(at, 0.9)
    p.root = { r: 5 * sw }
    p.head = { r: 9 * sw + 5, y: 2 }
    k.arm(-1, [9 + 3 * sq, -60])
    k.arm(1, [-9 - 3 * sq, -53])
    p.vTeddy = { sx: 1 + 0.06 * sq, sy: 1 - 0.05 * sq, r: -4 * sw }
    p.eyes = { sy: 0.14 }
    p.mouth = { sx: 0.9, sy: 0.35 }
    floaters(p, at, 'vHeart', 3, 0, -170, { dx: 0, h: 60, sway: 34, period: 2.6 })
  },
  Front: () => <Hearts id="vHeart" />,
}

/* ride a bike: feet on the turning pedals (leg IK), hands on the handlebar, wheels rolling at the speed the ground goes by */
const CRANK: P2 = [-3, -20]
const Bike = () => (
  <>
    <Wheel id="vWb" x={-46} y={-20} r={20} />
    <Wheel id="vWf" x={44} y={-20} r={20} />
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-46 -20 L-3 -20 L-8 -44 Z M-3 -20 L28 -42 L-7 -40" stroke="#c9405f" strokeWidth={9} />
      <path d="M-46 -20 L-3 -20 L-8 -44 Z M-3 -20 L28 -42 L-7 -40" stroke="#ff6b8b" strokeWidth={5} />
      <path d="M44 -20 L30 -48 L26 -62" stroke="#c9405f" strokeWidth={8} /><path d="M44 -20 L30 -48 L26 -62" stroke="#ff6b8b" strokeWidth={4.5} />
      <path d="M16 -64 Q26 -66 36 -70" stroke="#4a5578" strokeWidth={5} />
    </g>
    <path d="M-20 -46 q12 -6 24 0 q2 5 -4 6 h-18 q-5 -1 -2 -6z" fill="#3d4663" {...stroke('#232a44', 2.4)} />
    <g transform="translate(40 -60)"><path d="M-4 0 h22 l-3 16 h-16z" fill="#f4b860" {...stroke('#a8641c', 2.4)} /><circle cx={3} cy={-2} r={4} fill="#ff7ab0" /><circle cx={11} cy={-3} r={4} fill="#ffd34d" /></g>
    <circle cx={CRANK[0]} cy={CRANK[1]} r={6.5} fill="#ffd34d" {...stroke('#c98a1a', 2.4)} />
    <B id="vCrank" x={CRANK[0]} y={CRANK[1]}>
      <path d="M0 0 L7 0" stroke="#4a5578" strokeWidth={3.5} strokeLinecap="round" />
      <B id="vPedR" x={7}><rect x={-5} y={-2} width={10} height={4} rx={2} fill="#232a44" /></B>
    </B>
  </>
)
const bike: VerbDef = {
  bg: 'road', move: 138, k: 1.35, poster: 0.3, box: '-80 -185 150 195',
  pose: ({ p, k, at }) => {
    const th = at * 1.1 * 360
    p.root = { x: -10, y: -9, r: 10 + 1.5 * wave(at, 2.2) }
    p.shadow = { o: 0 }
    const c = Math.cos(th * D2R) * 7, s = Math.sin(th * D2R) * 7
    k.leg(1, [CRANK[0] + c, CRANK[1] + s - 4], { world: true, knee: -1 })
    k.leg(-1, [CRANK[0] - c, CRANK[1] - s - 4], { world: true, knee: -1 })
    k.arm(-1, [20, -67], { world: true, stretch: 1.3 })
    k.arm(1, [31, -70], { world: true, stretch: 1.3 })
    p.head = { r: -6 + 2 * wave(at, 1.1), y: 1 }
    p.eyes = { sy: p.eyes.sy ?? 1, x: 2 }
    p.mouth = { sx: 1, sy: 0.55 }
    p.vWb = { r: th }; p.vWf = { r: th }
    p.vCrank = { r: th }; p.vPedR = { r: -th }; p.vPedL = { r: -th }
    p.vGrass = { x: -((at * 138) % 40) }
  },
  Back: Bike,
  Front: () => (
    <>
      <B id="vCrankL" x={CRANK[0]} y={CRANK[1]} />
      <Grass id="vGrass" />
    </>
  ),
}

/* catch a ball: it flies in on an arc, the hands close round it, a proud lift, then a toss up and away */
const BALL0: P2 = [-240, -230], BALLC: P2 = [0, -66]
const catchBall: VerbDef = {
  bg: 'park', poster: 1.6, box: '-110 -205 220 215', k: 1.3,
  pose: ({ p, k, at }) => {
    const c = at % 3
    const fly = seg(c, 0, 1)
    let ball: P2, spin = 0
    // arms open wide and ready, reaching towards the ball as it comes, closing round it
    const ready: [P2, P2] = [[-44, -92], [42, -98]]
    let hands = ready
    const lift = ease.inOut(seg(c, 1.3, 1.7)) - ease.inOut(seg(c, 2.0, 2.25))
    if (c < 1) {
      ball = [lerp(BALL0[0], BALLC[0], fly), lerp(BALL0[1], BALLC[1], fly) - 120 * 4 * fly * (1 - fly)]
      spin = 720 * fly
      const close = ease.inOut(seg(c, 0.72, 1))
      const reachL = bell(c, 0.4, 0.9) * 6
      hands = [[lerp(-44 - reachL, -19, close), lerp(-92 - reachL, -66, close)], [lerp(42, 19, close), lerp(-98, -66, close)]]
    } else if (c < 2.25) {
      ball = [0, BALLC[1] - 10 * lift]
      hands = [[-19, ball[1]], [19, ball[1]]]
    } else {
      // a one-handed toss up and away to the right, beside the head (never across the face); the other hand drops
      const up = ease.out(seg(c, 2.25, 2.45))
      const out = seg(c, 2.42, 2.9)
      const back = ease.inOut(seg(c, 2.55, 3))
      const hx = lerp(19, 44, up), hy = lerp(BALLC[1], -112, up)
      const r: P2 = [lerp(hx, ready[1][0], back), lerp(hy, ready[1][1], back)]
      const l: P2 = [lerp(lerp(-19, -34, up), ready[0][0], back), lerp(lerp(BALLC[1], -56, up), ready[0][1], back)]
      hands = [l, r]
      ball = out > 0 ? [lerp(hx - 6, 240, out), lerp(hy - 12, -300, out) - 50 * 4 * out * (1 - out)] : [hx - 6, hy - 12]
      spin = 540 * out
    }
    p.root = {}
    const bump = bell(c, 1, 1.35)
    k.squat(2 + 7 * bump)
    k.arm(-1, hands[0]); k.arm(1, hands[1])
    p.vBall = { x: ball[0], y: ball[1], r: spin, sx: c > 1 && c < 1.12 ? 1.12 : 1, sy: c > 1 && c < 1.12 ? 0.88 : 1 }
    const happy = seg(c, 1.05, 1.2) - seg(c, 2.1, 2.2)
    p.mouth = { sx: 1, sy: 0.25 + 0.7 * happy + (c < 1 ? 0.3 * fly : 0) }
    p.eyes = { sy: happy > 0.5 ? 0.6 : (p.eyes.sy ?? 1), x: c < 1 ? -3 * (1 - fly) : 0, y: c < 1 ? -2 * (1 - fly) : 0 }
    p.head = { r: c < 1 ? -6 * (1 - fly) : 3 * wave(at, 1.5) * happy, y: 0 }
  },
  Front: () => <B id="vBall"><g transform="scale(0.36)"><Thing id="toy_ball" /></g></B>,
}

/* climb a tree: seen from behind, one hand reaches up while the other knee comes up, then both hands pull and the
   trunk goes down past the child (the climb is the pull, nothing slides) */
const BARK = 240
const TreeTrunk = () => (
  <>
    <B id="vBark">
      {[-2, -1, 0, 1].map((t) => (
        <g key={t} transform={`translate(0 ${t * BARK})`}>
          <rect x={-46} y={0} width={92} height={BARK + 2} fill="#a9743f" />
          <rect x={18} y={0} width={14} height={BARK + 2} fill="#000" opacity={0.1} />
          <path d="M-18 40 q6 -12 12 0 M14 120 q8 -14 14 0 M-30 170 q4 -8 10 0 M-6 210 q6 -10 12 0" fill="none" stroke="#7a4f27" strokeWidth={3.5} strokeLinecap="round" />
          <ellipse cx={-14} cy={92} rx={7} ry={9} fill="#7a4f27" />
          <g transform="translate(46 60)">
            <path d="M0 0 q30 -6 44 -28" stroke="#8a5a2f" strokeWidth={11} strokeLinecap="round" fill="none" />
            <circle cx={46} cy={-40} r={22} fill="#3a9a49" /><circle cx={66} cy={-30} r={16} fill="#4fb65a" /><circle cx={34} cy={-26} r={14} fill="#4fb65a" />
          </g>
          <g transform="translate(-46 180) scale(-1 1)">
            <path d="M0 0 q30 -6 44 -28" stroke="#8a5a2f" strokeWidth={11} strokeLinecap="round" fill="none" />
            <circle cx={46} cy={-40} r={22} fill="#3a9a49" /><circle cx={66} cy={-30} r={16} fill="#4fb65a" /><circle cx={34} cy={-26} r={14} fill="#4fb65a" />
            <circle cx={50} cy={-46} r={4} fill="#ff6b6b" /><circle cx={62} cy={-32} r={4} fill="#ff6b6b" />
          </g>
        </g>
      ))}
    </B>
    <path d="M-46 -480 V240 M46 -480 V240" stroke="#7a4f27" strokeWidth={4} />
  </>
)
const climb: VerbDef = {
  bg: 'sky', k: 1.2, poster: 0.35, box: '-100 -205 200 230',
  pose: ({ p, k, at }) => {
    const H = 0.85, n = Math.floor(at / H), h = (at % H) / H
    const s: Side = n % 2 ? 1 : -1
    const r = ease.inOut(seg(h, 0, 0.45)), pull = ease.inOut(seg(h, 0.5, 1))
    const D = 16, Yh = -100
    p.root = { y: 14, r: 2 * wave(at, 1 / (2 * H)) }
    p.shadow = { o: 0 }
    p.backHead = { o: 1 }; p.front = { o: 0 }
    const xs = 38 + 4 * bell(h, 0, 0.45)
    k.arm(s, [s * xs, lerp(Yh + 2 * D, Yh, r) + D * pull])
    k.arm(-s as Side, [-s * 38, Yh + D + D * pull])
    const lift = r * (1 - pull)
    k.leg(-s as Side, [-s * 17, -7.5 - 18 * lift])
    k.leg(s, [s * 15, -8])
    p.head = { r: 3 * wave(at, 0.6), y: 0 }
    p.vBark = { y: ((n + pull) * D) % BARK }
  },
  Back: TreeTrunk,
}

/* fly a kite: holding the spool up, tugging the string; the kite dances in the wind on its string */
const Spool = () => (
  <>
    <rect x={-4} y={-14} width={8} height={26} rx={3} fill="#f4b860" {...stroke('#a8641c', 2)} />
    <ellipse cy={-1} rx={9} ry={6} fill="#fff" {...stroke('#a8641c', 2)} />
  </>
)
const KITE_AT: P2 = [100, -250]
const kite: VerbDef = {
  bg: 'meadow', poster: 0.8, k: 1.15, x: -10, box: '-150 -320 310 330',
  hold: { R: <Spool /> },
  pose: ({ p, k, at }) => {
    const tug = wave(at, 0.7)
    p.root = { x: -80, r: -4 }
    p.shadow = { x: -80 }
    k.arm(1, [24, -94 + 5 * tug]); k.grip(1, 0)
    k.arm(-1, [8, -84 + 4 * tug])
    k.knee(1, 0.15 * Math.max(0, wave(at, 0.35)))
    p.eyes = { sy: p.eyes.sy ?? 1, x: 3, y: -2.5 }
    p.head = { r: 6, y: 0 }
    p.mouth = { sx: 1, sy: 0.6 }
    p.earL = { r: 10 + 8 * wave(at, 1.7) }; p.earR = { r: 14 + 8 * wave(at, 1.7, 0.3) }
    const kx = KITE_AT[0] + 18 * wave(at, 0.23), ky = KITE_AT[1] + 14 * wave(at, 0.31), kr = 12 * wave(at, 0.4)
    p.vKite = { x: kx, y: ky, r: kr }
    const a = kr * D2R, ax = kx + (1 * Math.cos(a) - 8 * Math.sin(a)), ay = ky + (1 * Math.sin(a) + 8 * Math.cos(a))
    const hand = k.world([24, -102 + 5 * tug])
    k.span('vString', hand, [ax, ay])
    for (let i = 0; i < 3; i++) p[`vWind${i + 1}`] = { x: 150 - ((at * 110 + i * 120) % 360), y: -200 + i * 50, o: 0.8 }
  },
  Back: () => <>{[0, 1, 2].map((i) => <B key={i} id={`vWind${i + 1}`}><path d="M0 0 q14 -8 28 0 t28 0" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.8} /></B>)}</>,
  Front: () => (
    <>
      <B id="vString"><path d="M0 0 V100" stroke="#6d7896" strokeWidth={1.6} /></B>
      <B id="vKite"><g transform="scale(0.75)"><Thing id="toy_kite" /></g></B>
    </>
  ),
}

/* drive a car: the companion behind the wheel (turning it with both hands), the car bobbing along, wheels rolling */
const CAR_W = 'M-68 -82 L-48 -154 H32 L64 -82 Z'
const carBody = `M-150 -26 V-70 Q-150 -84 -134 -86 L-96 -90 L-74 -158 Q-70 -170 -56 -170 H40 Q54 -170 62 -158 L94 -92 L144 -84 Q160 -80 160 -64 V-26 Q160 -14 148 -14 H-138 Q-150 -14 -150 -26 Z ${CAR_W}`
const Steering = () => (
  <B id="vSteer" y={-86}>
    <circle r={15} fill="none" stroke="#3d4663" strokeWidth={6} />
    <path d="M-13 0 H13 M0 0 V13" stroke="#3d4663" strokeWidth={4} strokeLinecap="round" />
    <circle r={4.5} fill="#ff6b6b" />
  </B>
)
const drive: VerbDef = {
  bg: 'road', move: 166, k: 1.05, poster: 0.5, x: 10, box: '-160 -190 330 200',
  pose: ({ p, k, at }) => {
    const bob = 1.4 * wave(at, 3), turn = 28 * wave(at, 0.4)
    p.root = { x: -8, y: 4 + bob }
    p.shadow = { o: 0 }
    const a = turn * D2R, c = Math.cos(a) * 14, s = Math.sin(a) * 14
    k.arm(-1, [-c, -86 - s]); k.arm(1, [c, -86 + s])
    p.vSteer = { x: -8, y: 4 + bob, r: turn }
    p.legL = { o: 0 }; p.legR = { o: 0 }
    p.head = { r: turn * 0.12, y: 0 }
    p.eyes = { sy: p.eyes.sy ?? 1, x: 2 }
    p.mouth = { sx: 1, sy: 0.45 + 0.25 * Math.abs(wave(at, 1.2)) }
    p.vCar = { y: bob }; p.vCarF = { y: bob }
    const th = at * 1.2 * 360
    p.vWb = { r: th }; p.vWf = { r: th }
    p.vRoad = { x: -((at * 166) % 80) }
    floaters(p, at, 'vSmoke', 3, -160, -24, { dx: -50, h: 20, sway: 4, period: 1.4, size: 0.9 })
  },
  Back: () => <B id="vCar"><path d={`${CAR_W}`} fill="#d4f0ff" opacity={0.75} /><rect x={-60} y={-150} width={26} height={60} rx={8} fill="#ff9a8f" /></B>,
  Front: () => (
    <>
      <B id="vRoad">{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${-400 + i * 80} 12 h40`} stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />)}</B>
      <Puffs id="vSmoke" c="#e5e9f2" />
      <B id="vCarF">
        <g transform="translate(0 0)">
          <path d={carBody} fillRule="evenodd" fill="#ff5d5d" {...stroke('#b8322b')} />
          <path d={CAR_W} fill="none" {...stroke('#b8322b')} />
          <path d="M-140 -56 H150" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.6} />
          <rect x={146} y={-74} width={14} height={12} rx={4} fill="#ffe27a" {...stroke('#d99a00', 2.4)} />
          <rect x={-150} y={-74} width={9} height={12} rx={3} fill="#ffb3a6" {...stroke('#b8322b', 2.4)} />
          <rect x={-8} y={-80} width={16} height={5} rx={2.5} fill="#b8322b" />
          <Shine cx={-30} cy={-160} rx={24} ry={4} r={0} />
          <path d="M-125 -14 a28 28 0 0 1 56 0 M75 -14 a28 28 0 0 1 56 0" fill="#7a1f1a" />
        </g>
        <Wheel id="vWb" x={-97} y={-16} r={22} rim="#e9edf6" />
        <Wheel id="vWf" x={103} y={-16} r={22} rim="#e9edf6" />
      </B>
      <Steering />
    </>
  ),
}

/* ride a unicycle: rocking to and fro to balance, the wheel rolling under (x = r·θ), arms out like wings */
const unicycle: VerbDef = {
  bg: 'park', poster: 0.9, k: 1.3, box: '-100 -195 200 205',
  pose: ({ p, k, at }) => {
    const th = 38 * Math.sin(2 * Math.PI * 0.42 * at), x = 22 * th * D2R
    const w = 6 * wave(at, 0.42, 0.25)
    p.root = { x, y: -8.5, r: w }
    p.shadow = { x, o: 0.7 }
    const c = Math.cos((th + 90) * D2R) * 7, s = Math.sin((th + 90) * D2R) * 7
    k.leg(-1, [x + c, -22 + s - 4], { world: true })
    k.leg(1, [x - c, -22 - s - 4], { world: true })
    p.armL = { r: 78 + 16 * wave(at, 0.84) }; p.armL_low = { r: -18 + 14 * wave(at, 0.84, 0.2) }
    p.armR = { r: -78 + 16 * wave(at, 0.84, 0.5) }; p.armR_low = { r: 18 + 14 * wave(at, 0.84, 0.7) }
    p.head = { r: -w * 0.8, y: 0 }
    p.mouth = { sx: 0.7, sy: 0.6 }
    p.vRoll = { x }
    p.vUw = { r: th }; p.vUc = { r: th }; p.vUp1 = { r: -th }; p.vUp2 = { r: -th }
    p.vUf = { r: w }
  },
  Back: () => (
    <B id="vRoll" y={-22}>
      <Wheel id="vUw" x={0} y={0} r={22} />
      <B id="vUf">
        <path d="M-3 0 V-22 M3 0 V-22" stroke="#3b9eff" strokeWidth={4.5} strokeLinecap="round" />
        <path d="M-15 -24 q15 -8 30 0 q0 5 -6 6 h-18 q-6 -1 -6 -6z" fill="#ff6b6b" {...stroke('#c23b32', 2.4)} />
      </B>
      <B id="vUc">
        <path d="M0 -7 V7" stroke="#4a5578" strokeWidth={3.5} strokeLinecap="round" />
        <B id="vUp1" y={-7}><rect x={-5} y={-2} width={10} height={4} rx={2} fill="#232a44" /></B>
        <B id="vUp2" y={7}><rect x={-5} y={-2} width={10} height={4} rx={2} fill="#232a44" /></B>
      </B>
    </B>
  ),
}

/* rollerblade: the skater's stride seen from the front, one foot pushing out sideways while the body rides the other */
const Blade = () => (
  <>
    <path d="M-11 8 h22 v13 q0 5 -5 5 h-12 q-5 0 -5 -5z" fill="#2fb3a0" {...stroke('#167567', 2.4)} />
    <path d="M-9 11 h18" stroke="#ffd34d" strokeWidth={3} strokeLinecap="round" />
    <rect x={-8} y={25} width={16} height={4} rx={2} fill="#4a5578" />
    <circle cy={31} r={4.6} fill="#ffd34d" {...stroke('#c98a1a', 1.8)} />
  </>
)
const rollerblade: VerbDef = {
  bg: 'park', poster: 0.3, k: 1.3, box: '-100 -190 200 205', move: 90,
  hold: { feet: <Blade /> },
  pose: ({ p, k, at }) => {
    const P = 1.3, n = Math.floor(at / (P / 2)), h = (at % (P / 2)) / (P / 2)
    const s: Side = n % 2 ? 1 : -1, push = bell(h, 0, 1)
    p.root = { x: s * 6 * push, r: s * 5 * push }
    k.squat(3 + 3 * push)
    // the pushing leg goes straight out to the side, the other one bends to carry the body
    k.leg(s, [s * (G.hx + 16 * push), -10.5 - 3 * push])
    const sw = wave(at, 1 / P)
    p.armL = { r: 40 + 30 * sw }; p.armL_low = { r: -16 }
    p.armR = { r: -40 + 30 * sw }; p.armR_low = { r: 16 }
    p.head = { r: s * 3 * push, y: 0 }
    p.mouth = { sx: 1, sy: 0.5 }
    for (let i = 0; i < 3; i++) {
      const q = (at * 1.6 + i / 3) % 1
      p[`vLine${i + 1}`] = { x: (i % 2 ? 1 : -1) * (70 + i * 8), y: -130 + q * 120, o: Math.sin(Math.PI * q) * 0.9 }
    }
  },
  Back: () => <>{[0, 1, 2].map((i) => <B key={i} id={`vLine${i + 1}`}><path d="M0 0 v26" stroke="#fff" strokeWidth={4} strokeLinecap="round" /></B>)}</>,
}

/* take a bath: deep in the bubbles, shampooing with both hands, foam on the head, a rubber duck bobbing */
const Duck = () => (
  <>
    <path d="M-16 4 q-2 -14 12 -14 q4 -12 14 -10 q10 2 8 14 q8 2 8 10 q-6 12 -26 12 q-14 0 -16 -12z" fill="#ffd34d" {...stroke('#d99a00', 2.6)} />
    <path d="M16 -10 l10 2 -9 5z" fill="#ff9a3c" {...stroke('#c9641a', 2)} />
    <circle cx={10} cy={-10} r={2.4} fill="#2a2236" />
  </>
)
const Foam = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" stroke="#cfe8f7" strokeWidth={2}>
    <circle cx={-14} r={12} /><circle cx={2} cy={-6} r={14} /><circle cx={18} cy={1} r={11} />
  </g>
)
const Tub = () => (
  <>
    <path d="M-132 -72 H132 Q138 -72 136 -64 L124 -24 Q118 -8 100 -8 H-100 Q-118 -8 -124 -24 L-136 -64 Q-138 -72 -132 -72z" fill="#fff" {...stroke('#9fb7d4')} />
    <rect x={-138} y={-80} width={276} height={14} rx={7} fill="#f2f7ff" {...stroke('#9fb7d4')} />
    <path d="M-110 -8 q-4 8 -12 8 M110 -8 q4 8 12 8" fill="none" {...stroke('#d99a00', 6)} />
    <Shine cx={-80} cy={-50} rx={30} ry={6} r={-4} />
    {[-110, -70, -30, 10, 50, 90, 120].map((x, i) => <Foam key={x} x={x} y={-84 - (i % 2) * 6} s={1 + (i % 3) * 0.15} />)}
  </>
)
const bath: VerbDef = {
  bg: 'bathroom', poster: 0.6, k: 1.25, box: '-145 -205 290 215',
  pose: ({ p, k, at }) => {
    const w = 2 * Math.PI * 1.4 * at
    p.root = { y: 2 }
    p.legL = { o: 0 }; p.legR = { o: 0 }
    p.shadow = { o: 0 }
    k.arm(-1, [-40 + 5 * Math.cos(w), -150 + 4 * Math.sin(w)], { stretch: 2 })
    k.arm(1, [40 + 5 * Math.cos(w + Math.PI), -150 + 4 * Math.sin(w + Math.PI)], { stretch: 2 })
    p.head = { r: 4 * wave(at, 0.7), y: 2 }
    p.eyes = { sy: 0.14 }
    p.mouth = { sx: 1, sy: 0.35 + 0.3 * Math.abs(wave(at, 1.2)) }
    p.vSuds = { x: 0, y: -2, r: 4 * wave(at, 0.7) }
    p.vDuck = { x: 82 + 6 * wave(at, 0.3), y: -96 + 3 * wave(at, 0.9), r: 6 * wave(at, 0.9, 0.2) }
    floaters(p, at, 'vBub', 4, 0, -180, { dx: 0, h: 90, sway: 70, period: 2.8 })
  },
  Front: () => (
    <>
      <B id="vSuds"><g transform="translate(0 -160)"><Foam x={-14} y={0} s={0.9} /><Foam x={14} y={-6} s={1} /><Foam x={-36} y={10} s={0.7} /><Foam x={36} y={8} s={0.7} /></g></B>
      <Tub />
      <B id="vDuck"><Duck /></B>
      <Bubbles id="vBub" />
    </>
  ),
}

/* watch TV: sitting on the sofa, remote in hand, laughing at the cartoon on the screen (Foxy dancing in it) */
function TvShow() {
  const uid = useId().replace(/:/g, '')
  const fox = CHARS.fox
  return (
    <g transform="translate(120 -70)">
      <rect x={-40} y={0} width={80} height={70} rx={6} fill="#b9743a" {...stroke('#7a4520')} />
      <path d="M-30 30 h60" stroke="#7a4520" strokeWidth={3} />
      <circle cx={-14} cy={16} r={3} fill="#7a4520" /><circle cx={14} cy={16} r={3} fill="#7a4520" />
      <path d="M-14 -4 l-14 -22 M14 -4 l14 -22" stroke="#4a5578" strokeWidth={3.5} strokeLinecap="round" />
      <rect x={-62} y={-96} width={124} height={92} rx={12} fill="#3d4663" {...stroke('#232a44')} />
      <clipPath id={`tv${uid}`}><rect x={-54} y={-88} width={108} height={76} rx={6} /></clipPath>
      <g clipPath={`url(#tv${uid})`}>
        <rect x={-54} y={-88} width={108} height={76} fill="#9fe0ff" />
        <rect x={-54} y={-34} width={108} height={22} fill="#8ddc73" />
        <g transform="translate(0 -24) scale(0.34)"><Rig animator={fox.animate} action="dance"><fox.Art /></Rig></g>
      </g>
      <path d="M-50 -84 l20 0 -26 26z" fill="#fff" opacity={0.25} />
    </g>
  )
}
const Remote = () => (
  <>
    <rect x={-5} y={-22} width={10} height={28} rx={4} fill="#4a5578" {...stroke('#232a44', 2)} />
    <circle cy={-16} r={2.4} fill="#ff6b6b" /><circle cx={-1.5} cy={-8} r={1.6} fill="#dfe6f3" /><circle cx={1.5} cy={-4} r={1.6} fill="#dfe6f3" />
  </>
)
const Sofa = () => (
  <>
    <rect x={-168} y={-150} width={196} height={100} rx={26} fill="#6fbf8f" {...stroke('#3d8a5e')} />
    <rect x={-176} y={-76} width={212} height={58} rx={16} fill="#7fd0a0" {...stroke('#3d8a5e')} />
    <rect x={-186} y={-104} width={30} height={92} rx={14} fill="#6fbf8f" {...stroke('#3d8a5e')} />
    <rect x={16} y={-104} width={30} height={92} rx={14} fill="#6fbf8f" {...stroke('#3d8a5e')} />
    <rect x={-170} y={-16} width={10} height={16} rx={4} fill="#7a4520" /><rect x={24} y={-16} width={10} height={16} rx={4} fill="#7a4520" />
    <Shine cx={-120} cy={-130} rx={30} ry={6} r={-4} />
  </>
)
const tv: VerbDef = {
  bg: 'living', poster: 1.1, k: 1.1, x: -10, box: '-195 -200 380 210',
  hold: { R: <Remote /> },
  pose: ({ p, k, at }) => {
    const c = at % 3.4
    const laugh = bell(c, 2.2, 3.2)
    p.root = { x: -70, y: -33 }
    p.shadow = { o: 0 }
    // sitting on the edge of the seat: the thighs come towards us (short), the shins hang down, the feet swing
    const kick = wave(at, 0.8)
    p.legL = { sy: 0.32, r: 4 }; p.legL_low = { sy: 1 / 0.32, r: -4 + 10 * kick }
    p.legR = { sy: 0.32, r: -4 }; p.legR_low = { sy: 1 / 0.32, r: 4 - 10 * kick }
    p.body = { sy: 0.95, sx: 1.04 }
    k.arm(-1, [-24, -40])
    k.arm(1, [42, -78 + 2 * wave(at, 0.5)]); k.grip(1, 80)
    p.head = { r: 6 + 6 * laugh * wave(at, 4), y: 2 - 2 * laugh }
    p.eyes = { sy: laugh > 0.3 ? 0.3 : (p.eyes.sy ?? 1), x: 3.5 }
    p.mouth = { sx: 1, sy: 0.2 + 0.9 * laugh * Math.abs(wave(at, 4)) }
    p.root!.y = (p.root!.y ?? 0) - 2 * laugh * Math.abs(wave(at, 4))
  },
  Back: () => <><Sofa /><TvShow /></>,
}

/* read a book: sitting on a beanbag, the book open in both hands, a page turning now and then, little stars of delight */
const Book = () => (
  <B id="vBook" y={-60}>
    <path d="M0 -20 q-18 -8 -36 -2 v40 q18 -6 36 2z" fill="#fff" {...stroke('#c3d2e6', 2.6)} />
    <path d="M0 -20 q18 -8 36 -2 v40 q-18 -6 -36 2z" fill="#fff" {...stroke('#c3d2e6', 2.6)} />
    <path d="M-30 -10 h22 M-30 -2 h22 M-30 6 h16 M8 -10 h22 M8 -2 h22 M8 6 h18" stroke="#b5c2d9" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M-38 22 q19 -6 38 2 q19 -8 38 -2 v4 q-19 -6 -38 2 q-19 -8 -38 -2z" fill="#3b9eff" {...stroke('#1f5fbd', 2.4)} />
    <B id="vPage"><path d="M0 -20 q18 -8 34 -2 v40 q-16 -6 -34 2z" fill="#fffbe9" {...stroke('#d9cfae', 2.2)} /></B>
  </B>
)
const read: VerbDef = {
  bg: 'bedroom', poster: 0.8, k: 1.3, box: '-115 -190 230 200',
  spec: (s) => ({ ...s, Deco: Book }),
  pose: ({ p, k, at }) => {
    const c = at % 3.6
    const flip = ease.inOut(seg(c, 2.6, 3.3))
    p.root = { y: -10 }
    k.squat(24)
    p.body = { sy: 0.95, sx: 1.04 }
    k.arm(-1, [-34, -54]); k.arm(1, [34, -54])
    p.vPage = { sx: Math.cos(Math.PI * flip), o: flip < 1 ? 1 : 0 }
    p.vBook = { r: 2 * wave(at, 0.3) }
    p.head = { r: 3 * wave(at, 0.25), y: 4 }
    p.eyes = { sy: (p.eyes.sy ?? 1) * 0.9, y: 2.5, x: flip > 0 && flip < 1 ? 2 : -1 + 2 * seg(c, 0.4, 2.4) }
    p.mouth = { sx: 0.8, sy: 0.25 }
    floaters(p, at, 'vStar', 3, 0, -170, { dx: 0, h: 50, sway: 50, period: 2.4 })
  },
  Back: () => <path d={blob([[-80, 0], [-92, -50], [-60, -96], [0, -104], [60, -96], [92, -50], [80, 0]])} fill="#ff9a8f" {...stroke('#d65f52')} />,
  Front: () => <Sparkles id="vStar" />,
}

/* clean my room: pushing a stick vacuum to and fro, leaning into it, the dust whooshing into the nozzle */
const clean: VerbDef = {
  bg: 'bedroom', poster: 0.4, k: 1.2, x: -10, box: '-100 -190 240 200',
  pose: ({ p, k, at }) => {
    const v = wave(at, 0.6), vx = 72 + 34 * v
    p.root = { x: -40, r: 6 + 2 * v }
    p.shadow = { x: -40 }
    k.knee(v > 0 ? 1 : -1, 0.12 * Math.abs(v))
    const handR: P2 = [16 + 0.35 * (vx - 72), -62], nz: P2 = [vx, -8]
    const dx = handR[0] - nz[0], dy = handR[1] - nz[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len
    const handL: P2 = [handR[0] + ux * 14, handR[1] + uy * 14]
    k.arm(1, handR, { world: true, stretch: 1.25 })
    k.arm(-1, handL, { world: true, stretch: 1.35 })
    k.span('vStick', nz, [handL[0] + ux * 10, handL[1] + uy * 10])
    p.vCup = { x: nz[0] + dx * 0.32, y: nz[1] + dy * 0.32, r: Math.atan2(-dx, dy) / D2R + 180 }
    p.vNozzle = { x: nz[0] }
    p.eyes = { sy: p.eyes.sy ?? 1, x: 3, y: 2 }
    p.head = { r: 5, y: 1 }
    p.mouth = { sx: 0.8, sy: 0.3 + 0.2 * Math.abs(wave(at, 1.5)) }
    for (let i = 0; i < 4; i++) {
      const s = (at * 1.5 + i / 4) % 1
      p[`vDust${i + 1}`] = { x: vx + 40 - 36 * s + (i % 2) * 6, y: -6 - 10 * (i % 2) * (1 - s), o: 1 - s, sx: 1 - 0.6 * s, sy: 1 - 0.6 * s }
    }
  },
  Back: () => <g transform="translate(150 -22) scale(0.42)"><Thing id="toy_blocks" /></g>,
  Front: () => (
    <>
      {[0, 1, 2, 3].map((i) => <B key={i} id={`vDust${i + 1}`}><circle r={4.5} fill="#b5bccb" /><circle cx={3} cy={-2} r={3} fill="#c9cfdb" /></B>)}
      <B id="vStick"><rect x={-3.5} y={0} width={7} height={100} rx={3} fill="#c9d1e4" stroke="#6d7896" strokeWidth={1.6} /></B>
      <B id="vCup"><rect x={-8} y={-13} width={16} height={26} rx={6} fill="#a78bff" {...stroke('#6b4be0', 2.4)} /><rect x={-5} y={-8} width={10} height={10} rx={3} fill="#e8e0ff" /></B>
      <B id="vNozzle"><path d="M-22 -2 q0 -12 12 -12 h20 q12 0 12 12 v4 h-44z" fill="#ff7ab0" {...stroke('#cf3f7c', 2.6)} /><rect x={-24} y={0} width={48} height={5} rx={2.5} fill="#4a5578" /></B>
    </>
  ),
}

/* brush my teeth: the brush scrubs side to side across the open mouth, foam bubbles at the corners */
const Brush = () => (
  <>
    <rect x={-34} y={-3} width={40} height={6} rx={3} fill="#3b9eff" {...stroke('#1f5fbd', 2)} />
    <rect x={-34} y={-11} width={11} height={8} rx={2} fill="#fff" {...stroke('#9fb7d4', 1.6)} />
    <path d="M-33 -12 q5 -6 10 0" fill="#bff0ff" stroke="#fff" strokeWidth={2} />
  </>
)
const Cup = () => <><path d="M-8 -16 h16 l-2 22 h-12z" fill="#7fe0cf" {...stroke('#35b3a2', 2.4)} /><path d="M3 -18 l6 -10" stroke="#ff6b6b" strokeWidth={3.5} strokeLinecap="round" /></>
const brush: VerbDef = {
  bg: 'bathroom', poster: 0.3, k: 1.35, box: '-100 -190 200 200',
  hold: { R: <Brush />, L: <Cup /> },
  pose: ({ p, k, at }) => {
    const s = wave(at, 3)
    k.arm(1, [25 + 6 * s, -101]); k.grip(1, 0)
    k.arm(-1, [-36, -58]); k.grip(-1, 0)
    p.head = { r: 2 * s, y: 0 }
    p.mouth = { sx: 1.3, sy: 1.05 }
    p.smile = { o: 0 }
    p.eyes = { sy: 0.6 }
    for (let i = 0; i < 3; i++) {
      const q = (at * 1.2 + i / 3) % 1
      p[`vFoam${i + 1}`] = { x: (i - 1) * 16 + 4 * Math.sin(q * 6), y: -100 - 26 * q, o: 1 - q, sx: 0.6 + q * 0.6, sy: 0.6 + q * 0.6 }
    }
  },
  Front: () => <Bubbles id="vFoam" n={3} />,
}

/* wash my face: hands scoop water from the sink, splash it on the face and rub, then a shake: droplets fly */
const Sink = () => (
  <>
    <rect x={-22} y={-40} width={44} height={40} rx={8} fill="#fff" {...stroke('#9fb7d4')} />
    <path d="M-80 -64 H80 Q84 -64 82 -58 Q70 -30 40 -30 H-40 Q-70 -30 -82 -58 Q-84 -64 -80 -64z" fill="#fff" {...stroke('#9fb7d4')} />
    <rect x={-86} y={-70} width={172} height={10} rx={5} fill="#f2f7ff" {...stroke('#9fb7d4')} />
    <Shine cx={-46} cy={-50} rx={20} ry={4} r={-6} />
  </>
)
const Tap = () => (
  <>
    <path d="M52 -70 V-92 q0 -8 -8 -8 h-18" fill="none" stroke="#9aa5c4" strokeWidth={8} strokeLinecap="round" />
    <path d="M52 -70 V-92 q0 -8 -8 -8 h-18" fill="none" stroke="#dfe6f3" strokeWidth={4} strokeLinecap="round" />
    <B id="vStream" x={26} y={-96}><path d="M0 0 q3 14 -1 30 q2 8 0 12" fill="none" stroke="#7fd0ff" strokeWidth={5} strokeLinecap="round" opacity={0.8} /></B>
  </>
)
const wash: VerbDef = {
  bg: 'bathroom', poster: 1.3, k: 1.35, box: '-105 -195 210 205',
  pose: ({ p, k, at }) => {
    const c = at % 2.8
    const down = ease.inOut(seg(c, 0, 0.45)) - ease.inOut(seg(c, 0.55, 1.0))
    const rub = c > 1.0 && c < 2.2 ? 1 : 0
    const w = 2 * Math.PI * 1.6 * c
    const face: [P2, P2] = [[-20 + 3 * Math.cos(w) * rub, -112 + 3 * Math.sin(w) * rub], [20 - 3 * Math.cos(w) * rub, -112 + 3 * Math.sin(w + 1) * rub]]
    const basin: [P2, P2] = [[-10, -60], [10, -60]]
    const h = c < 1 ? (c < 0.5 ? down : 1 - ease.inOut(seg(c, 0.55, 1.0))) : 0
    const toFace = c < 0.5 ? 1 - ease.inOut(seg(c, 0, 0.45)) : c < 1 ? ease.inOut(seg(c, 0.55, 1.0)) : 1
    const mix = (a: P2, b: P2, s: number): P2 => [lerp(a[0], b[0], s), lerp(a[1], b[1], s)]
    k.arm(-1, mix(basin[0], face[0], toFace), { stretch: 1.3 })
    k.arm(1, mix(basin[1], face[1], toFace), { stretch: 1.3 })
    void h
    const shake = bell(c, 2.25, 2.8)
    p.head = { r: 9 * shake * wave(at, 5), y: 0 }
    p.eyes = { sy: c > 0.9 && c < 2.3 ? 0.12 : (p.eyes.sy ?? 1) }
    p.mouth = { sx: 0.8, sy: 0.2 + 0.5 * shake }
    p.vStream = { sx: 1 + 0.1 * wave(at, 6), r: 3 * wave(at, 3) }
    for (let i = 0; i < 5; i++) {
      const s = seg(c, 2.25 + i * 0.03, 2.8)
      const a = (-150 + i * 30) * D2R
      p[`vDrop${i + 1}`] = s > 0 && s < 1 ? { x: Math.cos(a) * (42 + 40 * s), y: -126 + Math.sin(a) * (42 + 40 * s) + 30 * s * s, o: 1 - s } : { o: 0 }
    }
  },
  Back: Tap,
  Front: () => <><Sink /><Drops id="vDrop" n={5} /></>,
}

/* comb my hair: a hairbrush in hand, long strokes down the side of the hair, the head tilting into each one,
   the pigtail bouncing, a sparkle after */
const HairBrush = () => (
  <>
    <rect x={-3.5} y={-24} width={7} height={26} rx={3.5} fill="#ff7ab0" {...stroke('#cf3f7c', 2.2)} />
    <ellipse cy={-34} rx={10} ry={13} fill="#ff7ab0" {...stroke('#cf3f7c', 2.4)} />
    <ellipse cy={-34} rx={6.5} ry={9} fill="#ffe0ee" />
    {[-3, 0, 3].flatMap((x) => [-40, -34, -28].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={1.3} fill="#cf3f7c" />))}
  </>
)
const comb: VerbDef = {
  bg: 'bathroom', poster: 0.5, k: 1.35, box: '-100 -200 200 210',
  hold: { R: <HairBrush /> },
  pose: ({ p, k, at }) => {
    const c = at % 1.3
    const down = ease.inOut(seg(c, 0, 0.75)), back = ease.inOut(seg(c, 0.8, 1.3))
    const s = down * (1 - back), lift = 4 * back * (1 - back)
    // the bristles stay on the hair: from the top of the head down the side, then lifted off and back up
    k.arm(1, [lerp(40, 50, s) + 6 * lift, lerp(-116, -100, s) - 6 * lift], { stretch: 1.2 })
    k.grip(1, lerp(-40, -8, s) - 10 * lift)
    k.arm(-1, [-34, -44])
    p.head = { r: 5 * s, y: 0 }
    p.eyes = { sy: 0.6 }
    p.mouth = { sx: 0.8, sy: 0.3 }
    p.earR = { r: 18 * bell(c, 0.4, 1.1) }
    p.earL = { r: -5 * bell(c, 0.4, 1.1) }
    const sp = seg(c, 0.7, 1.25)
    p.vSpark1 = { x: 30, y: -160, o: bell(sp, 0, 1), sx: 0.5 + sp, sy: 0.5 + sp }
    p.vSpark2 = { x: -40, y: -150, o: bell(sp, 0.2, 1), sx: 0.4 + sp * 0.8, sy: 0.4 + sp * 0.8 }
  },
  Front: () => <Sparkles id="vSpark" n={2} />,
}

/* ───────────── "Learn Verbs 2": 11 more scenes ───────────── */
const mix = (a: P2, b: P2, s: number): P2 => [lerp(a[0], b[0], s), lerp(a[1], b[1], s)]
const add = (a: P2, b: P2): P2 => [a[0] + b[0], a[1] + b[1]]
const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]]
/** where the point (x, y) of a thing drawn upright ends up when the thing is turned to `deg` (clockwise on screen) */
const turn = ([x, y]: P2, deg: number): P2 => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c] }
const smooth = (s: number) => s * s * (3 - 2 * s)
const FONT = "'Baloo 2', 'Nunito', sans-serif"

/* at the table (eat pizza, drink milk, take medicine) and at the toy piano: the child sits on a chair behind it. The
   table is drawn inside the companion (over the body and the hidden legs, under the head and the arms), so the hands
   really lie on it and lift things off it. */
const SEAT = -14
const MOUTH: P2 = [0, G.headY + SEAT + 22]
function seated(p: Pose) {
  p.root = { y: SEAT }
  p.legL = { o: 0 }; p.legR = { o: 0 }
  p.shadow = { o: 0 }
}
const Chair = () => (
  <>
    <ellipse cy={1} rx={108} ry={9} fill="#1b2a4a" opacity={0.13} />
    <rect x={-38} y={-114} width={9} height={114} rx={4} fill="#b9743a" {...stroke('#7a4520')} />
    <rect x={29} y={-114} width={9} height={114} rx={4} fill="#b9743a" {...stroke('#7a4520')} />
    <rect x={-41} y={-120} width={82} height={26} rx={11} fill="#d18a48" {...stroke('#7a4520')} />
    <Shine cx={-22} cy={-114} rx={12} ry={3} r={-4} />
  </>
)
const Table = ({ cloth = '#ff8fa3', line = '#d65f7a', children }: { cloth?: string; line?: string; children?: ReactNode }) => (
  <g transform={`translate(0 ${-SEAT})`}>
    <rect x={-90} y={-30} width={11} height={30} rx={4} fill="#b9743a" {...stroke('#7a4520')} />
    <rect x={79} y={-30} width={11} height={30} rx={4} fill="#b9743a" {...stroke('#7a4520')} />
    <path d={`M-106 -40 H106 V-19 ${'q-13.25 10 -26.5 0 '.repeat(8)}Z`} fill={cloth} {...stroke(line)} />
    <path d="M-93 -66 H93 L106 -40 H-106Z" fill="#fffaf0" {...stroke('#d9c3a0')} />
    <path d="M-88 -61 H-30" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.9} />
    {children}
  </g>
)

/* eat pizza: a slice from the pie on the table up to the mouth, a big bite (the point of the slice is gone), happy
   chewing, then the hand goes back to the pie for the next slice */
const PEP = '#e8574a'
const Pie = () => (
  <g transform="translate(-2 -53)">
    <ellipse rx={43} ry={11} fill="#fff" {...stroke('#b9c9de', 2.6)} />
    <ellipse rx={36} ry={8.8} fill="#e9a54a" {...stroke('#b9742a', 2.6)} />
    <ellipse rx={31} ry={7} fill="#ffd66b" />
    {[[-18, -2], [-6, 3], [-8, -4], [8, -3], [-22, 2.5], [20, -1.5], [3, 0]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={4} ry={1.7} fill={PEP} />)}
    {[[-13, 1], [14, -4.5], [-1, -5], [-28, -0.5]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={2} ry={0.9} fill="#3ccf7e" />)}
    <path d="M-34 0 H0 M-17 -7.6 L0 0 M17 -7.6 L0 0 M-17 7.6 L0 0" stroke="#d99a2a" strokeWidth={1.5} />
    <path d="M0 0 H37.5 A36 8.8 0 0 1 18 8.3Z" fill="#fff" stroke="#b9742a" strokeWidth={1.8} strokeLinejoin="round" />
  </g>
)
const SLICE_TIP: P2 = [0, -38]
const Slice = () => (
  <g transform="scale(1.3)">
    <path d="M-12.5 3 Q0 8 12.5 3 L5.4 -17 Q0 -14 -5.4 -17Z" fill="#ffd66b" {...stroke('#d99a2a', 2.2)} />
    <B id="vTip"><path d="M-5.4 -17 Q0 -14 5.4 -17 L0 -29.5Z" fill="#ffd66b" {...stroke('#d99a2a', 2.2)} /><circle cy={-20.5} r={2.3} fill={PEP} /></B>
    <path d="M-13.5 2 Q0 8 13.5 2 L14.5 6.5 Q0 13 -14.5 6.5Z" fill="#e9a54a" {...stroke('#b9742a', 2.2)} />
    <circle cx={-3.5} cy={-2} r={3.3} fill={PEP} /><circle cx={3} cy={-9} r={2.9} fill={PEP} />
    <circle cx={4.5} cy={-0.5} r={1.4} fill="#3ccf7e" /><circle cx={-2} cy={-11} r={1.3} fill="#3ccf7e" />
  </g>
)
const pizza: VerbDef = {
  bg: 'kitchen', poster: 0.84, k: 1.45, box: '-112 -200 224 206',
  hold: { R: <Slice /> },
  spec: (s) => ({ ...s, Deco: () => <Table><Pie /></Table> }),
  pose: ({ p, k, at }) => {
    const c = at % 3.6
    seated(p)
    const up = ease.inOut(seg(c, 0.15, 0.7)) - ease.inOut(seg(c, 1.35, 1.85))
    const dip = bell(c, 2.75, 3.55)
    const want = lerp(-16, -44, up) + 22 * dip
    const h = mix(mix([36, -78], sub(MOUTH, turn(SLICE_TIP, -44)), up), [24, -66], dip)
    k.arm(1, h, { world: true }); k.grip(1, want)
    k.arm(-1, [-50, -61], { world: true })
    p.vTip = { o: c > 0.93 && c < 3.15 ? 0 : 1 }
    const chew = c > 0.93 && c < 2.6
    const open = ease.out(seg(c, 0.4, 0.75)) * (c < 0.93 ? 1 : 0)
    p.mouth = chew ? { sx: 0.8 + 0.12 * wave(c, 2.6), sy: 0.16 + 0.24 * Math.abs(wave(c, 2.6)) } : { sx: 1, sy: 0.3 + 0.75 * open }
    p.head = { r: chew ? 2.5 * wave(c, 1.3) : -2 * up, y: chew ? 1.2 * Math.abs(wave(c, 2.6)) : 0 }
    p.eyes = { sy: c > 1.2 && c < 2.5 ? 0.42 : (p.eyes.sy ?? 1), y: dip > 0.3 || (up > 0 && c < 0.93) ? 2 : 0 }
    for (let i = 0; i < 3; i++) {
      const s = seg(c, 0.93 + i * 0.05, 1.5)
      p[`vCrumb${i + 1}`] = s > 0 && s < 1 ? { x: (i - 1) * (5 + 9 * s) + 3, y: MOUTH[1] + 6 + 44 * s * s, o: 1 - s * s } : { o: 0 }
    }
  },
  Back: Chair,
  Front: () => <>{[1, 2, 3].map((i) => <B key={i} id={`vCrumb${i}`}><circle r={2} fill="#e9a54a" /></B>)}</>,
}

/* drink milk: the carton tips and pours a glassful, the glass goes up to the mouth and empties, then a happy "ahh"
   with a milk moustache */
/** a glass held near its foot; the drink in it is a bone that shrinks as it is drunk */
const Glass = ({ c, line }: { c: string; line: string }) => (
  <>
    <path d="M-12.5 -24 L-9.6 9.5 Q0 13 9.6 9.5 L12.5 -24Z" fill="#f1f9ff" fillOpacity={0.7} />
    <B id="vDrink" y={9.5}><path d="M-11.4 -30 L-8.8 0 Q0 2.6 8.8 0 L11.4 -30Z" fill={c} stroke={line} strokeWidth={1.4} /></B>
    <path d="M-12.5 -24 L-9.6 9.5 Q0 13 9.6 9.5 L12.5 -24Z" fill="none" {...stroke('#7fa9d0', 2.6)} />
    <path d="M-7.5 -19 L-6 -4" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" opacity={0.85} />
  </>
)
const GLASS_LIP: P2 = [-10.5, -22], GLASS_FULL = 30, GLASS_FOOT = 9.5
const CARTON_SPOUT: P2 = [-3, -45]
const Carton = () => (
  <g transform="translate(-13 0)">
    <path d="M-14 -30 H14 V16 H-14Z" fill="#fff" {...stroke('#7fa9d0', 2.6)} />
    <path d="M-14 -30 L-7.5 -41 H7.5 L14 -30Z" fill="#dcecff" {...stroke('#7fa9d0', 2.6)} />
    <rect x={-9} y={-47} width={18} height={7} rx={2} fill="#5aa9ff" {...stroke('#2f6fc8', 2.2)} />
    <path d="M-14 -25 H14 V-8 H-14Z" fill="#5aa9ff" />
    <text y={-12.3} textAnchor="middle" fontFamily={FONT} fontSize={11.5} fontWeight={800} fill="#fff">MILK</text>
    <path d="M-14 -30 H14 V16 H-14Z" fill="none" {...stroke('#7fa9d0', 2.6)} />
    <path d="M-9 9 q3 -3 6 0 t6 0 t6 0" fill="none" stroke="#9cc8ff" strokeWidth={2} strokeLinecap="round" />
  </g>
)
const withStache = (s: BSpec): BSpec => ({
  ...s,
  Head: () => <><s.Head /><B id="vStache"><path d="M-10 17.5 Q-5 11.5 0 14.5 Q5 11.5 10 17.5 Q5 16 0 18 Q-5 16 -10 17.5Z" fill="#fff" stroke="#c9dcf0" strokeWidth={1.2} /></B></>,
})
const milk: VerbDef = {
  bg: 'kitchen', poster: 2.75, k: 1.45, box: '-112 -200 224 206',
  hold: { R: <Glass c="#fff" line="#c3d6ea" />, L: <Carton /> },
  spec: (s) => ({ ...withStache(s), Deco: () => <Table cloth="#7fc4ff" line="#3f8fd6" /> }),
  pose: ({ p, k, at }) => {
    const c = at % 4.6
    seated(p)
    // the carton: standing on the table, then tipped over the glass
    const pour = ease.inOut(seg(c, 0.1, 0.55)) - ease.inOut(seg(c, 1.25, 1.7))
    const cw = 55 * pour
    const ch = mix([-42, -66], sub([38, -83], turn(CARTON_SPOUT, 55)), pour)
    k.arm(-1, ch, { world: true }); k.grip(-1, cw)
    const fill = seg(c, 0.55, 1.25), drink = seg(c, 2.35, 3.3)
    const level = 0.16 + 0.66 * (fill - ease.inOut(drink))
    p.vDrink = { sy: level }
    // the glass: on the table, then its lip at the mouth, tipping more and more
    const lift = ease.inOut(seg(c, 1.8, 2.3)) - ease.inOut(seg(c, 3.35, 3.8))
    const tip = lift * (-26 - 32 * ease.inOut(drink))
    const rest: P2 = [40, -49 - GLASS_FOOT]
    const gh = mix(rest, sub(MOUTH, turn(GLASS_LIP, tip)), lift)
    k.arm(1, gh, { world: true }); k.grip(1, tip)
    const spout = add(ch, turn(CARTON_SPOUT, cw))
    if (pour > 0.93) k.span('vPour', spout, [spout[0] + 1, rest[1] + GLASS_FOOT - GLASS_FULL * level])
    p.vPour = { ...p.vPour, o: pour > 0.93 ? 1 : 0 }
    const ahh = seg(c, 3.5, 3.7) - seg(c, 4.3, 4.6)
    p.head = { r: -5 * lift * ease.inOut(drink) + 3 * ahh * wave(c, 1), y: -1.5 * lift }
    p.eyes = { sy: lift > 0.6 ? 0.14 : ahh > 0.5 ? 0.5 : (p.eyes.sy ?? 1), y: pour > 0.3 ? 2.5 : 0, x: pour > 0.3 ? 1.5 : 0 }
    p.mouth = { sx: 1, sy: 0.25 + 0.6 * ahh + 0.4 * seg(c, 2.05, 2.3) * (c < 3.4 ? 1 : 0) }
    p.vStache = { o: seg(c, 3.3, 3.4) - seg(c, 4.25, 4.6) }
  },
  Back: Chair,
  Front: () => <B id="vPour"><path d="M0 0 V100" stroke="#cfe6ff" strokeWidth={6} strokeLinecap="round" /><path d="M0 0 V100" stroke="#fff" strokeWidth={3.6} strokeLinecap="round" /></B>,
}

/* take medicine: a pill from the pack into the mouth, then a drink of water to wash it down, and feeling better */
const Pill = () => (
  <B id="vPill">
    <g transform="translate(0 -11) rotate(-25)">
      <rect x={-6.5} y={-3.6} width={13} height={7.2} rx={3.6} fill="#fff" {...stroke('#b8322b', 1.8)} />
      <path d="M0 -3.6 H2.9 A3.6 3.6 0 0 1 2.9 3.6 H0Z" fill="#ff6b6b" {...stroke('#b8322b', 1.8)} />
    </g>
  </B>
)
const Medicines = () => (
  <>
    <g transform="translate(-76 -58)">
      <rect x={-10} y={-27} width={20} height={27} rx={5} fill="#fff" {...stroke('#9fb7d4', 2.6)} />
      <rect x={-8} y={-34} width={16} height={8} rx={3} fill="#5aa9ff" {...stroke('#2f6fc8', 2.4)} />
      <rect x={-10} y={-19} width={20} height={13} fill="#ffe1e1" />
      <path d="M0 -17 V-8 M-4.5 -12.5 H4.5" stroke="#f0455a" strokeWidth={3.4} strokeLinecap="round" />
    </g>
    <g transform="translate(40 -52)">
      <path d="M-10 -8 H40 L46 7 H-6Z" fill="#dfe6f3" {...stroke('#8a95b2', 2.4)} />
      {[0, 1, 2, 3].flatMap((i) => [0, 1].map((j) => <ellipse key={`${i}${j}`} cx={-1 + i * 11 + j * 3.4} cy={-3.6 + j * 7} rx={3.9} ry={2.3} fill={i === 0 && j === 0 ? '#aab4cc' : (i + j) % 2 ? '#ff8a8a' : '#fff'} stroke="#b8322b" strokeWidth={1.1} />))}
    </g>
  </>
)
const GLASS_LIP_R: P2 = [10.5, -22]
const medicine: VerbDef = {
  bg: 'living', poster: 0.95, k: 1.45, box: '-112 -200 224 206',
  hold: { L: <Glass c="#bfe6ff" line="#8cc4ee" />, R: <Pill /> },
  spec: (s) => ({ ...s, Deco: () => <Table cloth="#8fd9b3" line="#3d9a6e"><Medicines /></Table> }),
  pose: ({ p, k, at }) => {
    const c = at % 4.4
    seated(p)
    // the pill: picked from the pack, up to the open mouth
    const pick = bell(c, 0, 0.4)
    const toMouth = ease.inOut(seg(c, 0.4, 0.95)) - ease.inOut(seg(c, 1.15, 1.6))
    const pw = -38 * toMouth
    const ph = mix([32, -63 + 4 * pick], sub(MOUTH, turn([0, -11], -38)), toMouth)
    k.arm(1, ph, { world: true }); k.grip(1, pw)
    p.vPill = { o: c > 0.2 && c < 1.06 ? 1 : 0 }
    // the glass of water: up, a long drink, down
    const lift = ease.inOut(seg(c, 1.3, 1.8)) - ease.inOut(seg(c, 2.8, 3.3))
    const drink = seg(c, 1.85, 2.75)
    const tip = lift * (24 + 26 * ease.inOut(drink))
    const gh = mix([-44, -49 - GLASS_FOOT], sub(MOUTH, turn(GLASS_LIP_R, tip)), lift)
    k.arm(-1, gh, { world: true }); k.grip(-1, tip)
    p.vDrink = { sy: 0.7 }
    const open = ease.out(seg(c, 0.6, 0.88)) * (c < 1.06 ? 1 : 0)
    const glad = seg(c, 3.3, 3.5) - seg(c, 4.1, 4.4)
    p.mouth = { sx: c > 1.06 && c < 1.6 ? 0.7 : 1, sy: c > 1.06 && c < 1.6 ? 0.12 : 0.25 + 0.75 * open + 0.5 * glad }
    p.head = { r: -4 * lift * ease.inOut(drink) + 4 * glad * wave(c, 1.2), y: -1.5 * lift }
    p.eyes = { sy: lift > 0.6 ? 0.14 : glad > 0.5 ? 0.5 : (p.eyes.sy ?? 1), y: c < 0.45 ? 2.5 : 0, x: c < 0.45 ? 2 : 0 }
    const sp = seg(c, 3.3, 4.3)
    p.vSpark1 = { x: 52, y: -168, o: bell(sp, 0, 1), sx: 0.6 + sp, sy: 0.6 + sp }
    p.vSpark2 = { x: -56, y: -150, o: bell(sp, 0.15, 1), sx: 0.5 + 0.8 * sp, sy: 0.5 + 0.8 * sp }
  },
  Back: Chair,
  Front: () => <Sparkles id="vSpark" n={2} />,
}

/* play the piano: sitting at a toy piano, the two hands press keys in turn (each key lights up under the hand and
   the hand hops to the next one), head nodding to the tune */
const KEYS = 9, KW = 15, KX0 = -(KEYS * KW) / 2
const keyX = (i: number) => KX0 + KW * i + KW / 2
const PIANO_C = '#ff7ab0', PIANO_L = '#cf3f7c'
const LitKey = ({ id, c }: { id: string; c: string }) => <B id={id}><rect x={-KW / 2} y={-62} width={KW} height={28} rx={2.5} fill={c} stroke="#b5c2d9" strokeWidth={1.4} /></B>
const Piano = () => (
  <g transform={`translate(0 ${-SEAT})`}>
    <rect x={-64} y={-12} width={12} height={12} rx={4} fill={PIANO_L} /><rect x={52} y={-12} width={12} height={12} rx={4} fill={PIANO_L} />
    <rect x={-76} y={-76} width={152} height={70} rx={10} fill={PIANO_C} {...stroke(PIANO_L)} />
    <path d="M-66 -20 H66" stroke="#ffb3d1" strokeWidth={4} strokeLinecap="round" />
    {[-44, 0, 44].map((x) => <path key={x} d={NOTE} fill="#fff" opacity={0.85} transform={`translate(${x - 3} -19) scale(0.8)`} />)}
    <rect x={KX0 - 3} y={-65} width={KEYS * KW + 6} height={34} rx={4} fill="#8a2c58" />
    {Array.from({ length: KEYS }, (_, i) => <rect key={i} x={KX0 + i * KW} y={-62} width={KW} height={28} rx={2.5} fill="#fff" stroke="#b5c2d9" strokeWidth={1.4} />)}
    <LitKey id="vKeyL" c="#ffe27a" /><LitKey id="vKeyR" c="#9fe0ff" />
    {[0, 1, 3, 4, 5, 7].map((i) => <rect key={i} x={KX0 + (i + 1) * KW - 4.5} y={-62} width={9} height={16} rx={2} fill="#3d4663" />)}
    <Shine cx={-52} cy={-71} rx={16} ry={2.6} r={0} />
  </g>
)
const TUNE_L = [2, 3, 1, 3], TUNE_R = [6, 5, 7, 5], BEAT = 0.32
const piano: VerbDef = {
  bg: 'living', poster: 0.1, k: 1.45, box: '-100 -200 200 206',
  spec: (s) => ({ ...s, Deco: Piano }),
  pose: ({ p, k, at }) => {
    seated(p)
    const hand = (side: Side, tune: number[], off: number) => {
      const b = at / (2 * BEAT) - off + 8, n = Math.floor(b), q = b - n
      const x0 = keyX(tune[n % 4]), x1 = keyX(tune[(n + 1) % 4])
      const down = ease.out(seg(q, 0, 0.14)) - seg(q, 0.42, 0.55)
      const hop = seg(q, 0.5, 1)
      k.arm(side, [lerp(x0, x1, ease.inOut(hop)), -62 + 9 * down - 7 * bell(hop, 0, 1)], { world: true })
      p[side < 0 ? 'vKeyL' : 'vKeyR'] = { x: x0, o: q < 0.5 ? 1 : 0 }
      return down
    }
    const dl = hand(-1, TUNE_L, 0), dr = hand(1, TUNE_R, 0.5)
    const sw = wave(at, 1 / (8 * BEAT))
    p.head = { r: 6 * sw, y: 1.5 * Math.max(dl, dr) }
    p.body = { ...p.body, r: 1.5 * sw }
    p.eyes = { sy: 0.7 * (p.eyes.sy ?? 1), y: 1.5 }
    p.mouth = { sx: 1, sy: 0.35 + 0.3 * Math.abs(wave(at, 1 / (4 * BEAT))) }
    p.earL = { r: 6 * dl }; p.earR = { r: -6 * dr }
    floaters(p, at, 'vNote', 3, 58, -92, { dx: 26, h: 86, sway: 12, period: 8 * BEAT })
    floaters(p, at + 0.5, 'vNoteB', 2, -62, -92, { dx: -22, h: 76, sway: 10, period: 8 * BEAT })
  },
  Back: Chair,
  Front: () => <><Notes id="vNote" /><Notes id="vNoteB" n={2} c={['#3ccf7e', '#ff9a3c']} /></>,
}

/* play the guitar: one hand strums down and up across the strings over the sound hole, the other holds the neck and
   slides between two chords; a little bounce and a song */
const GTR: P2 = [-7, -50], GTR_R = -24
const gtr = (pt: P2) => add(GTR, turn(pt, GTR_R))
const Guitar = () => (
  <>
    <path d="M-27 -40 Q-2 -66 17 -86" fill="none" {...stroke('#7a4520', 5.5)} />
    <path d="M-27 -40 Q-2 -66 17 -86" fill="none" stroke="#ffd34d" strokeWidth={1.6} strokeDasharray="1 6" strokeLinecap="round" />
    <B id="vGtr" x={GTR[0]} y={GTR[1]} r={GTR_R}>
      <rect x={20} y={-4.5} width={48} height={9} rx={2} fill="#8a5a2f" {...stroke('#5a3a1c', 2.4)} />
      {[30, 38, 46, 54, 62].map((x) => <path key={x} d={`M${x} -4.5 V4.5`} stroke="#e9d3a8" strokeWidth={1.4} />)}
      <path d="M66 -7 H80 Q85 -7 85 -2 V2 Q85 7 80 7 H66Z" fill="#5a3a1c" {...stroke('#3a2410', 2.4)} />
      {[[71, -9], [79, -9], [71, 9], [79, 9]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={2.3} fill="#dfe6f3" stroke="#6d7896" strokeWidth={1.2} />)}
      <path d={blob([[-33, 0], [-27, -18], [-10, -22], [3, -15], [14, -17], [25, -11], [28, 0], [25, 11], [14, 17], [3, 15], [-10, 22], [-27, 18]])} fill="#f4b860" {...stroke('#a8641c')} />
      <circle cx={6} r={7.5} fill="#7a4520" {...stroke('#a8641c', 2.2)} />
      <rect x={-21} y={-7} width={5.5} height={14} rx={2} fill="#7a4520" />
      <path d="M-18 -3.2 H82 M-18 0 H82 M-18 3.2 H82" stroke="#fffaf0" strokeWidth={0.9} />
      <Shine cx={-16} cy={-13} rx={9} ry={3} r={8} />
    </B>
  </>
)
const guitar: VerbDef = {
  bg: 'stage', poster: 0.34, k: 1.45, box: '-100 -198 200 208',
  spec: (s) => ({ ...s, Deco: Guitar }),
  pose: ({ p, k, at }) => {
    const sw = wave(at, 0.55), st = wave(at, 2.2)
    p.root = { r: 2.5 * sw }
    k.squat(1.5 + 2.5 * (0.5 + 0.5 * wave(at, 1.1, 0.25)))
    // the chord hand slides along the neck every two bars; the strumming hand crosses the strings
    const tri = (at * 0.275) % 1, ch = ease.inOut(seg(tri, 0.4, 0.5)) - ease.inOut(seg(tri, 0.9, 1))
    k.arm(1, add(gtr([lerp(50, 60, ch), 0]), [1, 2.5]))
    k.arm(-1, gtr([6 - 2 * Math.abs(st), 10 * st]))
    p.head = { r: 6 * sw, y: 1 }
    p.eyes = { sy: 0.72 * (p.eyes.sy ?? 1) }
    p.mouth = { sx: 1, sy: 0.3 + 0.55 * Math.abs(wave(at, 1.1)) }
    floaters(p, at, 'vNote', 3, 62, -112, { dx: 30, h: 80, sway: 10, period: 2.2 })
  },
  Front: () => <Notes id="vNote" />,
}

/* play baseball: a cap, the bat up and wiggling while the ball comes in, a big swing round (the bat points at us for
   a moment), crack, the ball flies away over the park */
const Bat = () => (
  <>
    <path d="M-2.7 8 V-14 Q-5.6 -34 -5.2 -46 Q-5 -54 0 -54 Q5 -54 5.2 -46 Q5.6 -34 2.7 -14 V8Z" fill="#e9b877" {...stroke('#a8641c', 2.4)} />
    <ellipse cy={9} rx={4.8} ry={2.8} fill="#c98a4a" {...stroke('#a8641c', 2.2)} />
    <path d="M-2.7 -3 h5.4 M-2.7 2 h5.4" stroke="#a8641c" strokeWidth={1.4} />
    <path d="M-2 -44 V-24" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.45} />
  </>
)
const BallCap = () => (
  <>
    <path d="M-40 -11 C-46 -64 46 -64 40 -11 Q0 -27 -40 -11Z" fill="#3b6fe0" {...stroke('#1f3f9a')} />
    <path d="M-37 -16 Q0 -31 37 -16 Q46 -6 35 -2 Q0 -17 -35 -2 Q-46 -6 -37 -16Z" fill="#2f57c0" {...stroke('#1f3f9a')} />
    <circle cy={-51} r={3.6} fill="#1f3f9a" />
    <circle cy={-35} r={7} fill="#fff" {...stroke('#1f3f9a', 2)} />
    <path d="M-3.5 -39.5 q3 4.5 0 9 M3.5 -39.5 q-3 4.5 0 9" fill="none" stroke="#f0455a" strokeWidth={1.4} />
    <Shine cx={-19} cy={-44} rx={9} ry={3.5} />
  </>
)
const BAT_A: P2 = [-26, -84], BAT_C: P2 = [0, -44], BAT_B: P2 = [27, -80]
function batAt(u: number, wig = 0) {
  const v = 1 - u
  const h: P2 = [v * v * BAT_A[0] + 2 * u * v * BAT_C[0] + u * u * BAT_B[0], v * v * BAT_A[1] + 2 * u * v * BAT_C[1] + u * u * BAT_B[1]]
  return { h, deg: -20 - 300 * u + wig, len: 1 - 0.5 * Math.sin(Math.PI * u) ** 2 }
}
const SW0 = 1.0, SW1 = 1.34, HIT_U = 0.82
const swingAt = (c: number) => (c < SW1 + 0.8 ? smooth(seg(c, SW0, SW1)) : 1 - ease.inOut(seg(c, SW1 + 0.8, 3)))
/** the moment the bat meets the ball */
const HIT_T = (() => { let a = SW0, b = SW1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (swingAt(m) < HIT_U) a = m; else b = m } return a })()
const batRoot = (u: number) => ({ x: lerp(-4, 5, u), y: 3, r: lerp(-5, 6, u) })
const HIT_AT: P2 = (() => {
  const b = batAt(HIT_U), r = batRoot(HIT_U), w = turn(add(b.h, turn([0, -40 * b.len], b.deg)), r.r)
  return [w[0] + r.x, w[1] + r.y]
})()
const baseball: VerbDef = {
  bg: 'park', poster: 0.93, k: 1.35, box: '-105 -205 215 215',
  hold: { L: <Bat /> },
  spec: (s) => ({ ...s, Head: () => <><s.Head /><BallCap /></> }),
  pose: ({ p, k, at }) => {
    const c = at % 3
    const u = swingAt(c), ready = c < SW0 ? 1 : 0
    const b = batAt(u, ready * 7 * wave(c, 1.6))
    const rt = batRoot(u)
    p.root = { ...rt, y: rt.y + ready * 1.2 * wave(c, 1.6, 0.2) }
    k.leg(-1, [-17, ANKLE], { world: true }); k.leg(1, [17, ANKLE], { world: true })
    k.arm(-1, b.h, { stretch: 1.3 }); k.grip(-1, b.deg)
    p.heldL = { ...p.heldL, sy: b.len }
    k.arm(1, add(b.h, turn([0, -10 * b.len], b.deg)), { stretch: 1.3 })
    // the ball: in from the right, off the bat, away
    const inb = seg(c, HIT_T - 0.8, HIT_T), out = seg(c, HIT_T, HIT_T + 0.7)
    const from: P2 = [250, -104]
    const ball: P2 = c < HIT_T ? [lerp(from[0], HIT_AT[0], inb), lerp(from[1], HIT_AT[1], inb) - 22 * 4 * inb * (1 - inb)] : [lerp(HIT_AT[0], 270, ease.out(out)), lerp(HIT_AT[1], -330, out)]
    p.vBall = { x: ball[0], y: ball[1], r: 900 * c, o: (inb > 0 && c < HIT_T) || (c >= HIT_T && out < 1) ? 1 : 0 }
    const pow = seg(c, HIT_T, HIT_T + 0.28)
    p.vHit = { x: HIT_AT[0], y: HIT_AT[1], sx: 0.5 + 1.1 * pow, sy: 0.5 + 1.1 * pow, r: 20 * pow, o: pow > 0 && pow < 1 ? 1 - pow * pow : 0 }
    const after = seg(c, HIT_T, HIT_T + 0.2) - seg(c, 2.1, 2.5)
    p.head = { r: -rt.r * 0.8 - 4 * after, y: 0 }
    p.eyes = { sy: after > 0.5 ? 0.8 : (p.eyes.sy ?? 1), x: 3.5, y: -3 * after }
    p.mouth = { sx: 1, sy: 0.22 + 0.7 * after }
    p.shadow = { sx: 1.25, o: 1 }
  },
  Front: () => (
    <>
      <B id="vBall"><circle r={6.5} fill="#fff" {...stroke('#9aa5c4', 2)} /><path d="M-3.5 -5 q3.5 5 0 10 M3.5 -5 q-3.5 5 0 10" fill="none" stroke="#f0455a" strokeWidth={1.3} /></B>
      <B id="vHit"><path d="M0 -17 L4 -6 L15 -9 L8 0 L15 9 L4 6 L0 17 L-4 6 L-15 9 L-8 0 L-15 -9 L-4 -6Z" fill="#ffd34d" stroke="#fff" strokeWidth={2.4} strokeLinejoin="round" /></B>
    </>
  ),
}

/* play golf: seen face-on. Eyes on the ball, the club back and up, down through the ball, round to the finish while
   the ball sails off to the flag; then a new ball on the tee */
const CLUB = 45
const Club = () => (
  <>
    <path d={`M0 6 V${-CLUB + 2}`} stroke="#6d7896" strokeWidth={4.6} strokeLinecap="round" />
    <path d={`M0 4 V${-CLUB + 3}`} stroke="#dfe6f3" strokeWidth={2} strokeLinecap="round" />
    <rect x={-2.8} y={-8} width={5.6} height={16} rx={2.6} fill="#3d4663" {...stroke('#232a44', 1.6)} />
    <path d={`M-3 ${-CLUB + 6} Q-4 ${-CLUB - 5} 5 ${-CLUB - 5} H12 Q18 ${-CLUB - 5} 18 ${-CLUB + 0.5} Q18 ${-CLUB + 6} 11 ${-CLUB + 6}Z`} fill="#dfe6f3" {...stroke('#6d7896', 2.4)} />
  </>
)
const TEE: P2 = [11, -4.5]
const golf: VerbDef = {
  bg: 'meadow', poster: 1.38, k: 1.35, x: -42, box: '-105 -200 215 212',
  hold: { R: <Club /> },
  pose: ({ p, k, at }) => {
    const c = at % 3.6
    const HIT = 1.66
    let u = 0
    if (c < 0.5) u = 0
    else if (c < 1.4) u = -ease.inOut(seg(c, 0.5, 1.3))
    else if (c < 1.92) u = -1 + 2 * smooth(seg(c, 1.4, 1.92))
    else u = 1 - ease.inOut(seg(c, 2.75, 3.5))
    const wag = c < 0.5 ? wave(c, 2) : 0
    p.root = { x: 2.5 * u, y: 3, r: 4 * u }
    k.leg(-1, [-16, ANKLE - (u > 0 ? 2.5 * u : 0)], { world: true }); k.leg(1, [16, ANKLE], { world: true })
    const a = 90 * u * D2R
    const h: P2 = [27 * Math.sin(a), -74 + 27 * Math.cos(a) - 2 * Math.abs(u)]
    const want = 180 - 135 * u + 5 * wag
    k.arm(1, h, { stretch: 1.3 }); k.grip(1, want)
    k.arm(-1, add(h, turn([0, -7.5], want)), { stretch: 1.3 })
    const fly = seg(c, HIT, HIT + 0.9), back = ease.outBack(seg(c, 3.0, 3.3))
    p.vBall = c < HIT ? { x: TEE[0], y: TEE[1], sx: 1, sy: 1, o: 1 }
      : fly < 1 ? { x: lerp(TEE[0], 300, ease.out(fly)), y: TEE[1] - 250 * ease.out(fly) + 40 * fly * fly, sx: 1 - 0.5 * fly, sy: 1 - 0.5 * fly, o: 1 }
        : { x: TEE[0], y: TEE[1], sx: back, sy: back, o: c > 3 ? 1 : 0 }
    const pow = seg(c, HIT, HIT + 0.25)
    for (let i = 0; i < 3; i++) p[`vTurf${i + 1}`] = pow > 0 && pow < 1 ? { x: TEE[0] - 4 + (i - 1) * 9 * pow + 6 * pow, y: -3 - 16 * pow * (1 - pow) * 4 * (0.6 + 0.2 * i), o: 1 - pow } : { o: 0 }
    const watch = seg(c, HIT, HIT + 0.25) - seg(c, 2.7, 3.0)
    p.head = { r: -3.2 * u + 3 * watch, y: 0 }
    p.eyes = { sy: p.eyes.sy ?? 1, x: lerp(1, 3.5, watch), y: lerp(3, -3, watch) }
    p.mouth = { sx: 1, sy: 0.2 + 0.7 * watch }
    p.shadow = { sx: 1.2, o: 1 }
  },
  Back: () => (
    <g transform="translate(196 -46) scale(0.62)">
      <ellipse cy={10} rx={58} ry={10} fill="#5fc86a" stroke="#3f9f4a" strokeWidth={2.4} />
      <ellipse cx={-2} cy={10} rx={7} ry={2.6} fill="#2c5c36" />
      <path d="M-2 10 V-52" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M-2 -52 L24 -43 L-2 -34Z" fill="#ff5d5d" {...stroke('#c23b32', 2.4)} />
    </g>
  ),
  Front: () => (
    <>
      <path d={`M${TEE[0]} ${TEE[1] + 4} v5`} stroke="#ff9a3c" strokeWidth={3} strokeLinecap="round" />
      {[1, 2, 3].map((i) => <B key={i} id={`vTurf${i}`}><path d="M-3 0 q3 -6 6 0z" fill="#3f9f4a" /></B>)}
      <B id="vBall"><circle r={4.6} fill="#fff" {...stroke('#9aa5c4', 1.8)} /><circle cx={-1.2} cy={-1.2} r={1} fill="#dfe6f3" /></B>
    </>
  ),
}

/* speak English: a wave of the hand and "Hel-lo!": the mouth says the two syllables as the speech bubble pops up */
const speak: VerbDef = {
  bg: 'class', poster: 0.62, k: 1.35, x: -28, box: '-88 -218 236 228',
  pose: ({ p, k, at }) => {
    const c = at % 2.6
    const say = seg(c, 0.15, 0.95)
    p.root = { r: -2 + 1.5 * wave(at, 0.385) }
    p.armL = { r: 100 }
    p.armL_low = { r: 30 - 26 * wave(at, 2.31) }
    k.arm(1, [30 + 3 * bell(c, 0.15, 0.95), -52 - 8 * bell(c, 0.15, 0.95)])
    p.head = { r: -4 + 3 * Math.sin(2 * Math.PI * say), y: -1.5 * bell(c, 0.15, 0.95) }
    p.mouth = { sx: 1, sy: say > 0 && say < 1 ? 0.15 + 0.85 * Math.abs(Math.sin(2 * Math.PI * say)) : 0.3 }
    const pop = ease.outBack(seg(c, 0.15, 0.45)), gone = seg(c, 2.0, 2.4)
    p.vSay = { sx: pop * (1 - 0.3 * gone), sy: pop * (1 - 0.3 * gone), r: 3 * wave(at, 0.77), o: c < 0.15 ? 0 : 1 - gone }
  },
  Front: () => (
    <B id="vSay" x={42} y={-150}>
      <g transform="translate(52 -32)">
        <path d="M-30 14 Q-44 28 -52 32 Q-34 30 -14 22Z" fill="#fff" {...stroke('#8fb5d6', 3)} />
        <ellipse rx={50} ry={25} fill="#fff" {...stroke('#8fb5d6', 3)} />
        <path d="M-29 15 Q-40 26 -46 29 Q-33 27 -17 21Z" fill="#fff" />
        <text y={9} textAnchor="middle" fontFamily={FONT} fontSize={27} fontWeight={800} fill="#e2571c">Hello!</text>
      </g>
    </B>
  ),
}

/* draw a picture: at the easel with a pencil. The pencil point really draws the lines of a little house one after
   another; then a step back, ta-da, and the colours come in */
const INK_C = '#3d4663'
const HOUSE: P2[][] = [
  [[20, -82], [20, -98], [44, -98], [44, -82], [20, -82]],
  [[16, -97], [32, -112], [48, -97]],
  [[29, -82], [29, -92], [35, -92], [35, -82]],
]
const PEN_HOME: P2 = [14, -74], PEN_SPEED = 62, PEN_HOP = 0.24
/** the pencil's path: [from, to, start, end, ink line (-1: pencil in the air)] */
const PEN: [P2, P2, number, number, number][] = (() => {
  const out: [P2, P2, number, number, number][] = []
  let t = 0.15, at: P2 = PEN_HOME, n = 0
  for (const line of HOUSE) {
    out.push([at, line[0], t, t + PEN_HOP, -1]); t += PEN_HOP
    for (let i = 1; i < line.length; i++) {
      const d = Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]) / PEN_SPEED
      out.push([line[i - 1], line[i], t, t + d, n++]); t += d
    }
    at = line[line.length - 1]
  }
  return out
})()
const PEN_END = PEN[PEN.length - 1][3], DRAW_T = PEN_END + 1.9
const INKS = PEN.filter((s) => s[4] >= 0).length
const PENCIL_TIP: P2 = [0, -25]
const Pencil = () => (
  <>
    <rect x={-2.8} y={-18} width={5.6} height={25} rx={1.5} fill="#ffd34d" {...stroke('#c98a1a', 1.8)} />
    <path d="M-2.8 -18 L0 -25 L2.8 -18Z" fill="#f4d9b0" {...stroke('#c98a1a', 1.4)} />
    <path d="M-1.1 -22.2 L0 -25 L1.1 -22.2Z" fill={INK_C} />
    <rect x={-2.8} y={5} width={5.6} height={4.5} rx={1.5} fill="#ff8fa3" {...stroke('#c98a1a', 1.4)} />
  </>
)
const Easel = () => (
  <>
    <path d="M36 -146 L40 -4" stroke="#8a5a2f" strokeWidth={6} strokeLinecap="round" />
    <path d="M36 -150 L8 0 M36 -150 L66 0" fill="none" {...stroke('#7a4520', 9)} />
    <path d="M36 -150 L8 0 M36 -150 L66 0" fill="none" {...stroke('#c98a4a', 5)} />
    <rect x={2} y={-72} width={70} height={8} rx={3} fill="#c98a4a" {...stroke('#7a4520', 2.6)} />
    <rect x={8} y={-134} width={58} height={62} rx={3} fill="#fff" {...stroke('#b9c9de', 2.6)} />
    <rect x={29} y={-139} width={16} height={8} rx={3} fill="#9aa5c4" {...stroke('#6d7896', 2)} />
    <B id="vPaint">
      <path d="M20 -98 H44 V-82 H20Z" fill="#ffe27a" /><path d="M16 -97 L32 -112 L48 -97Z" fill="#ff8a8a" /><path d="M29 -92 H35 V-82 H29Z" fill="#c98a4a" />
      <circle cx={55} cy={-122} r={5.5} fill="#ffd34d" />
      <path d="M12 -80 H62" stroke="#5fc86a" strokeWidth={3.4} strokeLinecap="round" />
    </B>
    {Array.from({ length: INKS }, (_, i) => <B key={i} id={`vInk${i}`}><path d="M0 0 V100" stroke={INK_C} strokeWidth={2.6} strokeLinecap="round" /></B>)}
  </>
)
const draw: VerbDef = {
  bg: 'bedroom', poster: 2.6, k: 1.4, x: 8, box: '-112 -198 200 208',
  hold: { R: <Pencil /> },
  pose: ({ p, k, at }) => {
    const c = at % DRAW_T
    const wipe = seg(c, DRAW_T - 0.3, DRAW_T), done = ease.inOut(seg(c, PEN_END, PEN_END + 0.4)) * (1 - wipe)
    let tip: P2 = PEN_HOME
    for (const [a, b, t0, t1, n] of PEN) {
      const s = seg(c, t0, t1)
      if (c >= t0) tip = mix(a, b, n < 0 ? ease.inOut(s) : s)
      if (n >= 0) {
        if (c >= t0) k.span(`vInk${n}`, a, mix(a, b, s))
        p[`vInk${n}`] = { ...p[`vInk${n}`], o: c >= t0 ? 1 - wipe : 0 }
      }
    }
    const lifted = PEN.some(([, , t0, t1, n]) => n < 0 && c >= t0 && c < t1) ? 1 : 0
    tip = mix(tip, PEN_HOME, ease.inOut(seg(c, PEN_END, PEN_END + 0.4)))
    const want = 52 - 6 * lifted - 20 * done
    p.root = { x: -38 + 0.12 * (tip[0] - 30) - 4 * done, r: 3.5 - 3.5 * done }
    p.shadow = { x: -38, o: 1 }
    k.leg(-1, [-50, ANKLE], { world: true }); k.leg(1, [-26, ANKLE], { world: true })
    k.arm(1, sub(tip, turn(PENCIL_TIP, want)), { world: true, stretch: 1.4 }); k.grip(1, want)
    k.arm(-1, mix([-66, -40], [-78, -78], done), { world: true })
    p.head = { r: lerp(7, -3, done) + 1.5 * done * wave(c, 1.5), y: 0 }
    p.eyes = { sy: done > 0.5 ? 0.6 : (p.eyes.sy ?? 1), x: 4 * (1 - done), y: lerp(-1 + (tip[1] + 97) * 0.08, 0, done) }
    p.mouth = { sx: lerp(0.6, 1, done), sy: 0.22 + 0.6 * done }
    p.vPaint = { o: seg(c, PEN_END + 0.25, PEN_END + 0.7) * (1 - wipe) }
    const sp = seg(c, PEN_END + 0.3, PEN_END + 1.4)
    p.vStar1 = { x: 4, y: -140, o: bell(sp, 0, 1), sx: 0.5 + sp, sy: 0.5 + sp }
    p.vStar2 = { x: 76, y: -118, o: bell(sp, 0.15, 1), sx: 0.4 + 0.9 * sp, sy: 0.4 + 0.9 * sp }
    p.vStar3 = { x: 70, y: -150, o: bell(sp, 0.3, 1), sx: 0.4 + 0.7 * sp, sy: 0.4 + 0.7 * sp }
  },
  Back: Easel,
  Front: () => <Sparkles id="vStar" />,
}

/* take a picture: the camera comes up to the face in both hands, click, flash, click, flash, then down again with a
   big smile as the photo pops out */
const CAM_Y = -9
const Camera = () => (
  <B id="vCam" y={CAM_Y}>
    <rect x={-6.5} y={-18} width={13} height={7} rx={2.5} fill="#fff7d6" {...stroke('#c98a1a', 2)} />
    <B id="vShut" x={15} y={-13}><rect x={-4.5} y={-3.5} width={9} height={5} rx={2} fill="#ff6b6b" {...stroke('#b8322b', 1.6)} /></B>
    <rect x={-23} y={-13} width={46} height={27} rx={7} fill="#5a6791" {...stroke('#232a44')} />
    <path d="M-21.5 -5 H21.5 V4 H-21.5Z" fill="#3d4663" />
    <circle r={10.5} fill="#232a44" stroke="#dfe6f3" strokeWidth={2.8} />
    <circle r={5.6} fill="#3b9eff" /><circle cx={-2.2} cy={-2.2} r={2.1} fill="#fff" opacity={0.85} />
    <circle cx={-16} cy={-8.5} r={1.8} fill="#ffd34d" />
  </B>
)
const photo: VerbDef = {
  bg: 'meadow', poster: 1.36, k: 1.45, x: -40, box: '-100 -200 200 210',
  hold: { R: <Camera /> },
  pose: ({ p, k, at }) => {
    const c = at % 3.6
    const up = ease.inOut(seg(c, 0.35, 0.85)) - ease.inOut(seg(c, 2.15, 2.6))
    const click = (t: number) => seg(c, t, t + 0.3)
    const c1 = click(1.2), c2 = click(1.7)
    const press = bell(c1, 0, 0.5) + bell(c2, 0, 0.5)
    p.root = { r: 1.5 * wave(at, 0.28) * (1 - up) }
    k.squat(3 * up)
    // the elbows stay out at the sides and the forearms swing up: the hands go from the chest up to the face
    const au = lerp(115, 122, up), al = lerp(-44, -136, up) - au - 4 * press
    p.armL = { r: au - 18 }; p.armL_low = { r: al }
    p.armR = { r: 18 - au }; p.armR_low = { r: -al }
    const e = (au * Math.PI) / 180, f2 = ((au + al) * Math.PI) / 180
    const hx = G.sx + G.u * Math.sin(e) + G.l2 * Math.sin(f2), y = G.sy + G.u * Math.cos(e) + G.l2 * Math.cos(f2)
    k.grip(1, 0)
    p.vCam = { x: -hx }
    p.vShut = { y: 2 * press }
    const fl = (s: number) => (s > 0 && s < 1 ? 1 - s : 0)
    const f = Math.max(fl(c1), fl(c2)), grow = 0.6 + 1.2 * Math.max(c1 < 1 ? c1 : 0, c2 < 1 ? c2 : 0)
    const cam = k.world([0, CAM_Y + y - 15])
    p.vFlash = { x: cam[0], y: cam[1], sx: grow, sy: grow, r: 30 * grow, o: f }
    p.vGlow = { x: cam[0], y: cam[1], o: f * f }
    p.head = { r: 3 * up, y: 0 }
    const glad = seg(c, 2.5, 2.7) - seg(c, 3.4, 3.6)
    p.eyes = { sy: f > 0.4 ? 0.55 : glad > 0.5 ? 0.6 : (p.eyes.sy ?? 1), y: 1.5 * up }
    p.mouth = { sx: 1, sy: 0.3 + 0.6 * glad }
    const out = ease.outBack(seg(c, 2.45, 2.8)), away = seg(c, 3.3, 3.6)
    p.vPic = { x: 62, y: -128 - 26 * seg(c, 2.45, 3.6), r: -8 + 6 * wave(at, 0.6), sx: out, sy: out, o: c > 2.45 ? 1 - away : 0 }
  },
  Front: () => (
    <>
      <B id="vGlow">{[26, 44, 64, 86].map((r) => <circle key={r} r={r} fill="#fff" opacity={0.11} />)}</B>
      <B id="vFlash"><path d="M0 -22 L4.5 -6 L20 -11 L9 0 L20 11 L4.5 6 L0 22 L-4.5 6 L-20 11 L-9 0 L-20 -11 L-4.5 -6Z" fill="#fffbe0" stroke="#ffd34d" strokeWidth={2.4} strokeLinejoin="round" /></B>
      <B id="vPic">
        <rect x={-17} y={-19} width={34} height={40} rx={3} fill="#fff" {...stroke('#b9c9de', 2.4)} />
        <rect x={-13} y={-15} width={26} height={24} rx={2} fill="#8fd6ff" />
        <path d="M-13 9 V2 q7 -8 13 -1 q6 -6 13 -2 V9Z" fill="#5fc86a" /><circle cx={6} cy={-8} r={4} fill="#ffd34d" />
      </B>
    </>
  ),
}

/* jump rope: the rope goes over the head, comes down in front and passes under the feet while they are in the air,
   then up behind the back; the hands turn the handles in little circles */
const ROPE_N = 12, ROPE_P = 0.76
const RopeBits = ({ id }: { id: string }) => (
  <>{Array.from({ length: ROPE_N }, (_, i) => <B key={i} id={`${id}${i}`}><path d="M0 0 V100" stroke="#c2334f" strokeWidth={5.4} strokeLinecap="round" /><path d="M0 0 V100" stroke="#ff6b8b" strokeWidth={2.8} strokeLinecap="round" /></B>)}</>
)
const Handle = () => <rect x={-3.6} y={-13} width={7.2} height={21} rx={3.4} fill="#3b9eff" {...stroke('#1f5fbd', 2.2)} />
const jumprope: VerbDef = {
  bg: 'park', poster: 0.4, k: 1.35, box: '-105 -218 210 232',
  hold: { L: <Handle />, R: <Handle /> },
  pose: ({ p, k, at }) => {
    const ph = (at / ROPE_P) % 1, a = 2 * Math.PI * ph, cs = Math.cos(a), sn = Math.sin(a)
    // in the air while the rope sweeps under; a dip before the take-off and another on landing
    const air = seg(ph, 0.3, 0.74), h = 17 * 4 * air * (1 - air), tuck = 6 * Math.sin(Math.PI * air)
    const dip = 4.5 * bell(ph, 0.08, 0.34) + 5 * bell(ph, 0.72, 1)
    p.root = { y: -h - tuck }
    k.squat(tuck + dip)
    p.shadow = { sx: 1 - 0.28 * (h / 17), o: 1 }
    const hl: P2 = [-46 - 2.5 * sn, -80 - 3.5 * cs], hr: P2 = [46 + 2.5 * sn, -80 - 3.5 * cs]
    k.arm(-1, hl, { flip: true }); k.grip(-1, -62 + 14 * sn)
    k.arm(1, hr, { flip: true }); k.grip(1, 62 - 14 * sn)
    const wl = k.world(hl), wr = k.world(hr), mx = (wl[0] + wr[0]) / 2, W = (wr[0] - wl[0]) / 2, hy = wl[1]
    // the loop seen from the front: its far point goes from high over the head to just under the feet; coming towards
    // us (the first half) it hangs a little lower, going away behind it sits a little higher
    const far = (cs > 0 ? lerp(hy, -200, cs) : lerp(hy, 2.5, -cs)) + 13 * sn * (1 - Math.abs(cs))
    const pt = (i: number): P2 => {
      const th = (Math.PI * i) / ROPE_N, x = -Math.cos(th)
      return [mx + W * Math.sign(x) * Math.abs(x) ** 0.7, hy + (far - hy) * Math.sin(th) ** 0.8]
    }
    const front = ph < 0.5
    for (let i = 0; i < ROPE_N; i++) {
      k.span(`vRf${i}`, pt(i), pt(i + 1)); k.span(`vRb${i}`, pt(i), pt(i + 1))
      p[`vRf${i}`].o = front ? 1 : 0; p[`vRb${i}`].o = front ? 0 : 1
    }
    p.head = { r: 2 * wave(at, 1 / (2 * ROPE_P)), y: 1.5 * (dip / 5) }
    p.mouth = { sx: 1, sy: 0.45 + 0.3 * (h / 17) }
    p.earL = { r: -14 * (h / 17) + 10 * (dip / 5) }; p.earR = { r: 14 * (h / 17) - 10 * (dip / 5) }
  },
  Back: () => <RopeBits id="vRb" />,
  Front: () => <RopeBits id="vRf" />,
}

export const VERBS: Record<string, VerbDef> = {
  swim, jump, walk, run, fly, dance, sing, ski, sleep, hug,
  bike, catch: catchBall, climb, kite, drive, unicycle, rollerblade,
  bath, tv, read, clean, brush, wash, comb,
  piano, guitar, baseball, golf, speak, draw, photo, jumprope, pizza, milk, medicine,
}

/* ───────────── backdrops (the big stage only) ───────────── */
type Bg = { sky: [string, string]; floor?: [string, string]; groundY: number; Static?: FC; Far?: FC; Mid?: FC; Near?: FC; clouds?: boolean }
const fromScene = (s: SceneDef): Bg => ({ ...s, floor: s.ground })
const Pine = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-5} y={-10} width={10} height={14} fill="#7a5233" />
    <path d="M0 -92 L30 -40 H-30Z M0 -70 L36 -10 H-36Z" fill="#2f8f63" />
    <path d="M0 -92 L12 -71 q-6 6 -12 0 q-6 6 -12 0z M0 -70 L14 -47 q-7 6 -14 0 q-7 6 -14 0z" fill="#fff" />
  </g>
)
const House = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-34} y={-50} width={68} height={50} fill={c} />
    <path d="M-42 -48 L0 -84 L42 -48z" fill="#e8574a" />
    <rect x={-10} y={-26} width={20} height={26} rx={3} fill="#8a5a2f" />
    <rect x={-28} y={-40} width={14} height={12} rx={2} fill="#bfeaff" /><rect x={14} y={-40} width={14} height={12} rx={2} fill="#bfeaff" />
  </g>
)
const Frame = ({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2 - 8} y={-h / 2 - 8} width={w + 16} height={h + 16} rx={10} fill="#fff" stroke="#e0c38a" strokeWidth={4} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={5} fill="#bfeaff" />
    {children}
  </g>
)
const Window = ({ x, y, night }: { x: number; y: number; night?: boolean }) => (
  <Frame x={x} y={y} w={130} h={110}>
    <rect x={-65} y={-55} width={130} height={110} rx={5} fill={night ? '#1f2a6b' : '#8fd6ff'} />
    {night ? (
      <>
        <circle cx={24} cy={-20} r={18} fill="#fff3b0" /><circle cx={32} cy={-26} r={15} fill="#1f2a6b" />
        {[[-40, -30], [-20, 10], [-46, 30], [10, 30], [40, 20]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r={2.4} fill="#fff" />)}
      </>
    ) : (
      <g fill="#fff"><ellipse cx={-14} cy={-10} rx={26} ry={9} /><circle cx={-24} cy={-16} r={10} /><circle cx={-8} cy={-20} r={12} /><path d="M-65 40 q30 -20 60 0 q30 -20 70 -4 V55 H-65z" fill="#8ddc73" /></g>
    )}
    <path d="M0 -55 V55 M-65 0 H65" stroke="#fff" strokeWidth={6} />
  </Frame>
)
const Rug = ({ c = '#ffb3c7' }: { c?: string }) => <ellipse cx={400} cy={468} rx={240} ry={26} fill={c} opacity={0.85} />
const Shelf = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-70} y={0} width={140} height={10} rx={4} fill="#d18a48" />
    <g transform="translate(-40 -22) scale(0.42)"><Thing id="toy_teddy" /></g>
    <g transform="translate(6 -16) scale(0.32)"><Thing id="toy_ball" /></g>
    <g transform="translate(46 -18) scale(0.36)"><Thing id="toy_blocks" /></g>
  </g>
)
const Bunting = () => (
  <g>
    <path d="M0 40 Q200 90 400 40 T800 40" fill="none" stroke="#fff" strokeWidth={3} />
    {Array.from({ length: 16 }, (_, i) => {
      const x = 25 + i * 50, y = 40 + 25 * Math.sin((x / 400) * Math.PI) ** 2 * (x > 400 ? 1 : 1)
      return <path key={i} d={`M${x - 14} ${y} L${x + 14} ${y} L${x} ${y + 26}z`} fill={['#ff6b6b', '#ffd34d', '#3ccf7e', '#3b9eff', '#ff7ab0'][i % 5]} />
    })}
  </g>
)
const BGS: Record<BgId, Bg> = {
  park: fromScene(SCENES.playground),
  meadow: fromScene(SCENES.meadow),
  sky: {
    sky: ['#5cbcff', '#dff4ff'], groundY: 330, clouds: true,
    Static: () => <circle cx={660} cy={90} r={44} fill="#ffd84a" />,
    Far: () => <path d="M0 470 Q100 430 200 470 T400 470 T600 470 T800 470 V520 H0Z" fill="#b9ecA2" />,
    Mid: () => <g fill="#fff" opacity={0.85}>{[[120, 260, 1], [420, 200, 1.3], [650, 300, 0.9]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx={60} ry={20} /><circle cx={-24} cy={-12} r={22} /><circle cx={10} cy={-22} r={28} /><circle cx={40} cy={-8} r={18} /></g>)}</g>,
  },
  pool: {
    sky: ['#7fd4ff', '#e9fbff'], groundY: 400, clouds: true,
    Static: () => (
      <>
        <rect y={260} width={800} height={50} fill="#f6e0a4" />
        <rect y={300} width={800} height={200} fill="#49b9ec" />
        <rect y={300} width={800} height={8} fill="#fff" opacity={0.6} />
      </>
    ),
    Far: () => <>{[120, 520].map((x) => <g key={x} transform={`translate(${x} 262)`}><path d="M0 0 q-6 -60 4 -110" stroke="#9a6a3c" strokeWidth={10} fill="none" strokeLinecap="round" /><g fill="#3fae4f" transform="translate(4 -110)"><path d="M0 0 q-40 -10 -60 20 q30 -24 60 -20z M0 0 q40 -10 60 20 q-30 -24 -60 -20z M0 0 q-20 -30 -50 -30 q30 0 50 30z M0 0 q20 -30 50 -30 q-30 0 -50 30z" /></g></g>)}</>,
    Mid: () => <>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${i * 100 + 20} ${340 + (i % 2) * 40} q20 -6 40 0`} stroke="#bff0ff" strokeWidth={4} fill="none" strokeLinecap="round" />)}</>,
    Near: () => <><path d="M0 478 H800" stroke="#fff" strokeWidth={4} />{Array.from({ length: 20 }, (_, i) => <ellipse key={i} cx={i * 40 + 20} cy={478} rx={14} ry={9} fill={i % 2 ? '#ff6b6b' : '#fff'} stroke="#c23b32" strokeWidth={2} />)}</>,
  },
  snow: {
    sky: ['#9fd8ff', '#f2fbff'], floor: ['#ffffff', '#e3eefa'], groundY: 420, clouds: true,
    Static: () => <circle cx={130} cy={90} r={40} fill="#fff3b0" />,
    Far: () => <><path d="M0 340 L120 210 L210 300 L330 170 L470 320 L560 230 L680 330 L800 240 V420 H0Z" fill="#c9dcf2" /><path d="M120 210 L150 245 L130 240 L110 255 L95 238z M330 170 L370 215 L345 210 L320 225 L300 205z M560 230 L590 262 L565 258 L545 270 L535 255z" fill="#fff" /></>,
    Mid: () => <>{[60, 230, 400, 560, 720].map((x, i) => <Pine key={x} x={x} y={400} s={0.9 + (i % 2) * 0.3} />)}</>,
    Near: () => <>{[100, 340, 600].map((x) => <ellipse key={x} cx={x} cy={470} rx={60} ry={10} fill="#d7e6f7" />)}</>,
  },
  road: {
    sky: ['#86d5ff', '#fff6d8'], floor: ['#8d97ad', '#737e98'], groundY: 430, clouds: true,
    Static: () => <circle cx={660} cy={84} r={40} fill="#ffd84a" />,
    Far: () => <><path d="M0 360 Q100 310 200 360 T400 360 T600 360 T800 360 V420 H0Z" fill="#c3efab" />{[90, 330, 600].map((x, i) => <House key={x} x={x} y={380} c={['#ffe2a8', '#d4f0ff', '#ffd0e0'][i]} />)}</>,
    Mid: () => <><rect y={386} width={800} height={22} fill="#7dd36a" />{[40, 250, 470, 690].map((x) => <Tree key={x} x={x} y={396} s={1.1} />)}</>,
    Near: () => <></>,
  },
  stage: {
    sky: ['#6b4be0', '#a78bff'], floor: ['#e8a65d', '#c9823a'], groundY: 420,
    Static: () => (
      <>
        <g fill="#fff" opacity={0.12}><path d="M200 0 L120 420 H300Z" /><path d="M600 0 L500 420 H680Z" /><path d="M400 0 L330 420 H470Z" /></g>
        {[[90, 120], [700, 160], [180, 260], [620, 300], [400, 120]].map(([x, y]) => <path key={x} d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3z" transform={`translate(${x} ${y})`} fill="#ffe27a" />)}
        <path d="M0 0 H90 Q70 200 100 420 H0Z" fill="#e8574a" /><path d="M800 0 H710 Q730 200 700 420 H800Z" fill="#e8574a" />
        <path d="M30 0 Q20 200 40 420 M60 0 Q50 200 70 420 M770 0 Q780 200 760 420 M740 0 Q750 200 730 420" stroke="#b53a30" strokeWidth={6} fill="none" />
        <Bunting />
      </>
    ),
  },
  bedroom: {
    sky: ['#ffe3ef', '#fff1f6'], floor: ['#e7b27a', '#cf9257'], groundY: 420,
    Static: () => <><Window x={190} y={170} /><Shelf x={610} y={170} /><Frame x={610} y={290} w={70} h={50}><circle cx={-10} cy={4} r={10} fill="#ffd34d" /><path d="M-35 25 L-10 0 L10 15 L35 -5 V25z" fill="#3ccf7e" /></Frame></>,
    Near: () => <Rug />,
  },
  night: {
    sky: ['#2f347a', '#4b52a8'], floor: ['#a7774d', '#8a5f3a'], groundY: 420,
    Static: () => <><Window x={600} y={160} night /><g transform="translate(150 300)"><rect x={-12} y={0} width={24} height={120} fill="#d18a48" /><path d="M-36 0 L-22 -44 H22 L36 0z" fill="#ffe27a" /><circle r={90} cy={-10} fill="#ffe27a" opacity={0.12} /></g></>,
    Near: () => <Rug c="#7b84d6" />,
  },
  bathroom: {
    sky: ['#d9f6f5', '#f2fffe'], floor: ['#bfe3f5', '#9fd0ea'], groundY: 420,
    Static: () => (
      <>
        <g stroke="#bfe6e3" strokeWidth={2}>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M0 ${i * 50} H800`} />)}{Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${i * 50} 0 V400`} />)}</g>
        <rect x={300} y={40} width={200} height={190} rx={90} fill="#e9fbff" stroke="#e0c38a" strokeWidth={10} />
        <path d="M340 90 l40 -30 M350 120 l70 -52" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        <g transform="translate(110 150)"><rect x={-50} y={-6} width={100} height={8} rx={4} fill="#9aa5c4" /><rect x={-36} y={0} width={72} height={110} rx={10} fill="#ff9ab8" /><path d="M-36 80 H36" stroke="#fff" strokeWidth={6} /></g>
        <g transform="translate(690 210)"><rect x={-60} y={0} width={120} height={10} rx={4} fill="#d18a48" /><rect x={-50} y={-40} width={22} height={40} rx={6} fill="#7fe0cf" /><rect x={-20} y={-30} width={18} height={30} rx={6} fill="#ffd34d" /><rect x={8} y={-46} width={20} height={46} rx={6} fill="#a78bff" /></g>
      </>
    ),
  },
  living: {
    sky: ['#fff1d6', '#fff8e9'], floor: ['#c98b55', '#a96e3f'], groundY: 420,
    Static: () => (
      <>
        <Window x={160} y={170} />
        <path d="M80 100 q20 140 0 220 M240 100 q-20 140 0 220" stroke="#ff8a8a" strokeWidth={22} fill="none" strokeLinecap="round" />
        <Frame x={560} y={150} w={90} h={64}><path d="M-45 32 L-10 -6 L14 18 L45 -14 V32z" fill="#3ccf7e" /><circle cx={24} cy={-14} r={8} fill="#ffd34d" /></Frame>
        <g transform="translate(700 400)"><rect x={-4} y={-150} width={8} height={150} fill="#7a5233" /><path d="M-30 -150 L-20 -190 H20 L30 -150z" fill="#ffe27a" stroke="#e0b030" strokeWidth={3} /></g>
      </>
    ),
    Near: () => <Rug c="#9fd8ff" />,
  },
  kitchen: {
    sky: ['#fff0cf', '#fff8e6'], floor: ['#e3c08f', '#cfa46c'], groundY: 420,
    Static: () => (
      <>
        <rect y={262} width={800} height={136} fill="#ffe2b5" />
        <g stroke="#f6cf96" strokeWidth={2}>{[262, 307, 352].map((y) => <path key={y} d={`M0 ${y} H800`} />)}{Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${i * 46 + 9} 262 V398`} />)}</g>
        <Window x={170} y={150} />
        <g transform="translate(610 190)">
          <rect x={-86} y={0} width={172} height={11} rx={5} fill="#d18a48" stroke="#a8641c" strokeWidth={3} />
          <rect x={-70} y={-44} width={30} height={44} rx={8} fill="#ff9a8f" /><rect x={-66} y={-52} width={22} height={10} rx={4} fill="#d65f52" />
          <rect x={-28} y={-34} width={26} height={34} rx={8} fill="#7fe0cf" /><rect x={-24} y={-41} width={18} height={9} rx={4} fill="#35b3a2" />
          <path d="M14 -24 h28 l-3 24 h-22z" fill="#ffd34d" /><path d="M42 -18 q12 0 8 10 q-3 5 -10 3" fill="none" stroke="#ffd34d" strokeWidth={4} />
          <circle cx={66} cy={-13} r={13} fill="#ff6b5e" /><path d="M66 -26 q1 -6 6 -7" stroke="#7a4520" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </g>
        <g transform="translate(420 96)"><circle r={34} fill="#fff" stroke="#3b9eff" strokeWidth={8} /><path d="M0 0 V-20 M0 0 L13 8" stroke="#3d4663" strokeWidth={4.5} strokeLinecap="round" /><circle r={3.5} fill="#3d4663" /></g>
      </>
    ),
  },
  class: {
    sky: ['#fff3d6', '#fffaea'], floor: ['#d9a86c', '#c08d52'], groundY: 420,
    Static: () => (
      <>
        <rect x={215} y={64} width={370} height={200} rx={12} fill="#b9743a" />
        <rect x={227} y={76} width={346} height={176} rx={6} fill="#3f8f6b" />
        <text x={400} y={150} textAnchor="middle" fontFamily={FONT} fontSize={62} fontWeight={800} fill="#fff" opacity={0.92} letterSpacing={10}>A B C</text>
        <path d="M250 232 q16 -10 32 0 t32 0" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
        <rect x={205} y={262} width={390} height={12} rx={5} fill="#d18a48" /><rect x={500} y={254} width={34} height={8} rx={3} fill="#fff" /><rect x={544} y={254} width={20} height={8} rx={3} fill="#ffd34d" />
        <Frame x={110} y={170} w={90} h={110}><circle cx={0} cy={2} r={26} fill="#ff6b5e" /><path d="M0 -24 q2 -10 10 -13" stroke="#7a4520" strokeWidth={4} fill="none" strokeLinecap="round" /><path d="M3 -28 q14 -7 18 4 q-13 5 -18 -4z" fill="#5fc86a" /></Frame>
        <Frame x={690} y={170} w={90} h={110}><path d="M0 -34 L9 -10 L34 -10 L14 6 L22 32 L0 16 L-22 32 L-14 6 L-34 -10 L-9 -10Z" fill="#ffd34d" stroke="#e0a800" strokeWidth={3} strokeLinejoin="round" /></Frame>
      </>
    ),
  },
}
function Backdrop({ bg }: { bg: Bg }) {
  const uid = useId().replace(/:/g, '')
  const tile = (id: string, node: ReactNode) => <B id={id}>{node}<g transform="translate(800 0)">{node}</g></B>
  return (
    <>
      <defs>
        <linearGradient id={`vs${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={bg.sky[0]} /><stop offset="1" stopColor={bg.sky[1]} /></linearGradient>
        {bg.floor && <linearGradient id={`vf${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={bg.floor[0]} /><stop offset="1" stopColor={bg.floor[1]} /></linearGradient>}
      </defs>
      <rect width={800} height={500} fill={`url(#vs${uid})`} />
      {bg.Static && <bg.Static />}
      {bg.clouds && tile('bgCloud', <Clouds />)}
      {bg.Far && tile('bgFar', <bg.Far />)}
      {bg.Mid && tile('bgMid', <bg.Mid />)}
      {bg.floor && <><rect y={bg.groundY - 24} width={800} height={130} fill={`url(#vf${uid})`} /><rect y={bg.groundY - 24} width={800} height={7} fill="#fff" opacity={0.22} /></>}
      {bg.Near && tile('bgNear', <bg.Near />)}
    </>
  )
}

/* ───────────── drawing a scene ───────────── */
type Kid = 'boy' | 'girl'
/** the scene's animator: the companion's own (idle, jump…) and then the scene's pose on top. Before it starts ("idle")
    the scene holds its poster pose, still breathing and blinking. */
export function verbAnim(def: VerbDef, kid: Kid): Animator {
  const base = CHARS[kid].animate
  return (t, at, action) => {
    const a = action === 'idle' ? def.poster : at
    const p = base(t, a, def.base ?? 'idle')
    def.pose?.({ p, k: kit(p), t, at: a })
    // a hidden part must come back when the same drawing goes on to another scene (opacity is only written when given)
    for (const id of ['legL', 'legR', 'shadow']) if (p[id].o === undefined) p[id].o = 1
    return p
  }
}
function Figure({ def, kid }: { def: VerbDef; kid: Kid }) {
  const spec = useMemo(() => { const s = kid === 'boy' ? boy : girl; return def.spec ? def.spec(s) : s }, [def, kid])
  const body = <Holding hold={def.hold ?? null}><Biped s={spec} /></Holding>
  return (
    <>
      {def.Back && <def.Back />}
      {def.wear ? <Wearing items={def.wear}>{body}</Wearing> : body}
      {def.Front && <def.Front />}
    </>
  )
}
/** the scene's figure alone, inside another <svg> (island art): ground at 0 */
export function VerbFigure({ id, kid, playing = true, still }: { id: string; kid: Kid; playing?: boolean; still?: boolean | number }) {
  const def = VERBS[id]
  const anim = useMemo(() => verbAnim(def, kid), [def, kid])
  return <Rig animator={anim} action={playing || typeof still === 'number' ? 'go' : 'idle'} fixedT={still === true ? def.poster : typeof still === 'number' ? still : undefined}><Figure def={def} kid={kid} /></Rig>
}
/** a small picture of the verb (cards, balloons, bingo…) */
export function VerbArt({ id, kid, still, className }: { id: string; kid: Kid; still?: boolean; className?: string }) {
  const def = VERBS[id]
  return (
    <svg viewBox={def.box} className={className} aria-hidden style={{ overflow: 'hidden' }}>
      <VerbFigure id={id} kid={kid} still={still} />
    </svg>
  )
}
/** the verb on its own backdrop; the world scrolls at the scene's speed (wheels and water move with it) */
export function VerbStage({ id, kid, playing = true, actionKey, onTap, label, className = 'stage', still }: { id: string; kid: Kid; playing?: boolean; actionKey?: number; onTap?: () => void; label?: string; className?: string; still?: boolean | number }) {
  const def = VERBS[id]
  const bg = BGS[def.bg]
  const k = def.k ?? 1.3
  const anim = useMemo<Animator>(() => {
    const inner = verbAnim(def, kid)
    return (t, at, action) => {
      const p = inner(t, at, action)
      const off = (def.move ?? 0) * k * (action === 'idle' ? def.poster : at)
      p.bgCloud = { x: -((off * 0.08 + t * 7) % 800) }
      p.bgFar = { x: -((off * 0.15) % 800) }
      p.bgMid = { x: -((off * 0.4) % 800) }
      p.bgNear = { x: -(off % 800) }
      return p
    }
  }, [def, kid, k])
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" className={className} role="img" aria-label={label ?? id}>
      <Rig animator={anim} action={playing || typeof still === 'number' ? 'go' : 'idle'} actionKey={actionKey} fixedT={still === true ? def.poster : typeof still === 'number' ? still : undefined}>
        <Backdrop bg={bg} />
        <g transform={`translate(${400 + (def.x ?? 0) * k} ${bg.groundY}) scale(${k})`} onClick={onTap} style={onTap ? { cursor: 'pointer' } : undefined}>
          <rect x={-150} y={-200} width={300} height={220} fill="transparent" />
          <Figure def={def} kid={kid} />
        </g>
      </Rig>
    </svg>
  )
}
