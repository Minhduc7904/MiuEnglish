import type { ReactNode } from 'react'
import { B } from '../rig/Rig'
import { Blush, CapF, CapO, Dust, Eyes, INK, Mir, Mouth, Rings, SW, Shadow, Shine, Tube, fluff, stroke } from './parts'

/* Side-view body, front-facing chibi head. Ground is y = 0, the animal faces +x. */
export type QSpec = {
  body: { rx: number; ry: number; fill: string; line: string; belly: string }
  leg: { len: number; w: number; fill: string; far: string; foot: string }
  hipF: number
  hipB: number
  head: { x: number; y: number }
  tailAt: { x: number; y: number }
  Head: () => ReactNode
  Tail: () => ReactNode
  Deco?: () => ReactNode
  Fx?: () => ReactNode
}

export const bodyCy = (s: QSpec) => s.leg.len + s.leg.w / 2 + s.body.ry * 0.7

function Leg({ id, x, s, far }: { id: string; x: number; s: QSpec; far?: boolean }) {
  const { len, w, foot } = s.leg
  const fill = far ? s.leg.far : s.leg.fill
  const u = len / 2
  const line = s.body.line
  return (
    <B id={`leg_${id}`} x={x} y={-(len + w / 2)}>
      <CapO len={u} w={w} line={line} />
      <B id={`leg_${id}_low`} y={u}>
        <CapO len={u} w={w * 0.94} line={line} />
        <CapF len={u} w={w * 0.94} fill={fill} />
        <ellipse cx={w * 0.1} cy={u + w * 0.16} rx={w * 0.6} ry={w * 0.36} fill={foot} {...stroke(line)} />
      </B>
      <CapF len={u} w={w} fill={fill} />
    </B>
  )
}

export function Quadruped({ s }: { s: QSpec }) {
  const cy = bodyCy(s)
  const { rx, ry, fill, line, belly } = s.body
  return (
    <>
      <Shadow rx={rx * 1.05} />
      <B id="root">
        <Leg id="fr" x={s.hipF + 7} s={s} far />
        <Leg id="br" x={s.hipB + 7} s={s} far />
        <B id="body" y={-cy}>
          <B id="tail" x={s.tailAt.x} y={s.tailAt.y}>
            <s.Tail />
          </B>
          <ellipse rx={rx} ry={ry} fill={fill} {...stroke(line)} />
          <path d={`M${-rx * 0.72} ${ry * 0.42} Q0 ${ry * 1.25} ${rx * 0.72} ${ry * 0.42} Q0 ${ry * 0.86} ${-rx * 0.72} ${ry * 0.42}Z`} fill={belly} opacity={0.9} />
          {s.Deco && <s.Deco />}
          <Shine cx={-rx * 0.3} cy={-ry * 0.52} rx={rx * 0.34} ry={ry * 0.16} r={-8} />
        </B>
        <Leg id="fl" x={s.hipF - 5} s={s} />
        <Leg id="bl" x={s.hipB - 5} s={s} />
        <B id="head" x={s.head.x} y={-cy + s.head.y}>
          <s.Head />
        </B>
      </B>
      {s.Fx && <s.Fx />}
    </>
  )
}

const smile = (y: number, w: number, line: string) => (
  <path d={`M${-w} ${y} q${w / 2} ${w * 0.7} ${w} 0 q${w / 2} ${w * 0.7} ${w} 0`} fill="none" {...stroke(line, 2.6)} />
)

