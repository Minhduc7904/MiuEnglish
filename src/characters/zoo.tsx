import type { CharDef } from '.'
import { type QOpt, quadAnim } from '../rig/animators'
import { type Animator, type Pose, arc, bell, blink, clamp, ease, legCycle, seg, strideSpeed, wave } from '../rig/core'
import { B } from '../rig/Rig'
import { type QSpec, Quadruped } from './Quadruped'
import { Blush, CapF, CapO, Dust, Eyes, INK, Mir, Mouth, Shadow, Shine, Tube, blob, fluff, stroke } from './parts'

/* New friends (2026-12-31, Miu asked for more characters): panda, penguin, koala, hippo.
   Panda, koala and hippo stand on the four-legged rig (side-view body, front-facing chibi head, two-joint legs);
   the penguin has its own two-legged rig and waddles. Every movement is a joint rotation. */
export type ZooId = 'panda' | 'penguin' | 'koala' | 'hippo'

const smile = (y: number, w: number, line: string) => (
  <path d={`M${-w} ${y} q${w / 2} ${w * 0.7} ${w} 0 q${w / 2} ${w * 0.7} ${w} 0`} fill="none" {...stroke(line, 2.6)} />
)
const crouchAngle = (d: number, len: number) => (Math.acos(clamp(1 - d / len, 0, 1)) * 180) / Math.PI
/** How far the hips come down so that the planted foot really is on the ground: a straight leg that leans by r reaches
 *  len·(1 − cos r) less far down. `legs` are [swing angle, knee bend] of every leg; a bent knee means the foot is in the air. */
const sink = (len: number, A: number, legs: [number, number][]) => {
  const down = legs.filter((l) => l[1] === 0).map((l) => Math.abs(l[0]))
  return len * (1 - Math.cos(((down.length ? Math.min(...down) : A) * Math.PI) / 180))
}

/* ───────────── panda ───────────── */
const Pa = { f: '#fffdf7', l: '#4a4352', k: '#3d3847', kd: '#2f2b38', s: '#ece6dc', p: '#6a6475' }
const pandaEar = (
  <>
    <circle r={16.5} fill={Pa.k} {...stroke(Pa.kd)} />
    <circle cy={2} r={8} fill={Pa.p} opacity={0.7} />
  </>
)
const pandaPatch = <ellipse rx={13.5} ry={17} fill={Pa.k} transform="rotate(24)" />
const panda: QSpec = {
  body: { rx: 62, ry: 47, fill: Pa.f, line: Pa.l, belly: '#fff' },
  leg: { len: 28, w: 26, fill: Pa.k, far: Pa.kd, foot: Pa.p },
  hipF: 32, hipB: -36,
  head: { x: 44, y: -38 },
  tailAt: { x: -59, y: -6 },
  Tail: () => (
    <>
      <circle cx={-2} r={9.5} fill={Pa.f} {...stroke(Pa.l)} />
      <B id="tail2" x={-2} />
    </>
  ),
  /* the black band over the shoulders, cut along the outline of the body */
  Deco: () => (
    <>
      <path d="M7.4 -45.7 A61 46 0 0 1 40.8 -34.2 Q54 0 45.3 30.8 A61 46 0 0 1 10.6 45.3 Q24 0 7.4 -45.7Z" fill={Pa.k} />
      <path d="M-50 22 Q-36 44 -12 45.6 A61 46 0 0 1 -52 24Z" fill={Pa.k} />
      <path d="M-40 -8 q10 -8 20 0 M-20 14 q8 -7 16 0" fill="none" {...stroke(Pa.s, 4)} />
    </>
  ),
  Head: () => (
    <>
      <B id="earL" x={-37} y={-33}>{pandaEar}</B>
      <B id="earR" x={37} y={-33}>{pandaEar}</B>
      <ellipse rx={50} ry={45} fill={Pa.f} {...stroke(Pa.l)} />
      <Shine cx={-18} cy={-31} rx={13} ry={6} />
      <g transform="translate(-21 -4)">{pandaPatch}</g>
      <g transform="translate(21 -4)"><Mir>{pandaPatch}</Mir></g>
      <circle cx={-20} cy={-5} r={9.6} fill="#fff" />
      <circle cx={20} cy={-5} r={9.6} fill="#fff" />
      <Eyes dx={20} y={-5} r={7.6} />
      <Blush dx={37} y={15} />
      <path d="M0 16 v6" {...stroke(Pa.l, 2.6)} />
      {smile(22, 9, Pa.l)}
      <Mouth y={25} w={9} h={8} line={Pa.l} />
      <path d="M-8 9 Q0 5 8 9 Q6 17 0 18 Q-6 17 -8 9Z" fill={INK} />
      <ellipse cx={-2.5} cy={10.5} rx={3} ry={1.6} fill="#fff" opacity={0.7} />
    </>
  ),
}

