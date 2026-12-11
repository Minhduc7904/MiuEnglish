import type { CharDef } from '.'
import { type QOpt, quadAnim, quadSpeed } from '../rig/animators'
import { type Animator, type Pose, arc, bell, blink, clamp, ease, legCycle, seg, strideSpeed, wave } from '../rig/core'
import { B } from '../rig/Rig'
import { type QSpec, Quadruped } from './Quadruped'
import { Blush, CapF, CapO, Eyes, INK, Mir, Mouth, Rings, Shadow, Shine, Tube, fluff, stroke } from './parts'

/* The animals of Animals ★★★: rabbit, horse, sheep, chicken, tiger, bear, mouse, giraffe.
   Seven stand on the four-legged rig (side-view body, front-facing chibi head, two-joint legs);
   the chicken has its own two-legged rig. Every movement is a joint rotation. */
export type MoreId = 'rabbit' | 'horse' | 'sheep' | 'chicken' | 'tiger' | 'bear' | 'mouse' | 'giraffe'

const smile = (y: number, w: number, line: string) => (
  <path d={`M${-w} ${y} q${w / 2} ${w * 0.7} ${w} 0 q${w / 2} ${w * 0.7} ${w} 0`} fill="none" {...stroke(line, 2.6)} />
)
const crouchAngle = (d: number, len: number) => (Math.acos(clamp(1 - d / len, 0, 1)) * 180) / Math.PI

/* ───────────── rabbit ───────────── */
const R = { f: '#fffaf2', l: '#a38169', d: '#ecdccb', p: '#ffb3c1' }
const rabbitEar = (
  <>
    <ellipse cy={-27} rx={10.5} ry={31} fill={R.f} {...stroke(R.l)} />
    <ellipse cy={-25} rx={5} ry={21} fill={R.p} />
  </>
)
const rabbit: QSpec = {
  body: { rx: 44, ry: 34, fill: R.f, line: R.l, belly: '#fff' },
  leg: { len: 24, w: 17, fill: R.f, far: R.d, foot: '#fff' },
  hipF: 24, hipB: -26,
  head: { x: 30, y: -34 },
  tailAt: { x: -40, y: -6 },
  Tail: () => (
    <>
      <path d={fluff(-5, 0, 9, 7, 4)} fill="#fff" {...stroke(R.l, 3)} />
      <B id="tail2" x={-5} />
    </>
  ),
  Head: () => (
    <>
      <B id="earL" x={-15} y={-26} r={-9}>{rabbitEar}</B>
      <B id="earR" x={15} y={-26} r={9}>{rabbitEar}</B>
      <ellipse rx={39} ry={34} fill={R.f} {...stroke(R.l)} />
      <ellipse cy={13} rx={20} ry={13} fill="#fff" />
      <Shine cx={-17} cy={-21} rx={11} ry={5} />
      <Eyes dx={18} y={-4} r={8} />
      <Blush dx={29} y={10} />
      <path d="M-22 12 h-17 M-22 17 l-16 6 M22 12 h17 M22 17 l16 6" {...stroke(R.l, 2)} opacity={0.5} />
      <rect x={-4.5} y={14} width={9} height={7.5} rx={2.2} fill="#fff" {...stroke(R.l, 1.8)} />
      <path d="M0 14 v7" {...stroke(R.l, 1.4)} />
      {smile(13.5, 7, R.l)}
      <Mouth y={16} w={6} h={6} line={R.l} />
      <path d="M-5 5 h10 l-5 6z" fill="#ff7d93" {...stroke('#d95a73', 1.5)} />
    </>
  ),
}