/* ───────────── cat ───────────── */
const C = { f: '#ffb24a', l: '#b05f17', d: '#ee8f2a', c: '#fff3dc' }
const catEar = (
  <>
    <path d="M-17 12 L-9 -30 L20 -2Z" fill={C.f} {...stroke(C.l)} />
    <path d="M-8 4 L-5 -17 L10 -2Z" fill="#ff9fb0" />
  </>
)
export const cat: QSpec = {
  body: { rx: 56, ry: 39, fill: C.f, line: C.l, belly: C.c },
  leg: { len: 32, w: 20, fill: C.f, far: C.d, foot: C.c },
  hipF: 30, hipB: -32,
  head: { x: 38, y: -36 },
  tailAt: { x: -50, y: -8 },
  Tail: () => (
    <>
      <Tube d="M0 0 q-24 -4 -28 -30" w={11} fill={C.f} line={C.l} />
      <B id="tail2" x={-28} y={-30}>
        <Tube d="M0 0 q-3 -20 12 -28" w={11} fill={C.d} line={C.l} />
      </B>
    </>
  ),
  Deco: () => (
    <path d="M-26 -37 q4 12 -2 22 M-8 -39 q5 12 0 24 M10 -38 q4 10 0 20" fill="none" {...stroke(C.d, 6)} />
  ),
  Head: () => (
    <>
      <B id="earL" x={-30} y={-28}>{catEar}</B>
      <B id="earR" x={30} y={-28}><Mir>{catEar}</Mir></B>
      <ellipse rx={50} ry={43} fill={C.f} {...stroke(C.l)} />
      <path d="M-11 -41 q3 9 -1 16 M0 -42 v19 M11 -41 q-3 9 1 16" fill="none" {...stroke(C.d, 5)} />
      <ellipse cy={17} rx={25} ry={16} fill={C.c} />
      <Shine cx={-22} cy={-27} rx={13} ry={6} />
      <Eyes dx={22} y={-3} r={8.5} />
      <Blush dx={35} y={14} />
      <path d="M-5.5 8 h11 l-5.5 6.5z" fill="#ff7d93" {...stroke('#d95a73', 1.5)} />
      {smile(17, 9, C.l)}
      <Mouth y={19} w={8} h={7} line={C.l} />
      <path d="M-31 13 h-19 M-31 19 l-18 6 M31 13 h19 M31 19 l18 6" {...stroke(C.l, 2)} opacity={0.55} />
    </>
  ),
}

/* ───────────── dog ───────────── */
const D = { f: '#e9b06a', l: '#8a5327', d: '#a8672f', c: '#fff3dc' }
const dogEar = <path d="M8 -10 C-20 -12 -26 30 -10 46 C4 52 12 30 12 6Z" fill={D.d} {...stroke(D.l)} />
export const dog: QSpec = {
  body: { rx: 58, ry: 40, fill: D.f, line: D.l, belly: D.c },
  leg: { len: 36, w: 21, fill: D.f, far: '#d39a55', foot: D.c },
  hipF: 31, hipB: -33,
  head: { x: 42, y: -38 },
  tailAt: { x: -50, y: -14 },
  Tail: () => (
    <>
      <Tube d="M0 0 q-16 -8 -16 -26" w={12} fill={D.f} line={D.l} />
      <B id="tail2" x={-16} y={-26}>
        <Tube d="M0 0 q0 -10 6 -14" w={11} fill={D.c} line={D.l} />
      </B>
    </>
  ),
  Deco: () => <ellipse cx={-22} cy={-10} rx={22} ry={16} fill={D.d} opacity={0.55} />,
  Head: () => (
    <>
      <ellipse rx={48} ry={45} fill={D.f} {...stroke(D.l)} />
      <ellipse cx={-21} cy={-6} rx={16} ry={18} fill={D.d} opacity={0.6} />
      <ellipse cy={18} rx={28} ry={20} fill={D.c} />
      <Shine cx={-18} cy={-30} rx={14} ry={6} />
      <B id="earL" x={-38} y={-24}>{dogEar}</B>
      <B id="earR" x={38} y={-24}><Mir>{dogEar}</Mir></B>
      <Eyes dx={20} y={-6} r={8.5} />
      <Blush dx={36} y={14} />
      <path d="M0 14 v7" {...stroke(D.l, 2.6)} />
      {smile(21, 10, D.l)}
      <Mouth y={24} w={10} h={9} line={D.l} />
      <ellipse cy={9} rx={9.5} ry={7} fill={INK} />
      <ellipse cx={-3} cy={6.5} rx={3} ry={1.8} fill="#fff" opacity={0.7} />
    </>
  ),
}