/* ───────────── koala ───────────── */
const Ko = { f: '#b4bcc9', l: '#58606f', d: '#9fa8b6', c: '#f1f3f7', p: '#ffc4d0', n: '#3a3644' }
const koalaEar = (
  <>
    <path d={fluff(0, 0, 21, 9, 6)} fill={Ko.f} {...stroke(Ko.l)} />
    <path d={fluff(1, 2, 11, 7, 4)} fill={Ko.c} />
    <circle cx={1} cy={3} r={6} fill={Ko.p} />
  </>
)
const koala: QSpec = {
  body: { rx: 47, ry: 37, fill: Ko.f, line: Ko.l, belly: Ko.c },
  leg: { len: 20, w: 19, fill: Ko.f, far: Ko.d, foot: '#8a92a2' },
  hipF: 25, hipB: -28,
  head: { x: 32, y: -31 },
  tailAt: { x: -45, y: -2 },
  Tail: () => (
    <>
      <circle cx={-1} r={7} fill={Ko.f} {...stroke(Ko.l)} />
      <B id="tail2" x={-1} />
    </>
  ),
  Deco: () => <path d="M-30 -8 q7 -7 14 0 M-12 -22 q7 -7 14 0 M-16 10 q7 -7 14 0" fill="none" {...stroke(Ko.d, 3.5)} />,
  Head: () => (
    <>
      <B id="earL" x={-37} y={-21}>{koalaEar}</B>
      <B id="earR" x={37} y={-21}><Mir>{koalaEar}</Mir></B>
      <ellipse rx={43} ry={36} fill={Ko.f} {...stroke(Ko.l)} />
      <ellipse cy={17} rx={22} ry={13} fill={Ko.c} />
      <Shine cx={-17} cy={-23} rx={12} ry={5} />
      <Eyes dx={21} y={-6} r={7.5} />
      <Blush dx={31} y={10} />
      {smile(22, 7, Ko.l)}
      <Mouth y={23} w={7} h={6} line={Ko.l} />
      <ellipse cy={7} rx={9.5} ry={13} fill={Ko.n} {...stroke('#25222c', 2)} />
      <ellipse cx={-3} cy={0} rx={3} ry={4.4} fill="#fff" opacity={0.5} />
    </>
  ),
}

/* ───────────── hippo ───────────── */
const Hi = { f: '#c3abe2', l: '#6c5596', d: '#ad94d0', c: '#e6d9f5', m: '#d6c3ee', ml: '#8f76ba', p: '#f6b6cf' }
const hippoEar = (
  <>
    <ellipse cy={-6} rx={10} ry={12} fill={Hi.f} {...stroke(Hi.l)} />
    <ellipse cy={-5} rx={5} ry={6.5} fill={Hi.p} />
  </>
)
const hippo: QSpec = {
  body: { rx: 70, ry: 50, fill: Hi.f, line: Hi.l, belly: Hi.c },
  leg: { len: 24, w: 30, fill: Hi.f, far: Hi.d, foot: Hi.c },
  hipF: 37, hipB: -41,
  head: { x: 46, y: -32 },
  tailAt: { x: -67, y: -8 },
  Tail: () => (
    <>
      <Tube d="M0 0 q-10 4 -9 16" w={6} fill={Hi.f} line={Hi.l} sw={3} />
      <B id="tail2" x={-9} y={16}>
        <ellipse cy={5} rx={4.5} ry={6.5} fill={Hi.l} />
      </B>
    </>
  ),
  Head: () => (
    <>
      <B id="earL" x={-27} y={-41} r={-24}>{hippoEar}</B>
      <B id="earR" x={27} y={-41} r={24}>{hippoEar}</B>
      <ellipse cy={-10} rx={40} ry={37} fill={Hi.f} {...stroke(Hi.l)} />
      <Shine cx={-16} cy={-33} rx={11} ry={5} />
      <Eyes dx={19} y={-17} r={7.5} />
      <Blush dx={35} y={-3} />
      <ellipse cy={18} rx={51} ry={27} fill={Hi.m} {...stroke(Hi.ml)} />
      <Shine cx={-24} cy={5} rx={12} ry={5} r={-12} />
      <ellipse cx={-17} cy={7} rx={4.5} ry={6} fill={Hi.ml} />
      <ellipse cx={17} cy={7} rx={4.5} ry={6} fill={Hi.ml} />
      <path d="M-22 28 q22 13 44 0" fill="none" {...stroke(Hi.ml, 2.8)} />
      <Mouth y={30} w={15} h={8} line={Hi.ml} teeth />
    </>
  ),
  Fx: () => (
    <>
      <Dust id="dustL" x={30} />
      <Dust id="dustR" x={48} />
    </>
  ),
}

