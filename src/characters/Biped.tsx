import { createContext, useContext, type ReactNode } from 'react'
import { B } from '../rig/Rig'
import { Blush, CapF, CapO, Dust, Eyes, INK, Mir, Mouth, Shadow, Shine, Tube, blob, stroke } from './parts'

/* Front-facing standing character (mascot fox, monkey, the child's companion). Ground is y = 0. */
export type BSpec = {
  line: string
  body: { w: number; h: number; fill: string; belly?: string; line?: string }
  arm: { len: number; w: number; fill: string; hand: string; low?: string; upLine?: string; lowLine?: string }
  leg: { len: number; w: number; fill: string; foot: string; low?: string; footLine?: string; upLine?: string; lowLine?: string }
  headUp: number
  Head: () => ReactNode
  Tail?: () => ReactNode
  /** drawn over the torso in root space (scarf) */
  Deco?: (p: { top: number }) => ReactNode
  /** drawn inside the torso bone, origin at its centre (clothes) */
  BodyDeco?: () => ReactNode
  /** clothes (see <Wearing>): other colours for the body and limbs while these things are worn */
  look?: (worn: readonly string[]) => { body?: Partial<BSpec['body']>; arm?: Partial<BSpec['arm']>; leg?: Partial<BSpec['leg']> }
  /** clothes drawn inside the limb bones, so they follow every pose: lower arm (cuff), hand (a thing held; side 1 = armR), lower leg (sock, boot top), foot (shoe) */
  ArmLow?: () => ReactNode
  Held?: (p: { side: -1 | 1 }) => ReactNode
  LegLow?: () => ReactNode
  Foot?: () => ReactNode
}

/* What the character is wearing. Only specs with `look`/clothes parts (the companion in Kid.tsx) react to it;
   with nothing worn (the default everywhere) the drawing is exactly the plain character. */
const NONE: readonly string[] = []
const WearCtx = createContext<readonly string[]>(NONE)
export const useWorn = () => useContext(WearCtx)
/** `<Wearing items={['clo_hat', 'clo_coat']}>` round any drawing of the companion dresses it. */
export const Wearing = ({ items, children }: { items: readonly string[]; children: ReactNode }) => <WearCtx.Provider value={items}>{children}</WearCtx.Provider>

/** Joint positions, shared by the drawing and by the animator's arm IK. */
export function bipedGeo(s: BSpec) {
  const hipY = -(s.leg.len + s.leg.w / 2)
  const cy = hipY - s.body.h * 0.36
  const top = cy - s.body.h / 2
  return { hipY, cy, top, hx: s.body.w * 0.24, sx: s.body.w * 0.4, sy: top + 16, headY: top - s.headUp, u: s.arm.len / 2, l2: s.arm.len / 2 + s.arm.w * 0.1 }
}
export const bipedOpt = (s: BSpec, seed: number, H: number, up = 146, parts?: Record<string, number[]>) => {
  const g = bipedGeo(s)
  return { seed, H, len: s.leg.len, sx: g.sx, sy: g.sy, u: g.u, l2: g.l2, hx: g.hx, hipY: g.hipY, headY: g.headY, up, parts }
}

function Limb({ id, x, y, r, len, w, fill, low, end, line, upLine, lowLine, endLine, foot, lowDeco, endDeco }: { id: string; x: number; y: number; r: number; len: number; w: number; fill: string; low?: string; end: string; line: string; upLine?: string; lowLine?: string; endLine?: string; foot?: boolean; lowDeco?: ReactNode; endDeco?: ReactNode }) {
  const u = len / 2
  return (
    <B id={id} x={x} y={y} r={r}>
      <CapO len={u} w={w} line={upLine ?? line} />
      <B id={`${id}_low`} y={u}>
        <CapO len={u} w={w} line={lowLine ?? line} />
        <CapF len={u} w={w} fill={low ?? fill} />
        {lowDeco}
        {foot ? (
          <>
            <ellipse cy={u + w * 0.2} rx={w * 0.78} ry={w * 0.44} fill={end} {...stroke(endLine ?? line)} />
            {endDeco}
          </>
        ) : (
          <B id={`${id}_end`} y={u + w * 0.1}>{endDeco}<circle r={w * 0.62} fill={end} {...stroke(line)} /></B>
        )}
      </B>
      <CapF len={u} w={w} fill={fill} />
    </B>
  )
}