/* ───────────── cow ───────────── */
const W = { f: '#fffaf0', l: '#5c4848', d: '#e9dfce', s: '#5c4848', p: '#ffc2cb' }
const cowEar = (
  <>
    <path d="M4 -2 q-26 -14 -38 2 q14 18 38 8z" fill={W.f} {...stroke(W.l)} />
    <path d="M-4 1 q-16 -6 -24 2 q10 8 24 3z" fill={W.p} />
  </>
)
const horn = <path d="M-6 4 q-12 -10 -6 -26 q10 6 16 18z" fill="#f3dfae" {...stroke(W.l)} />
export const cow: QSpec = {
  body: { rx: 66, ry: 45, fill: W.f, line: W.l, belly: '#fff' },
  leg: { len: 38, w: 20, fill: W.f, far: W.d, foot: W.s },
  hipF: 36, hipB: -38,
  head: { x: 48, y: -38 },
  tailAt: { x: -60, y: -12 },
  Tail: () => (
    <>
      <Tube d="M0 0 q-16 4 -15 30" w={6} fill={W.f} line={W.l} sw={3} />
      <B id="tail2" x={-15} y={30}>
        <ellipse cy={9} rx={7} ry={11} fill={W.s} />
      </B>
    </>
  ),
  Deco: () => (
    <>
      <ellipse cx={-24} cy={44} rx={15} ry={9} fill={W.p} {...stroke('#d9788a', 3)} />
      <path d="M-44 -18 q16 -20 34 -8 q10 14 -6 22 q-22 8 -28 -14z M6 6 q14 -10 26 2 q4 14 -12 16 q-16 -2 -14 -18z" fill={W.s} />
    </>
  ),
  Head: () => (
    <>
      <g transform="translate(-22 -36)">{horn}</g>
      <g transform="translate(22 -36)"><Mir>{horn}</Mir></g>
      <B id="earL" x={-38} y={-20}>{cowEar}</B>
      <B id="earR" x={38} y={-20}><Mir>{cowEar}</Mir></B>
      <ellipse rx={43} ry={44} fill={W.f} {...stroke(W.l)} />
      <path d="M8 -42 q26 0 32 22 q-14 12 -30 2 q-10 -12 -2 -24z" fill={W.s} />
      <Shine cx={-20} cy={-28} rx={12} ry={6} />
      <Eyes dx={20} y={-6} r={8} />
      <ellipse cy={25} rx={34} ry={21} fill={W.p} {...stroke('#d9788a', 3)} />
      <ellipse cx={-12} cy={20} rx={4} ry={5.5} fill="#d9788a" />
      <ellipse cx={12} cy={20} rx={4} ry={5.5} fill="#d9788a" />
      <path d="M-10 33 q10 7 20 0" fill="none" {...stroke('#b85468', 2.6)} />
      <Mouth y={33} w={9} h={6} line="#b85468" />
    </>
  ),
}

/* ───────────── pig ───────────── */
const P = { f: '#ffb7c5', l: '#cf5f7c', d: '#f79bb0', s: '#ff8fa6' }
const pigEar = (
  <>
    <path d="M-14 12 Q-24 -22 6 -24 Q18 -8 13 10Z" fill={P.f} {...stroke(P.l)} />
    <path d="M-7 6 Q-12 -12 3 -14 Q9 -4 6 6Z" fill={P.s} />
  </>
)
export const pig: QSpec = {
  body: { rx: 60, ry: 46, fill: P.f, line: P.l, belly: '#ffd3dc' },
  leg: { len: 26, w: 21, fill: P.f, far: P.d, foot: '#c9566f' },
  hipF: 32, hipB: -34,
  head: { x: 40, y: -28 },
  tailAt: { x: -57, y: -10 },
  Tail: () => (
    <>
      <path d="M0 0 c-14 -2 -18 -16 -8 -20 c9 -3 12 8 5 11" fill="none" {...stroke(P.l, 6)} />
      <B id="tail2" x={-3} y={-9} />
    </>
  ),
  Head: () => (
    <>
      <ellipse rx={49} ry={45} fill={P.f} {...stroke(P.l)} />
      <Shine cx={-20} cy={-30} rx={14} ry={6} />
      <B id="earL" x={-30} y={-34}>{pigEar}</B>
      <B id="earR" x={30} y={-34}><Mir>{pigEar}</Mir></B>
      <Eyes dx={23} y={-9} r={8} />
      <Blush dx={36} y={10} />
      <path d="M-9 30 q9 7 18 0" fill="none" {...stroke(P.l, 2.6)} />
      <Mouth y={30} w={8} h={6} line={P.l} />
      <ellipse cy={10} rx={21} ry={15} fill={P.s} {...stroke(P.l, 3)} />
      <ellipse cx={-7} cy={10} rx={3.6} ry={5.6} fill="#c9566f" />
      <ellipse cx={7} cy={10} rx={3.6} ry={5.6} fill="#c9566f" />
    </>
  ),
}