/* ───────────── penguin (two real legs with knees, flippers on shoulder joints; it waddles) ───────────── */
const Pe = { f: '#46557f', l: '#252d4a', d: '#394669', c: '#fffdf6', k: '#ffae2b', kd: '#f09a1c', kl: '#c9730f' }
/* hip 20 above the ground, ankle 16 below the hip; the flat foot turns on the ankle so that it stays on the ground */
const PEN = { hip: 20, len: 16, u: 8, walk: [2.4, 24, 0.6], run: [4, 30, 0.52] } as const
function PenLeg({ id, x, far }: { id: string; x: number; far?: boolean }) {
  const fill = far ? Pe.kd : Pe.k, u = PEN.u
  return (
    <B id={id} x={x} y={-PEN.hip}>
      <CapO len={u} w={9} line={Pe.kl} sw={3} />
      <B id={`${id}_low`} y={u}>
        <CapO len={u} w={8} line={Pe.kl} sw={3} />
        <CapF len={u} w={8} fill={fill} />
        <B id={`${id}_foot`} y={u}>
          <path d="M-6 -1.5 L14 -0.5 Q20 4 13 4 L-7 4 Q-11 1.5 -6 -1.5Z" fill={fill} {...stroke(Pe.kl, 3)} />
        </B>
      </B>
      <CapF len={u} w={9} fill={fill} />
    </B>
  )
}
const flipper = 'M-8.5 0 C-14 18 -10 37 -1 46 C8 38 12 18 8.5 0 C5 -9 -5 -9 -8.5 0Z'
function Penguin() {
  return (
    <>
      <Shadow rx={40} />
      <B id="root">
        <PenLeg id="legR" x={11} far />
        <PenLeg id="legL" x={-5} />
        <B id="body" y={-60}>
          <B id="tail" x={-27} y={30}>
            <path d="M8 -9 L-17 9 L10 10Z" fill={Pe.d} {...stroke(Pe.l)} />
          </B>
          <B id="wingFar" x={17} y={-18} r={-12}>
            <path d={flipper} fill={Pe.d} {...stroke(Pe.l)} />
          </B>
          <path d={blob([[0, -47], [27, -35], [38, 0], [31, 33], [2, 46], [-29, 35], [-38, 2], [-27, -33]])} fill={Pe.f} {...stroke(Pe.l)} />
          <path d={blob([[8, -36], [28, -22], [33, 6], [25, 32], [6, 41], [-12, 30], [-17, 2], [-10, -24]])} fill={Pe.c} />
          <Shine cx={-22} cy={-12} rx={6} ry={15} r={8} />
          <B id="wing" x={-9} y={-19} r={10}>
            <path d={flipper} fill={Pe.f} {...stroke(Pe.l)} />
            <path d="M-3 12 q3 12 1 24" fill="none" {...stroke(Pe.d, 3)} />
          </B>
          <B id="head" x={7} y={-49}>
            <B id="tuft" x={-2} y={-33}>
              <path d="M-7 4 Q-12 -10 -3 -13 Q-3 -6 0 -3 Q2 -12 10 -12 Q10 -2 6 5Z" fill={Pe.f} {...stroke(Pe.l)} />
            </B>
            <ellipse rx={41} ry={37} fill={Pe.f} {...stroke(Pe.l)} />
            <path d="M0 -13 C8 -25 31 -20 31 0 C31 18 16 28 0 28 C-16 28 -31 18 -31 0 C-31 -20 -8 -25 0 -13Z" fill={Pe.c} />
            <Shine cx={-18} cy={-25} rx={11} ry={5} />
            <Eyes dx={15} y={-2} r={7.8} />
            <Blush dx={25} y={11} />
            <Mouth y={13} w={6.5} h={5.5} line={Pe.kl} />
            <B id="jaw" y={12.5}>
              <path d="M-8 0 Q0 9 8 0 Q0 3.5 -8 0Z" fill={Pe.kd} {...stroke(Pe.kl, 2.5)} />
            </B>
            <path d="M-10.5 12 Q0 1.5 10.5 12 Q0 16.5 -10.5 12Z" fill={Pe.k} {...stroke(Pe.kl, 2.5)} />
          </B>
        </B>
      </B>
    </>
  )
}
const penguinAnim: Animator = (t, at, action) => {
  const br = wave(t, 0.32, 0.4)
  const p: Pose = {
    root: {}, shadow: {},
    body: { sy: 1 + br * 0.014, sx: 1 - br * 0.007 },
    head: { r: wave(t, 0.22, 0.3) * 3, y: br * 0.8 },
    eyes: { sy: blink(t, 21) }, mouth: { sx: 0, sy: 0 }, jaw: {},
    tuft: { r: wave(t, 0.5) * 6 },
    tail: { r: wave(t, 0.6) * 7 },
    wing: { r: wave(t, 0.3) * 3 }, wingFar: { r: -wave(t, 0.3) * 3 },
    legL: {}, legL_low: {}, legR: {}, legR_low: {}, legL_foot: {}, legR_foot: {},
  }
  const open = (k: number) => { p.mouth = { sx: 1, sy: k }; p.jaw = { y: 8 * k } }
  const hop = (c: number, H: number) => {
    const cr = c < 0.28 ? ease.out(c / 0.28) : c < 0.36 ? 1 - seg(c, 0.28, 0.36) : c > 0.8 ? bell(c, 0.8, 1) * 0.7 : 0
    const air = arc(c, 0.33, 0.8)
    const d = 16 * 0.32 * cr, a = crouchAngle(d, 16)
    p.legL = { r: -a + 14 * air }; p.legL_low = { r: 2 * a + 16 * air }; p.legL_foot = { r: -a + 4 * air }
    p.legR = { r: -a - 14 * air }; p.legR_low = { r: 2 * a + 16 * air }; p.legR_foot = { r: -a + 4 * air }
    p.root = { y: d - H * air }
    p.body = { sy: 1 - cr * 0.07 + air * 0.03, sx: 1 + cr * 0.04 }
    p.shadow = { sx: 1 - air * 0.22, o: 1 - air * 0.35 }
    return air
  }
  switch (action) {
    case 'walk': case 'run': {
      const fastGo = action === 'run'
      const [f, A, duty] = fastGo ? PEN.run : PEN.walk
      const a = legCycle(at * f, A, duty), b = legCycle(at * f + 0.5, A, duty)
      const w = wave(at, f, 0.12), rock = w * (fastGo ? 4.5 : 6)
      /* the foot on the ground stays flat: its ankle undoes the swing of the leg and the rocking of the body */
      p.legL = { r: a.r }; p.legL_low = { r: a.lift * 52 }; p.legL_foot = { r: -a.r - rock - a.lift * 30 }
      p.legR = { r: b.r }; p.legR_low = { r: b.lift * 52 }; p.legR_foot = { r: -b.r - rock - b.lift * 30 }
      /* the waddle: the whole bird rocks over the planted foot, the head stays level, the flippers balance */
      p.root = { r: rock, y: sink(PEN.len, A, [[a.r, a.lift], [b.r, b.lift]]) }
      p.body = { r: (fastGo ? 5 : 0) + w * 3, sy: 1 + Math.abs(w) * 0.012 }
      p.head = { r: -w * (fastGo ? 8 : 9) - (fastGo ? 3 : 0), y: -Math.abs(w) }
      p.wing = { r: (fastGo ? 42 : 14) + w * (fastGo ? 22 : 16) }
      p.wingFar = { r: (fastGo ? -34 : -8) + w * (fastGo ? 22 : 16) }
      p.tail = { r: -w * 14 }
      p.tuft = { r: w * 12 - (fastGo ? 14 : 0) }
      if (fastGo) { open(0.5); p.shadow = { sx: 0.92 } }
      break
    }
    case 'talk': {
      const k = Math.abs(wave(at, 3.6))
      open(0.3 + 0.7 * k)
      p.head = { r: wave(at, 1.8) * 5, y: -Math.abs(wave(at, 1.8)) * 2 }
      p.wing = { r: 16 + 14 * Math.abs(wave(at, 1.8)) }
      p.wingFar = { r: -34 - 20 * Math.abs(wave(at, 1.8, 0.25)) }
      p.tail = { r: wave(at, 3) * 10 }
      break
    }
    case 'cheer': case 'jump': {
      const air = hop((at % 0.8) / 0.8, action === 'jump' ? 40 : 24)
      const fl = Math.abs(wave(at, 5))
      p.wing = { r: 46 + 62 * fl * (0.4 + air * 0.6) }
      p.wingFar = { r: -58 - 62 * fl * (0.4 + air * 0.6) }
      p.head = { r: -4 * air, y: -2 * air }
      p.tail = { r: -12 * air + wave(at, 5) * 6 }
      p.tuft = { r: -18 * air }
      open(0.8)
      break
    }
    case 'oops': {
      const k = ease.out(seg(at, 0, 0.25))
      p.head = { r: 9 * k, y: 5 * k }
      p.eyes = { sy: 0.55 }
      p.body = { sy: 1 - 0.03 * k, r: 2 * k }
      p.wing = { r: -8 * k }; p.wingFar = { r: 10 * k }
      p.tail = { r: 14 * k }
      p.tuft = { r: 22 * k }
      break
    }
    case 'wave': {
      const k = ease.out(seg(at, 0, 0.3))
      p.wing = { r: (112 + wave(at, 2.6) * 24) * k }
      p.wingFar = { r: -16 * k }
      p.head = { r: (-5 + wave(at, 1.3) * 3) * k }
      p.body = { r: -2 * k }
      open(0.45 * k)
      break
    }
  }
  return p
}
const penguinSpeed = (action: string) => {
  const g = action === 'run' ? PEN.run : action === 'walk' ? PEN.walk : null
  return g ? strideSpeed(PEN.len, g[1], g[2], g[0]) : 0
}