const ZED = 'M-7 -7 h14 l-14 14 h14'
export function Biped({ s: plain }: { s: BSpec }) {
  const worn = useWorn()
  const look = worn.length && plain.look ? plain.look(worn) : null
  const s = look ? { ...plain, body: { ...plain.body, ...look.body }, arm: { ...plain.arm, ...look.arm }, leg: { ...plain.leg, ...look.leg } } : plain
  const { hipY, cy, top, hx, sx, sy, headY } = bipedGeo(s)
  const legLow = s.LegLow && <s.LegLow />, shoe = s.Foot && <s.Foot />, cuff = s.ArmLow && <s.ArmLow />
  return (
    <>
      <Shadow rx={s.body.w * 0.8} />
      <B id="root">
        {s.Tail && (
          <B id="tail" x={s.body.w * 0.3} y={hipY - 4}>
            <s.Tail />
          </B>
        )}
        <Limb id="legL" x={-hx} y={hipY} r={0} {...s.leg} end={s.leg.foot} endLine={s.leg.footLine} line={s.line} foot lowDeco={legLow} endDeco={shoe} />
        <Limb id="legR" x={hx} y={hipY} r={0} {...s.leg} end={s.leg.foot} endLine={s.leg.footLine} line={s.line} foot lowDeco={legLow} endDeco={shoe} />
        <B id="body" y={cy}>
          <ellipse rx={s.body.w / 2} ry={s.body.h / 2} fill={s.body.fill} {...stroke(s.body.line ?? s.line)} />
          {s.body.belly && <ellipse cy={s.body.h * 0.1} rx={s.body.w * 0.3} ry={s.body.h * 0.33} fill={s.body.belly} />}
          {s.BodyDeco && <s.BodyDeco />}
        </B>
        {s.Deco && <s.Deco top={top} />}
        <B id="head" y={headY}>
          <s.Head />
        </B>
        <Limb id="armL" x={-sx} y={sy} r={18} {...s.arm} end={s.arm.hand} line={s.line} lowDeco={cuff} endDeco={s.Held && <s.Held side={-1} />} />
        <Limb id="armR" x={sx} y={sy} r={-18} {...s.arm} end={s.arm.hand} line={s.line} lowDeco={cuff} endDeco={s.Held && <s.Held side={1} />} />
        {/* clap spark, at the chest */}
        <B id="spark" y={sy + 17}>
          <path d="M0 -17 v-9 M12 -12 l7 -7 M-12 -12 l-7 -7 M17 0 h8 M-17 0 h-8" stroke="#ffc83a" strokeWidth={4.5} strokeLinecap="round" />
        </B>
        {/* "I'm hungry" thought bubble */}
        <B id="bubble" x={50} y={headY - 40}>
          <g fill="#fff" stroke="#c3d2e6" strokeWidth={2.5}>
            <circle cx={-20} cy={26} r={3.5} /><circle cx={-13} cy={17} r={5.5} /><ellipse cx={6} cy={-4} rx={25} ry={20} />
          </g>
          <circle cx={6} cy={-2} r={10} fill="#ff6b5e" stroke="#c23b32" strokeWidth={2.5} />
          <path d="M6 -12 q1 -6 6 -7" stroke="#7a4520" strokeWidth={2.5} fill="none" strokeLinecap="round" /><path d="M8 -15 q8 -4 10 2 q-7 3 -10 -2z" fill="#5fc86a" />
        </B>
        {/* sleepy Zs floating up from the head */}
        {[1, 2, 3].map((i) => (
          <B key={i} id={`z${i}`} y={headY}>
            <path d={ZED} fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            <path d={ZED} fill="none" stroke="#6c7ae0" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
          </B>
        ))}
      </B>
      <Dust id="dustL" x={-hx - 10} />
      <Dust id="dustR" x={hx + 10} />
    </>
  )
}

