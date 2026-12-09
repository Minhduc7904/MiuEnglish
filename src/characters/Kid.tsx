import type { ReactNode } from 'react'
import { B } from '../rig/Rig'
import type { BSpec } from './Biped'
import { Blush, Eyes, Mouth, Shine, stroke } from './parts'

/* The child's companion: a boy and a girl built on the same skeleton as Foxy, so every
   body action (sit, clap, turn around, touch your toes…) is real joint movement. */
const S = '#ffd3ad', SL = '#c17a4a', HAIR = '#3d2b27', HL = '#231815', LIP = '#b0573c'

const Face = () => (
  <>
    <Shine cx={-17} cy={-8} rx={9} ry={4} />
    <B id="flush"><ellipse cy={5} rx={31} ry={23} fill="#ff4a3a" opacity={0.32} /></B>
    <B id="browL" x={-15.5} y={-9}><path d="M-6.5 1 q7 -5 13 -1" fill="none" {...stroke(HL, 2.8)} /></B>
    <B id="browR" x={15.5} y={-9}><path d="M6.5 1 q-7 -5 -13 -1" fill="none" {...stroke(HL, 2.8)} /></B>
    <Eyes dx={15} y={4} r={7.5} />
    <Blush dx={26} y={15} rx={6.5} />
    <path d="M-2.5 11 q2.5 2.5 5 0" fill="none" {...stroke(SL, 2.2)} />
    <B id="smile"><path d="M-8 18 q8 7 16 0" fill="none" {...stroke(LIP, 2.6)} /></B>
    <B id="frown"><path d="M-7 23 q7 -7 14 0" fill="none" {...stroke(LIP, 2.6)} /></B>
    <Mouth y={19} w={7} h={6} line={LIP} teeth />
    <B id="tear" x={-16} y={13}><path d="M0 -6 q6 8 0 10 q-6 -2 0 -10z" fill="#7fd0ff" stroke="#2f8fd8" strokeWidth={1.6} /></B>
  </>
)
const Skull = () => (
  <>
    <ellipse cx={-37} cy={5} rx={7} ry={8.5} fill={S} {...stroke(SL)} />
    <ellipse cx={37} cy={5} rx={7} ry={8.5} fill={S} {...stroke(SL)} />
    <ellipse rx={38} ry={36} fill={S} {...stroke(SL)} />
  </>
)
/** what we see when the child has turned round: hair all over */
const Back = ({ children }: { children?: ReactNode }) => (
  <B id="backHead">
    <ellipse rx={39} ry={37} fill={HAIR} {...stroke(HL)} />
    <path d="M-22 -14 q10 -12 26 -8 M-6 8 q12 -6 24 2" fill="none" stroke="#5a433d" strokeWidth={3.5} strokeLinecap="round" />
    {children}
  </B>
)
const star = 'M0 -9 l2.7 5.6 6.1 .8 -4.5 4.2 1.1 6 -5.4 -3 -5.4 3 1.1 -6 -4.5 -4.2 6.1 -.8z'
const heart = 'M0 7 c-13 -9 -8 -17 0 -11 c8 -6 13 2 0 11z'

/* ───────────── boy ───────────── */
const BS = { f: '#3b9eff', l: '#1f5fbd', p: '#2b3f8f', pl: '#18245e' }
export const boy: BSpec = {
  line: SL,
  body: { w: 50, h: 54, fill: BS.f, line: BS.l },
  arm: { len: 40, w: 13, fill: BS.f, hand: S, low: S, upLine: BS.l },
  leg: { len: 30, w: 15, fill: BS.p, foot: '#ff5d5d', low: S, footLine: '#b93030', upLine: BS.pl },
  headUp: 42,
  BodyDeco: () => (
    <>
      <rect x={-7} y={-39} width={14} height={15} rx={5} fill={S} {...stroke(SL)} />
      <path d="M-24.1 7 A25 27 0 0 0 24.1 7 Q0 13 -24.1 7Z" fill={BS.p} {...stroke(BS.pl)} />
      <Shine cx={-9} cy={-15} rx={8} ry={3.5} />
      <B id="front" y={-5}><path d={star} fill="#ffd34d" {...stroke('#d99a00', 2)} /></B>
    </>
  ),
  Head: () => (
    <>
      <Skull />
      <path d="M-39 -1 C-45 -52 45 -52 39 -1 C35 -14 25 -21 14 -17 C6 -25 -8 -25 -15 -16 C-25 -20 -34 -12 -39 -1Z" fill={HAIR} {...stroke(HL)} />
      <path d="M-3 -39 q3 -13 15 -11 q-7 4 -5 13z" fill={HAIR} {...stroke(HL)} />
      <path d="M-24 -30 q10 -9 24 -8" fill="none" stroke="#5a433d" strokeWidth={3.5} strokeLinecap="round" />
      <Face />
      <Back />
    </>
  ),
}

/* ───────────── girl ───────────── */
const GS = { f: '#ff7fb0', l: '#d14d85', p: '#8a6cff', pl: '#5a40c8' }
const pigtail = (
  <>
    <path d="M2 4 q-22 6 -24 -10 q0 -16 14 -17 q14 1 13 15z" fill={HAIR} {...stroke(HL)} />
    <path d="M2 4 l-10 -6 v13z M2 4 l10 -6 v13z" fill="#ffd34d" {...stroke('#d99a00', 2.2)} />
    <circle cx={2} cy={4} r={3.4} fill="#ffd34d" {...stroke('#d99a00', 2.2)} />
  </>
)
const Pigtails = () => (
  <>
    <B id="earL" x={-31} y={-31}>{pigtail}</B>
    <B id="earR" x={31} y={-31}><g transform="scale(-1 1)">{pigtail}</g></B>
  </>
)
export const girl: BSpec = {
  line: SL,
  body: { w: 50, h: 54, fill: GS.f, line: GS.l },
  arm: { len: 40, w: 13, fill: GS.f, hand: S, low: S, upLine: GS.l },
  leg: { len: 30, w: 15, fill: S, foot: '#ffc83a', low: '#fff', footLine: '#d18a00' },
  headUp: 42,
  BodyDeco: () => (
    <>
      <rect x={-7} y={-39} width={14} height={15} rx={5} fill={S} {...stroke(SL)} />
      <path d="M-23 5 Q0 10 23 5 L31 28 Q0 38 -31 28Z" fill={GS.p} {...stroke(GS.pl)} />
      <Shine cx={-9} cy={-15} rx={8} ry={3.5} />
      <B id="front" y={-8}><path d={heart} fill="#fff" {...stroke(GS.l, 2)} /></B>
    </>
  ),
  Head: () => (
    <>
      <Pigtails />
      <Skull />
      <path d="M-39 2 C-46 -54 46 -54 39 2 C37 -14 24 -27 6 -25 C-8 -11 -28 -8 -39 2Z" fill={HAIR} {...stroke(HL)} />
      <path d="M-22 -32 q12 -9 26 -7" fill="none" stroke="#5a433d" strokeWidth={3.5} strokeLinecap="round" />
      <Face />
      <Back />
    </>
  ),
}