/* ───────────── animators ───────────── */
/** the four-legged animator plus a sorry little "oops" (head and ears droop, tail hangs) and a "wave" with a front paw */
const QLEGS = ['leg_fl', 'leg_fr', 'leg_bl', 'leg_br']
const zooAnim = (o: QOpt, droop: number): Animator => {
  const base = quadAnim(o)
  return (t, at, action) => {
    const p = base(t, at, action === 'wave' ? 'idle' : action)
    if (action === 'walk' || action === 'run') {
      /* no bouncing on straight legs: the body rides over the feet that are down */
      p.root = { y: sink(o.len, o[action][1], QLEGS.map((id) => [p[id].r ?? 0, p[`${id}_low`].r ?? 0])) }
    } else if (action === 'oops') {
      const k = ease.out(seg(at, 0, 0.25))
      p.head = { r: 8 * k, y: 4 * k }
      p.earL = { r: -droop * k }; p.earR = { r: droop * k }
      p.eyes = { sy: 0.55 }
      p.tail = { r: -14 * k }; p.tail2 = { r: -8 * k }
      p.body = { sy: 1 - 0.02 * k }
    } else if (action === 'wave') {
      const k = ease.out(seg(at, 0, 0.3)), w = wave(at, 2.6)
      p.leg_fl = { r: -104 * k }
      p.leg_fl_low = { r: (-34 + w * 26) * k }
      p.body = { r: -2.5 * k }
      p.head = { r: (-5 + wave(at, 1.3) * 3) * k, y: -2 * k }
      p.mouth = { sx: 1, sy: 0.55 * k }
      p.tail = { r: w * 16 }
    }
    return p
  }
}
/** exactly what the planted feet push: the ankle swings 2·len·sin(A) under the hip while the foot is down */
const zooSpeed = (o: QOpt) => (action: string) => (action === 'walk' ? strideSpeed(o.len, o.walk[1], o.walk[2], o.walk[0]) : action === 'run' ? strideSpeed(o.len, o.run[1], o.run[2], o.run[0]) : 0)
const quad = (s: QSpec, o: QOpt, scene: CharDef['scene'], move: string, droop = 12): CharDef => ({ Art: () => <Quadruped s={s} />, animate: zooAnim(o, droop), speed: zooSpeed(o), scene, move })

export const ZOO: Record<ZooId, CharDef> = {
  panda: quad(panda, { seed: 21, len: 28, walk: [1, 22, 0.66], run: [2.1, 29, 0.45], gait: 'trot', wag: 0.4 }, 'jungle', 'walk'),
  penguin: { Art: Penguin, animate: penguinAnim, speed: penguinSpeed, scene: 'pond', move: 'walk' },
  koala: quad(koala, { seed: 23, len: 20, walk: [1.6, 22, 0.62], run: [2.9, 30, 0.42], gait: 'trot', wag: 0.3 }, 'jungle', 'walk', 16),
  hippo: quad(hippo, { seed: 24, len: 24, walk: [0.9, 20, 0.68], run: [1.8, 26, 0.5], gait: 'trot', wag: 0.9 }, 'savanna', 'stomp', 18),
}