/* ───────────── Foxy (mascot) ───────────── */
const F = { f: '#ff8f3d', l: '#b84a14', d: '#5a2f1c', c: '#fff6e9' }
const foxEar = (
  <>
    <path d="M-17 12 L-9 -40 L22 -4Z" fill={F.f} {...stroke(F.l)} />
    <path d="M-12.6 -16 L-9 -40 L6.6 -22Z" fill={F.d} />
    <path d="M-8 5 L-5.5 -14 L10 -2Z" fill={F.c} />
  </>
)
export const fox: BSpec = {
  line: F.l,
  body: { w: 60, h: 62, fill: F.f, belly: F.c },
  arm: { len: 32, w: 15, fill: F.f, hand: F.d },
  leg: { len: 20, w: 18, fill: F.f, foot: F.d },
  headUp: 26,
  Tail: () => (
    <>
      <path d={blob([[0, 4], [22, 6], [44, -12], [50, -40], [36, -52], [26, -30], [8, -10]])} fill={F.f} {...stroke(F.l)} />
      <B id="tail2" x={40} y={-36}>
        <path d={blob([[-12, 8], [8, 6], [10, -10], [-2, -18], [-8, -4]])} fill={F.c} {...stroke(F.l, 3)} />
      </B>
    </>
  ),
  Deco: ({ top }) => (
    <g transform={`translate(0 ${top + 12})`}>
      <path d="M-26 -4 q26 14 52 0 l-2 10 q-24 12 -48 0z" fill="#2f7bff" {...stroke('#1c4fc0', 3)} />
      <path d="M10 6 l12 20 l-16 -6z" fill="#2f7bff" {...stroke('#1c4fc0', 3)} />
    </g>
  ),
  Head: () => (
    <>
      <B id="earL" x={-31} y={-28}>{foxEar}</B>
      <B id="earR" x={31} y={-28}><Mir>{foxEar}</Mir></B>
      <path d={blob([[0, -43], [36, -35], [56, -4], [40, 25], [0, 38], [-40, 25], [-56, -4], [-36, -35]])} fill={F.f} {...stroke(F.l)} />
      <path d={blob([[0, 1], [20, -3], [50, 3], [38, 23], [0, 35.5], [-38, 23], [-50, 3], [-20, -3]])} fill={F.c} />
      <Shine cx={-20} cy={-29} rx={14} ry={6} />
      <Eyes dx={21} y={-7} r={9} />
      <Blush dx={35} y={13} />
      <path d="M0 16 v4 M-9 20 q4.5 6 9 0 q4.5 6 9 0" fill="none" {...stroke(F.l, 2.6)} />
      <Mouth y={22} w={8} h={7} line={F.l} />
      <ellipse cy={12} rx={7.5} ry={5.5} fill={INK} />
      <ellipse cx={-2.5} cy={10} rx={2.6} ry={1.5} fill="#fff" opacity={0.7} />
    </>
  ),
}

/* ───────────── monkey ───────────── */
const M = { f: '#b0764c', l: '#6e4223', c: '#f8d7ae' }
const monkEar = (
  <>
    <circle r={17} fill={M.f} {...stroke(M.l)} />
    <circle r={10} fill={M.c} />
  </>
)
export const monkey: BSpec = {
  line: M.l,
  body: { w: 56, h: 60, fill: M.f, belly: M.c },
  arm: { len: 44, w: 14, fill: M.f, hand: M.c },
  leg: { len: 24, w: 16, fill: M.f, foot: M.c },
  headUp: 26,
  Tail: () => (
    <>
      <Tube d="M0 0 q30 4 34 -26" w={8} fill={M.f} line={M.l} sw={3} />
      <B id="tail2" x={34} y={-26}>
        <path d="M0 0 c2 -22 -22 -24 -22 -8 c0 10 12 10 12 2" fill="none" {...stroke(M.l, 14)} />
        <path d="M0 0 c2 -22 -22 -24 -22 -8 c0 10 12 10 12 2" fill="none" {...stroke(M.f, 8)} />
      </B>
    </>
  ),
  Head: () => (
    <>
      <B id="earL" x={-45} y={-4}>{monkEar}</B>
      <B id="earR" x={45} y={-4}>{monkEar}</B>
      <path d="M-6 -42 q-2 -12 8 -14 q-2 8 6 12z" fill={M.f} {...stroke(M.l)} />
      <ellipse rx={46} ry={43} fill={M.f} {...stroke(M.l)} />
      <path d="M-33 -8 a18 19 0 0 1 33 -9 a18 19 0 0 1 33 9 c2 12 -6 16 -4 24 a30 21 0 0 1 -58 0 c2 -8 -6 -12 -4 -24z" fill={M.c} />
      <Shine cx={-20} cy={-30} rx={12} ry={5} />
      <Eyes dx={15} y={-8} r={8.5} />
      <Blush dx={27} y={9} rx={5} />
      <ellipse cx={-3.5} cy={7} rx={1.8} ry={2.4} fill={M.l} />
      <ellipse cx={3.5} cy={7} rx={1.8} ry={2.4} fill={M.l} />
      <path d="M-14 18 q14 12 28 0" fill="none" {...stroke(M.l, 2.6)} />
      <Mouth y={20} w={11} h={8} line={M.l} />
    </>
  ),
}