/* ───────────── lion ───────────── */
const L = { f: '#f9c55f', l: '#9c4f18', d: '#e9ad45', m: '#cf6f2b', c: '#fff1cf' }
const lionEar = (
  <>
    <circle r={13} fill={L.f} {...stroke(L.l)} />
    <circle cy={1} r={7} fill={L.d} />
  </>
)
export const lion: QSpec = {
  body: { rx: 58, ry: 39, fill: L.f, line: L.l, belly: L.c },
  leg: { len: 36, w: 21, fill: L.f, far: L.d, foot: L.c },
  hipF: 31, hipB: -33,
  head: { x: 42, y: -44 },
  tailAt: { x: -52, y: -8 },
  Tail: () => (
    <>
      <Tube d="M0 0 q-26 4 -30 -22" w={7} fill={L.f} line={L.l} sw={3} />
      <B id="tail2" x={-30} y={-22}>
        <path d={fluff(0, -8, 9, 6, 5)} fill={L.m} {...stroke(L.l, 3)} />
      </B>
    </>
  ),
  Head: () => (
    <>
      <B id="mane">
        <path d={fluff(0, 0, 52, 11, 15)} fill={L.m} {...stroke(L.l)} />
        <path d={fluff(0, 0, 44, 11, 9)} fill="#e0853a" />
      </B>
      <B id="earL" x={-30} y={-32}>{lionEar}</B>
      <B id="earR" x={30} y={-32}>{lionEar}</B>
      <ellipse rx={41} ry={39} fill={L.f} {...stroke(L.l)} />
      <ellipse cy={17} rx={23} ry={16} fill={L.c} />
      <Shine cx={-16} cy={-26} rx={12} ry={5} />
      <Eyes dx={18} y={-5} r={8} />
      <Blush dx={30} y={12} rx={5} />
      <path d="M0 14 v6" {...stroke(L.l, 2.6)} />
      {smile(20, 9, L.l)}
      <Mouth y={23} w={10} h={9} line={L.l} fangs />
      <path d="M-8.5 6 h17 l-8.5 9z" fill="#8e4315" {...stroke('#6f3210', 1.5)} />
    </>
  ),
  Fx: () => <Rings x={100} y={-116} color="#ffb000" />,
}

/* ───────────── elephant ───────────── */
const E = { f: '#aac2e6', l: '#59739c', d: '#93add4', c: '#c8daf2', p: '#f7bfd0' }
const eleEar = (
  <>
    <ellipse cx={-24} rx={34} ry={40} fill={E.f} {...stroke(E.l)} />
    <ellipse cx={-23} rx={22} ry={28} fill={E.p} />
  </>
)
function Trunk({ i }: { i: number }) {
  const w = [24, 21, 18][i], len = [17, 15, 13][i]
  return (
    <B id={`trunk${i + 1}`} y={i === 0 ? 8 : [17, 15][i - 1]}>
      <CapO len={len} w={w} line={E.l} />
      {i < 2 && <Trunk i={i + 1} />}
      <CapF len={len} w={w} fill={E.f} />
      <path d={`M${-w * 0.3} ${len * 0.5} h${w * 0.6}`} {...stroke(E.d, 2.5)} />
      {i === 2 && <ellipse cy={len + 5} rx={5} ry={2.6} fill={E.l} opacity={0.5} />}
    </B>
  )
}
export const elephant: QSpec = {
  body: { rx: 68, ry: 52, fill: E.f, line: E.l, belly: E.c },
  leg: { len: 34, w: 30, fill: E.f, far: E.d, foot: E.c },
  hipF: 36, hipB: -38,
  head: { x: 44, y: -34 },
  tailAt: { x: -64, y: -6 },
  Tail: () => (
    <>
      <Tube d="M0 0 q-12 6 -10 22" w={5} fill={E.f} line={E.l} sw={3} />
      <B id="tail2" x={-10} y={22}>
        <ellipse cy={5} rx={5} ry={7} fill={E.l} />
      </B>
    </>
  ),
  Head: () => (
    <>
      <B id="earL" x={-30} y={-8}>{eleEar}</B>
      <B id="earR" x={30} y={-8}><Mir>{eleEar}</Mir></B>
      <ellipse rx={45} ry={43} fill={E.f} {...stroke(E.l)} />
      <Shine cx={-18} cy={-29} rx={13} ry={6} />
      <Eyes dx={22} y={-8} r={8} />
      <Blush dx={32} y={8} />
      <path d="M-15 16 q-2 14 -13 15 q5 -7 3 -15z M15 16 q2 14 13 15 q-5 -7 -3 -15z" fill="#fff" {...stroke(E.l, 2.5)} />
      <Trunk i={0} />
    </>
  ),
  Fx: () => (
    <>
      <Dust id="dustL" x={28} />
      <Dust id="dustR" x={46} />
    </>
  ),
}

export { SW }