/* ───────────── horse ───────────── */
const H = { f: '#cf8f4f', l: '#6b3c18', d: '#b67a3b', m: '#5a3319', ml: '#3a1f0d', c: '#f8e3c4', k: '#4a2c14' }
const horseEar = (
  <>
    <path d="M-10 10 Q-12 -14 1 -27 Q12 -12 10 8Z" fill={H.f} {...stroke(H.l)} />
    <path d="M-4 5 Q-5 -9 1 -17 Q6 -8 5 4Z" fill="#f4b7a0" />
  </>
)
const horse: QSpec = {
  body: { rx: 60, ry: 37, fill: H.f, line: H.l, belly: '#e3ac72' },
  leg: { len: 44, w: 17, fill: H.f, far: H.d, foot: H.k },
  hipF: 33, hipB: -36,
  head: { x: 46, y: -46 },
  tailAt: { x: -55, y: -12 },
  Tail: () => (
    <>
      <Tube d="M0 0 q-22 2 -24 34" w={13} fill={H.m} line={H.ml} sw={3} />
      <B id="tail2" x={-24} y={34}>
        <Tube d="M0 0 q1 16 -7 26" w={11} fill={H.m} line={H.ml} sw={3} />
      </B>
    </>
  ),
  Head: () => (
    <>
      <path d="M-14 -40 C-44 -40 -52 -8 -46 22 C-42 34 -30 34 -26 22 C-30 4 -26 -20 -8 -30Z" fill={H.m} {...stroke(H.ml)} />
      <B id="earL" x={-23} y={-35} r={-12}>{horseEar}</B>
      <B id="earR" x={23} y={-35} r={12}>{horseEar}</B>
      <ellipse rx={37} ry={43} fill={H.f} {...stroke(H.l)} />
      <path d="M-6 -41 Q0 -44 6 -41 Q10 -20 5 4 Q0 8 -5 4 Q-10 -20 -6 -41Z" fill="#fff3dc" />
      <Shine cx={-19} cy={-25} rx={10} ry={5} />
      <Eyes dx={21} y={-8} r={8} />
      <Blush dx={31} y={5} />
      <ellipse cy={26} rx={28} ry={19} fill={H.c} {...stroke('#c9a57c', 3)} />
      <ellipse cx={-11} cy={21} rx={3.4} ry={4.8} fill="#b98a66" />
      <ellipse cx={11} cy={21} rx={3.4} ry={4.8} fill="#b98a66" />
      <path d="M-10 33 q10 7 20 0" fill="none" {...stroke('#9a6b48', 2.6)} />
      <Mouth y={33} w={9} h={6} line="#9a6b48" teeth />
      <path d="M-13 -38 C-12 -52 12 -54 15 -40 C16 -30 10 -22 6 -18 C5 -26 0 -28 -3 -22 C-6 -30 -13 -30 -13 -38Z" fill={H.m} {...stroke(H.ml)} />
    </>
  ),
}

/* ───────────── sheep ───────────── */
const S = { w: '#fffaf0', wl: '#9c8674', ws: '#efe3d2', f: '#7a6560', fl: '#4c3a37', d: '#66534f' }
const sheepEar = <path d="M4 -3 q-22 -10 -32 4 q12 13 32 5z" fill={S.f} {...stroke(S.fl)} />
const sheep: QSpec = {
  body: { rx: 56, ry: 42, fill: S.w, line: S.wl, belly: S.w },
  leg: { len: 28, w: 15, fill: S.f, far: S.d, foot: '#3d2e2c' },
  hipF: 28, hipB: -30,
  head: { x: 46, y: -30 },
  tailAt: { x: -58, y: -6 },
  Tail: () => (
    <>
      <path d={fluff(-4, 0, 10, 7, 5)} fill={S.w} {...stroke(S.wl, 3)} />
      <B id="tail2" x={-4} />
    </>
  ),
  Deco: () => (
    <>
      <g transform="scale(1.2 0.92)">
        <path d={fluff(0, 0, 48, 12, 11)} fill={S.w} stroke={S.wl} strokeWidth={3.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </g>
      <path d="M-34 -8 q8 -9 16 0 M-8 -20 q8 -9 16 0 M-22 14 q8 -9 16 0 M8 6 q8 -9 16 0 M-44 16 q6 -7 12 0" fill="none" {...stroke(S.ws, 4)} />
    </>
  ),
  Head: () => (
    <>
      <B id="earL" x={-27} y={-12} r={-14}>{sheepEar}</B>
      <B id="earR" x={27} y={-12} r={14}><Mir>{sheepEar}</Mir></B>
      <ellipse cy={2} rx={32} ry={36} fill={S.f} {...stroke(S.fl)} />
      <Shine cx={-15} cy={-8} rx={8} ry={4} />
      <ellipse cx={-14} cy={-2} rx={10.5} ry={11.5} fill="#fff" />
      <ellipse cx={14} cy={-2} rx={10.5} ry={11.5} fill="#fff" />
      <Eyes dx={14} y={-1} r={7} />
      <Blush dx={24} y={14} rx={5} />
      <path d="M-5 15 h10 l-5 5z" fill="#3d2e2c" />
      <path d="M0 20 v4 M-8 25 q4 4 8 -1 q4 5 8 1" fill="none" {...stroke('#3d2e2c', 2.4)} />
      <Mouth y={26} w={6} h={5} line="#3d2e2c" />
      <path d={fluff(0, -30, 21, 8, 8)} fill={S.w} {...stroke(S.wl)} />
      <path d="M-10 -32 q6 -7 12 0 M2 -24 q5 -6 10 0" fill="none" {...stroke(S.ws, 3.5)} />
    </>
  ),
}

/* ───────────── tiger ───────────── */
const T = { f: '#ff9d33', l: '#8f4310', d: '#ee8521', s: '#4b2a15', c: '#fff5df' }
const tigerEar = (
  <>
    <circle r={13.5} fill={T.f} {...stroke(T.l)} />
    <circle cy={1.5} r={7.5} fill={T.c} />
  </>
)
const tiger: QSpec = {
  body: { rx: 60, ry: 38, fill: T.f, line: T.l, belly: T.c },
  leg: { len: 36, w: 21, fill: T.f, far: T.d, foot: T.c },
  hipF: 32, hipB: -34,
  head: { x: 44, y: -40 },
  tailAt: { x: -54, y: -8 },
  Tail: () => (
    <>
      <Tube d="M0 0 q-26 4 -30 -22" w={9} fill={T.f} line={T.l} sw={3} />
      <path d="M-17 -6 v8.6 M-30.6 -8.4 l8 -4.6" fill="none" stroke={T.s} strokeWidth={4.5} />
      <B id="tail2" x={-30} y={-22}>
        <Tube d="M0 0 q-2 -12 8 -18" w={9} fill={T.s} line={T.l} sw={3} />
      </B>
    </>
  ),
  Deco: () => (
    <path d="M-36 -30 q9 10 5 26 q-9 -8 -5 -26z M-17 -36 q10 12 5 30 q-10 -10 -5 -30z M3 -37 q10 12 5 30 q-10 -10 -5 -30z M23 -34 q8 10 4 24 q-8 -8 -4 -24z M-50 -14 q8 6 6 18 q-8 -6 -6 -18z" fill={T.s} />
  ),
  Head: () => (
    <>
      <B id="earL" x={-33} y={-31}>{tigerEar}</B>
      <B id="earR" x={33} y={-31}>{tigerEar}</B>
      <path d="M-40 -4 L-58 8 L-45 12 L-55 24 L-36 24Z M40 -4 L58 8 L45 12 L55 24 L36 24Z" fill={T.c} {...stroke(T.l)} />
      <ellipse rx={46} ry={41} fill={T.f} {...stroke(T.l)} />
      <path d="M-45 2 q5 12 15 18 q-2 10 6 16 q-16 2 -25 -14 q-2 -10 4 -20z M45 2 q-5 12 -15 18 q2 10 -6 16 q16 2 25 -14 q2 -10 -4 -20z" fill={T.c} />
      <path d="M-4 -40 q4 10 4 19 q0 -9 4 -19z M-17 -37 q6 8 7 15 q-9 -4 -7 -15z M17 -37 q-6 8 -7 15 q9 -4 7 -15z M-45 -6 q10 0 14 5 q-9 3 -14 -5z M45 -6 q-10 0 -14 5 q9 3 14 -5z M-41 -20 q9 -1 13 3 q-8 4 -13 -3z M41 -20 q-9 -1 -13 3 q8 4 13 -3z" fill={T.s} />
      <ellipse cy={17} rx={24} ry={16} fill={T.c} />
      <Shine cx={-20} cy={-27} rx={11} ry={5} />
      <Eyes dx={20} y={-5} r={8.5} />
      <Blush dx={33} y={12} rx={5} />
      <path d="M0 14 v6" {...stroke(T.l, 2.6)} />
      {smile(20, 9, T.l)}
      <Mouth y={23} w={10} h={9} line={T.l} fangs />
      <path d="M-8 6 h16 l-8 8.5z" fill="#ff7d93" {...stroke('#c5506a', 1.5)} />
    </>
  ),
  Fx: () => <Rings x={104} y={-113} color="#ff9d33" />,
}

/* ───────────── bear ───────────── */
const Be = { f: '#a8703f', l: '#573215', d: '#925e30', c: '#f3d8ae', e: '#e5b182' }
const bearEar = (
  <>
    <circle r={16} fill={Be.f} {...stroke(Be.l)} />
    <circle cy={1} r={8.5} fill={Be.e} />
  </>
)
const bear: QSpec = {
  body: { rx: 66, ry: 50, fill: Be.f, line: Be.l, belly: '#c99562' },
  leg: { len: 30, w: 27, fill: Be.f, far: Be.d, foot: '#8a5a30' },
  hipF: 34, hipB: -38,
  head: { x: 46, y: -40 },
  tailAt: { x: -63, y: -6 },
  Tail: () => (
    <>
      <circle cx={-2} r={10} fill={Be.f} {...stroke(Be.l)} />
      <B id="tail2" x={-2} />
    </>
  ),
  Head: () => (
    <>
      <B id="earL" x={-36} y={-33}>{bearEar}</B>
      <B id="earR" x={36} y={-33}>{bearEar}</B>
      <ellipse rx={49} ry={45} fill={Be.f} {...stroke(Be.l)} />
      <ellipse cy={18} rx={25} ry={19} fill={Be.c} />
      <Shine cx={-20} cy={-30} rx={13} ry={6} />
      <Eyes dx={22} y={-7} r={7.5} />
      <Blush dx={36} y={11} />
      <path d="M0 13 v8" {...stroke(Be.l, 2.6)} />
      {smile(21, 9, Be.l)}
      <Mouth y={24} w={9} h={8} line={Be.l} />
      <ellipse cy={9} rx={10.5} ry={7.5} fill={INK} />
      <ellipse cx={-3} cy={6.5} rx={3.4} ry={1.9} fill="#fff" opacity={0.7} />
    </>
  ),
}

/* ───────────── mouse ───────────── */
const M = { f: '#b7bfd1', l: '#5c657e', d: '#a1aabf', c: '#f6f8fc', p: '#ffb5c8', pl: '#d27c95' }
const mouseEar = (
  <>
    <circle r={21} fill={M.f} {...stroke(M.l)} />
    <circle cx={1} cy={1} r={13} fill={M.p} />
  </>
)
const mouse: QSpec = {
  body: { rx: 40, ry: 27, fill: M.f, line: M.l, belly: M.c },
  leg: { len: 16, w: 12, fill: M.f, far: M.d, foot: M.p },
  hipF: 22, hipB: -24,
  head: { x: 30, y: -28 },
  tailAt: { x: -37, y: 2 },
  Tail: () => (
    <>
      <Tube d="M0 0 q-22 10 -32 -6" w={4.5} fill={M.p} line={M.pl} sw={2.5} />
      <B id="tail2" x={-32} y={-6}>
        <Tube d="M0 0 q-8 -16 6 -26" w={3.5} fill={M.p} line={M.pl} sw={2.5} />
      </B>
    </>
  ),
  Head: () => (
    <>
      <B id="earL" x={-27} y={-22}>{mouseEar}</B>
      <B id="earR" x={27} y={-22}><Mir>{mouseEar}</Mir></B>
      <ellipse rx={35} ry={30} fill={M.f} {...stroke(M.l)} />
      <ellipse cy={12} rx={18} ry={11.5} fill={M.c} />
      <Shine cx={-15} cy={-19} rx={10} ry={4.5} />
      <Eyes dx={15} y={-4} r={7.5} />
      <Blush dx={25} y={9} rx={5} />
      <path d="M-19 10 h-17 M-19 15 l-16 6 M19 10 h17 M19 15 l16 6" {...stroke(M.l, 1.8)} opacity={0.55} />
      <rect x={-4} y={13.5} width={8} height={6.5} rx={2} fill="#fff" {...stroke(M.l, 1.6)} />
      {smile(13, 6, M.l)}
      <Mouth y={15} w={5} h={5} line={M.l} />
      <circle cy={7} r={4.6} fill="#ff7d93" {...stroke('#d95a73', 1.5)} />
    </>
  ),
}

/* ───────────── giraffe (the long neck is part of the body; the head sits on top of it) ───────────── */
const Gi = { f: '#ffd45c', l: '#a36a17', d: '#f1be42', s: '#c8762a', c: '#fff2cc' }
const giraffeEar = (
  <>
    <path d="M4 -3 q-20 -12 -30 0 q10 14 30 6z" fill={Gi.f} {...stroke(Gi.l)} />
    <path d="M-3 0 q-12 -5 -18 1 q8 6 18 2z" fill="#f7b79c" />
  </>
)
const horn = (
  <>
    <Tube d="M0 0 L2 -15" w={6} fill={Gi.f} line={Gi.l} sw={3} />
    <circle cx={2.5} cy={-18} r={6} fill={Gi.s} {...stroke(Gi.l, 3)} />
  </>
)
const giraffe: QSpec = {
  body: { rx: 44, ry: 28, fill: Gi.f, line: Gi.l, belly: Gi.c },
  leg: { len: 46, w: 14, fill: Gi.f, far: Gi.d, foot: '#7d4f1c' },
  hipF: 24, hipB: -27,
  head: { x: 40, y: -80 },
  tailAt: { x: -41, y: -8 },
  Tail: () => (
    <>
      <Tube d="M0 0 q-12 4 -11 24" w={5} fill={Gi.f} line={Gi.l} sw={3} />
      <B id="tail2" x={-11} y={24}>
        <ellipse cy={7} rx={5.5} ry={9} fill={Gi.s} {...stroke(Gi.l, 2.5)} />
      </B>
    </>
  ),
  Deco: () => (
    <>
      <path d="M10 -27 Q21 -52 28 -80 L51 -80 Q48 -45 41.5 -10 L28 2Z" fill={Gi.f} />
      <path d="M10.5 -27.4 Q21 -52 28 -80 M51 -80 Q48 -45 41.6 -9.6" fill="none" {...stroke(Gi.l)} />
      <path d="M13 -30 Q20 -50 25 -68" fill="none" {...stroke(Gi.s, 5)} />
      <ellipse cx={34} cy={-36} rx={6.5} ry={8} fill={Gi.s} />
      <ellipse cx={40} cy={-55} rx={5} ry={6.5} fill={Gi.s} />
      <ellipse cx={29} cy={-17} rx={6} ry={6} fill={Gi.s} />
      <ellipse cx={-24} cy={-8} rx={10} ry={8} fill={Gi.s} />
      <ellipse cx={-3} cy={-14} rx={8} ry={6.5} fill={Gi.s} />
      <ellipse cx={-10} cy={5} rx={7} ry={5.5} fill={Gi.s} />
      <ellipse cx={12} cy={2} rx={7.5} ry={6} fill={Gi.s} />
      <ellipse cx={-33} cy={8} rx={5} ry={4.5} fill={Gi.s} />
    </>
  ),
  Head: () => (
    <>
      <g transform="translate(-11 -22) rotate(-10)">{horn}</g>
      <g transform="translate(11 -22) rotate(10)"><Mir>{horn}</Mir></g>
      <B id="earL" x={-25} y={-12} r={-8}>{giraffeEar}</B>
      <B id="earR" x={25} y={-12} r={8}><Mir>{giraffeEar}</Mir></B>
      <ellipse rx={31} ry={29} fill={Gi.f} {...stroke(Gi.l)} />
      <ellipse cx={-3} cy={-21} rx={5} ry={3.6} fill={Gi.s} />
      <ellipse cx={9} cy={-23} rx={3.6} ry={2.6} fill={Gi.s} />
      <Shine cx={-15} cy={-17} rx={8} ry={4} />
      <Eyes dx={16} y={-5} r={7.5} />
      <Blush dx={25} y={5} rx={5} />
      <ellipse cy={15} rx={23} ry={14.5} fill={Gi.c} {...stroke('#d9a85a', 3)} />
      <ellipse cx={-8} cy={11} rx={2.6} ry={3.6} fill="#c58f4a" />
      <ellipse cx={8} cy={11} rx={2.6} ry={3.6} fill="#c58f4a" />
      <path d="M-8 19 q8 6 16 0" fill="none" {...stroke('#a8742f', 2.4)} />
      <Mouth y={19} w={7} h={5} line="#a8742f" />
    </>
  ),
}

/* ───────────── chicken (two real legs with knees; the head bobs on a neck joint) ───────────── */
const K = { f: '#fffdf4', l: '#ad8558', d: '#f0e4cc', r: '#f4483f', rl: '#b02a24', k: '#ffae2b', kl: '#c9730f' }
function ChickLeg({ id, x, far }: { id: string; x: number; far?: boolean }) {
  const fill = far ? '#f09a1c' : K.k
  return (
    <B id={id} x={x} y={-30}>
      <CapO len={13} w={7} line={K.kl} sw={3} />
      <B id={`${id}_low`} y={13}>
        <CapO len={13} w={6} line={K.kl} sw={3} />
        <CapF len={13} w={6} fill={fill} />
        <path d="M-5 12.5 L12 13.5 Q16 17.5 11 17.5 L-6 17.5 Q-9 15 -5 12.5Z" fill={fill} {...stroke(K.kl, 3)} />
      </B>
      <CapF len={13} w={7} fill={fill} />
    </B>
  )
}
function Chicken() {
  return (
    <>
      <Shadow rx={44} />
      <B id="root">
        <ChickLeg id="legR" x={9} far />
        <B id="body" y={-54}>
          <B id="tail" x={-30} y={-8}>
            <path d="M8 12 C-10 8 -30 -8 -30 -30 C-22 -28 -17 -22 -14 -16 C-17 -28 -13 -38 -4 -42 C0 -34 2 -24 3 -16 C4 -24 8 -30 14 -32 C16 -18 14 -4 10 8Z" fill={K.f} {...stroke(K.l)} />
          </B>
          <ellipse rx={39} ry={31} fill={K.f} {...stroke(K.l)} />
          <ellipse cx={8} cy={14} rx={25} ry={14} fill={K.d} opacity={0.7} />
          <Shine cx={-10} cy={-19} rx={13} ry={5} r={-10} />
          <B id="neck" x={18} y={-8}>
            <B id="head" x={9} y={-32}>
              <path d="M-13 -14 C-18 -28 -6 -32 -3 -24 C-2 -36 12 -36 11 -24 C18 -28 22 -16 14 -10Z" fill={K.r} {...stroke(K.rl, 3)} />
              <B id="wattle" x={15} y={10}>
                <path d="M-4 0 Q-7 14 0 16 Q7 14 4 0Z" fill={K.r} {...stroke(K.rl, 3)} />
              </B>
              <B id="jaw" x={16} y={5}>
                <path d="M0 0 L13 1.5 L0 7Z" fill="#f08a1c" {...stroke(K.kl, 2.5)} />
              </B>
              <path d="M16 -5 L35 3 L16 6.5Z" fill={K.k} {...stroke(K.kl, 2.5)} />
              <circle r={22} fill={K.f} {...stroke(K.l)} />
              <Shine cx={-8} cy={-12} rx={8} ry={3.6} />
              <Eyes dx={0} x={7} y={-4} r={7.5} one />
              <Blush dx={0} x={6} y={10} rx={5} />
            </B>
          </B>
          <B id="wing" x={-8} y={-5} r={74}>
            <path d="M-12 0 C-15 16 -9 28 -5 32 C-3 28 -1 26 0 30 C2 27 4 26 6 29 C12 22 15 12 12 0 C8 -9 -8 -9 -12 0Z" fill={K.d} {...stroke(K.l)} />
          </B>
        </B>
        <ChickLeg id="legL" x={-7} />
      </B>
    </>
  )
}
const CH = { f: 2, A: 22, duty: 0.6, len: 30 }
const chickenAnim: Animator = (t, at, action) => {
  const h = (t + 1.3) % 3.6
  const p: Pose = {
    root: {}, shadow: {},
    body: { sy: 1 + wave(t, 0.35) * 0.015 },
    neck: { r: wave(t, 0.25) * 2.5 },
    head: { r: bell(h, 1.7, 2.3) * 13 },
    eyes: { sy: blink(t, 14) }, jaw: {},
    wattle: { r: wave(t, 0.5) * 6 },
    tail: { r: wave(t, 0.7) * 6 },
    wing: {}, legL: {}, legL_low: {}, legR: {}, legR_low: {},
  }
  if (action === 'walk') {
    const { f, A, duty } = CH
    const a = legCycle(at * f, A, duty), b = legCycle(at * f + 0.5, A, duty)
    p.legL = { r: a.r }; p.legL_low = { r: a.lift * 58 }
    p.legR = { r: b.r }; p.legR_low = { r: b.lift * 58 }
    const th = wave(at, f * 2, 0.1)
    p.root = { y: 1 - Math.abs(wave(at, f * 2)) * 1.5 }
    p.body = { r: wave(at, f) * 2 }
    p.neck = { r: th * 10 }
    p.head = { r: -th * 10 }
    p.wattle = { r: -wave(at, f * 2, -0.05) * 16 }
    p.tail = { r: wave(at, f * 2) * 9 }
    p.wing = { r: wave(at, f) * 5 }
  } else if (action === 'talk') {
    const k = Math.abs(wave(at, 3.6))
    p.jaw = { r: 22 * k }
    p.neck = { r: -5 + wave(at, 1.8) * 4 }
    p.head = { r: -4 }
    p.wattle = { r: wave(at, 3.6) * 14 }
    p.tail = { r: wave(at, 4) * 10 }
    p.wing = { r: -8 * k }
  } else if (action === 'cheer') {
    const c = (at % 0.8) / 0.8
    const cr = c < 0.28 ? ease.out(c / 0.28) : c < 0.36 ? 1 - seg(c, 0.28, 0.36) : c > 0.8 ? bell(c, 0.8, 1) * 0.7 : 0
    const air = arc(c, 0.33, 0.8)
    const d = 26 * 0.3 * cr, a = crouchAngle(d, 26)
    p.legL = { r: -a + 16 * air }; p.legL_low = { r: 2 * a + 20 * air }
    p.legR = { r: -a - 16 * air }; p.legR_low = { r: 2 * a + 20 * air }
    p.root = { y: d - 24 * air }
    p.body = { sy: 1 - cr * 0.07 + air * 0.03, sx: 1 + cr * 0.04 }
    p.wing = { r: -28 - 36 * Math.abs(wave(at, 6)) * (0.3 + air), sy: 1.15 }
    p.jaw = { r: 14 }
    p.neck = { r: -6 * air }
    p.wattle = { r: wave(at, 5) * 18 }
    p.tail = { r: -10 * air + wave(at, 5) * 6 }
    p.shadow = { sx: 1 - air * 0.22, o: 1 - air * 0.35 }
  } else if (action === 'oops') {
    const k = ease.out(seg(at, 0, 0.25))
    p.neck = { r: 9 * k }
    p.head = { r: 9 * k }
    p.eyes = { sy: 0.55 }
    p.wing = { r: 10 * k }
    p.tail = { r: 16 * k }
  }
  return p
}
const chickenSpeed = (action: string) => (action === 'walk' ? strideSpeed(CH.len, CH.A, CH.duty, CH.f) : 0)

/* ───────────── animators ───────────── */
const LEGS = ['fl', 'fr', 'bl', 'br'] as const
/** the four-legged animator plus a sorry little "oops": head and ears droop, tail hangs */
const withOops = (base: Animator, droop = 20): Animator => (t, at, action) => {
  const p = base(t, at, action)
  if (action === 'oops') {
    const k = ease.out(seg(at, 0, 0.25))
    p.head = { r: 8 * k, y: 4 * k }
    p.earL = { r: -droop * k }; p.earR = { r: droop * k }
    p.eyes = { sy: 0.55 }
    p.tail = { r: -14 * k }; p.tail2 = { r: -8 * k }
    p.body = { sy: 1 - 0.02 * k }
  }
  return p
}
/** rabbit: a real hop. Crouch on folded legs, push off, stretch in the air, fold again to land. */
const HOP = { T: 1.15, up: 0.32, down: 0.8, H: 44, v: 250 }
const rabbitAnim = (o: QOpt): Animator => {
  const base = withOops(quadAnim(o), 34)
  return (t, at, action) => {
    const p = base(t, at, 'jump' === action ? 'idle' : action)
    if (action !== 'jump') return p
    const c = (at % HOP.T) / HOP.T
    const cr = c < 0.24 ? ease.out(c / 0.24) : c < HOP.up ? 1 - seg(c, 0.24, HOP.up) : c > HOP.down ? bell(c, HOP.down, 1) * 0.75 : 0
    const s = seg(c, HOP.up, HOP.down), air = 4 * s * (1 - s), k = Math.cos(Math.PI * s)
    const d = o.len * 0.42 * cr, a = crouchAngle(d, o.len)
    for (const id of LEGS) {
      const front = id[0] === 'f'
      p[`leg_${id}`] = { r: -a + air * (front ? -34 - 12 * k : 12 + 40 * k) }
      p[`leg_${id}_low`] = { r: 2 * a + air * (front ? 12 : 26 - 14 * k) }
    }
    p.root = { y: d - HOP.H * air, r: -11 * k * Math.sin(Math.PI * s) }
    p.body = { sy: 1 - cr * 0.09 + air * 0.03, sx: 1 + cr * 0.05 }
    p.head = { y: cr * 3 - air * 2, r: 0 }
    p.earL = { r: cr * 10 - air * 30 }; p.earR = { r: -cr * 10 + air * 30 }
    p.tail = { r: -16 * air }
    p.mouth = { sx: 1, sy: 0.75 * air }
    p.shadow = { sx: 1 - air * 0.3, o: 1 - air * 0.45 }
    return p
  }
}
const rabbitSpeed = (o: QOpt) => (action: string, at: number) => {
  if (action !== 'jump') return quadSpeed(o)(action)
  const c = (at % HOP.T) / HOP.T
  return c > HOP.up && c < HOP.down ? HOP.v : 0
}

const quad = (s: QSpec, o: QOpt, scene: CharDef['scene'], move: string, droop?: number): CharDef => ({ Art: () => <Quadruped s={s} />, animate: withOops(quadAnim(o), droop), speed: quadSpeed(o), scene, move })
const RAB: QOpt = { seed: 11, len: 24, walk: [1.6, 22, 0.62], run: [3, 32, 0.36], gait: 'gallop', wag: 0.6 }

export const MORE: Record<MoreId, CharDef> = {
  rabbit: { Art: () => <Quadruped s={rabbit} />, animate: rabbitAnim(RAB), speed: rabbitSpeed(RAB), scene: 'meadow', move: 'jump' },
  horse: quad(horse, { seed: 12, len: 44, walk: [1, 20, 0.64], run: [2.2, 34, 0.34], gait: 'gallop', wag: 0.7 }, 'farm', 'run', 12),
  sheep: quad(sheep, { seed: 13, len: 28, walk: [1.3, 21, 0.64], run: [2.6, 28, 0.45], gait: 'trot', wag: 1.2 }, 'farm', 'walk'),
  chicken: { Art: Chicken, animate: chickenAnim, speed: chickenSpeed, scene: 'farm', move: 'walk' },
  tiger: quad(tiger, { seed: 15, len: 36, walk: [1.15, 24, 0.62], run: [2.4, 38, 0.32], gait: 'gallop', wag: 0.8 }, 'jungle', 'roar', 12),
  bear: quad(bear, { seed: 16, len: 30, walk: [0.95, 22, 0.66], run: [1.9, 28, 0.45], gait: 'trot', wag: 0.4 }, 'jungle', 'walk', 10),
  mouse: quad(mouse, { seed: 17, len: 16, walk: [2.2, 24, 0.6], run: [3.6, 34, 0.36], gait: 'gallop', wag: 1 }, 'meadow', 'run', 16),
  giraffe: quad(giraffe, { seed: 18, len: 46, walk: [0.85, 18, 0.66], run: [1.7, 26, 0.45], gait: 'trot', wag: 0.8 }, 'savanna', 'walk', 16),
}
