import { createContext, useContext, type ReactNode } from 'react'
import { B } from '../rig/Rig'
import type { Animator } from '../rig/core'
import { type BSpec, Wearing, useWorn } from './Biped'
import { Blush, Eyes, Mouth, Shine, Tube, stroke } from './parts'

export { Wearing }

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

/* ───────────── clothes ─────────────
   `<Wearing items={['clo_hat', 'clo_coat']}>` round the companion puts these on. Every garment is drawn inside the bone
   it belongs to (hat: head · scarf, T-shirt, dress, coat, shorts: torso + limb colours · cuffs: lower arms · socks, boots:
   lower legs · shoes: feet · umbrella: right hand), so it follows every pose. With nothing worn the drawing is unchanged. */
export const CLO = {
  hat: ['#ffd866', '#c98a1a'], ribbon: ['#ff5d7a', '#c2334f'], coat: ['#2fb3a0', '#167567'], fur: ['#fff3d6', '#d1ad6a'], tee: ['#ff8a3d', '#c2541a'],
  shorts: ['#4fc15a', '#2a8a3a'], shoes: ['#3b9eff', '#1f5fbd'], socks: ['#f0455a', '#b02a3c'], dress: ['#a97bff', '#6a45c8'], boots: ['#ffd23d', '#c98a00'],
  brolly: ['#ff6fa5', '#c9457c'], scarf: ['#f0455a', '#b02a3c'],
} as const
const useOn = () => {
  const w = useWorn()
  return (c: string) => w.includes(`clo_${c}`)
}
const look = (kid: 'boy' | 'girl'): NonNullable<BSpec['look']> => (w) => {
  const on = (c: string) => w.includes(`clo_${c}`)
  const top = on('coat') ? CLO.coat : on('dress') ? CLO.dress : on('tshirt') ? CLO.tee : null
  const arm: Partial<BSpec['arm']> = on('coat') ? { fill: CLO.coat[0], low: CLO.coat[0], upLine: CLO.coat[1], lowLine: CLO.coat[1] } : top ? { fill: top[0], upLine: top[1] } : {}
  const leg: Partial<BSpec['leg']> = on('shorts') ? { fill: CLO.shorts[0], upLine: CLO.shorts[1] } : on('dress') && kid === 'boy' ? { fill: S, upLine: SL } : {}
  if (on('boots')) Object.assign(leg, { low: CLO.boots[0], lowLine: CLO.boots[1], foot: CLO.boots[0], footLine: CLO.boots[1] })
  else {
    if (on('socks')) Object.assign(leg, { low: CLO.socks[0], lowLine: CLO.socks[1] })
    if (on('shoes')) Object.assign(leg, { foot: CLO.shoes[0], footLine: CLO.shoes[1] })
  }
  return { body: top ? { fill: top[0], line: top[1] } : {}, arm, leg }
}
/** a band across the torso (an ellipse 25 × 27) between two heights */
const band = (y0: number, y1: number) => {
  const hw = (y: number) => (23.3 * Math.sqrt(1 - (y / 25.3) ** 2)).toFixed(1)
  return `M-${hw(y0)} ${y0} Q0 ${y0 + 2.5} ${hw(y0)} ${y0} L${hw(y1)} ${y1} Q0 ${y1 + 2.5} -${hw(y1)} ${y1}Z`
}
const DOTS: [number, number][] = [[-12, -9], [11, -13], [2, -1], [-19, 20], [-5, 29], [10, 21], [23, 31], [-27, 36], [0, 15], [15, 38], [-12, 40]]
function Torso({ kid }: { kid: 'boy' | 'girl' }) {
  const on = useOn()
  const dressed = on('coat') || on('dress') || on('tshirt')
  const fy = kid === 'boy' ? -5 : -8
  return (
    <>
      <rect x={-7} y={-39} width={14} height={15} rx={5} fill={S} {...stroke(SL)} />
      {on('shorts') ? (
        <>
          <path d="M-24.1 7 A25 27 0 0 0 24.1 7 Q0 13 -24.1 7Z" fill={CLO.shorts[0]} {...stroke(CLO.shorts[1])} />
          <path d="M-21.5 11.5 Q0 17 21.5 11.5" fill="none" {...stroke('#d8f7c8', 2.4)} />
        </>
      ) : on('dress') ? null : kid === 'boy' ? (
        <path d="M-24.1 7 A25 27 0 0 0 24.1 7 Q0 13 -24.1 7Z" fill={BS.p} {...stroke(BS.pl)} />
      ) : (
        <path d="M-23 5 Q0 10 23 5 L31 28 Q0 38 -31 28Z" fill={GS.p} {...stroke(GS.pl)} />
      )}
      {on('tshirt') && !on('dress') && !on('coat') && <path d={`${band(-14, -9)} ${band(-4, 1)}`} fill="#fff6e0" />}
      {on('dress') && (
        <>
          <path d="M-23 3 Q0 8 23 3 L35 37 Q0 47 -35 37Z" fill={CLO.dress[0]} {...stroke(CLO.dress[1])} />
          {!on('coat') && DOTS.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={2.3} fill="#fff" opacity={0.9} />)}
          <path d="M-23.6 1 Q0 6 23.6 1 L24.4 7 Q0 12 -24.4 7Z" fill={CLO.ribbon[0]} {...stroke(CLO.ribbon[1], 2)} />
        </>
      )}
      {on('coat') && (
        <>
          <path d="M-25 -3 L-30 26 Q0 35 30 26 L25 -3Z" fill={CLO.coat[0]} />
          <path d="M-25.2 -1 L-30 26 Q0 35 30 26 L25.2 -1" fill="none" {...stroke(CLO.coat[1])} />
          <path d="M-27 21.5 Q0 30 27 21.5" fill="none" {...stroke('#55cdbb', 2.4)} />
        </>
      )}
      <Shine cx={-9} cy={-15} rx={8} ry={3.5} />
      <B id="front" y={fy}>
        {!dressed && (kid === 'boy' ? <path d={star} fill="#ffd34d" {...stroke('#d99a00', 2)} /> : <path d={heart} fill="#fff" {...stroke(GS.l, 2)} />)}
        {dressed && (
          <g transform={`translate(0 ${-fy})`}>
            {on('coat') ? (
              <>
                <path d="M0 -17 V31" fill="none" {...stroke(CLO.coat[1], 2.6)} />
                {[-7, 4, 15].map((y) => <circle key={y} cx={6.5} cy={y} r={2.8} fill="#ffd34d" {...stroke('#d99a00', 1.6)} />)}
                <path d="M-21 11 h10 M13 11 h8" fill="none" {...stroke(CLO.coat[1], 2.6)} />
              </>
            ) : on('dress') ? (
              <>
                <path d="M0 5.5 l-8 -5 v10z M0 5.5 l8 -5 v10z" fill="#ffd34d" {...stroke('#d99a00', 1.8)} />
                <circle cy={5.5} r={2.8} fill="#ffd34d" {...stroke('#d99a00', 1.8)} />
              </>
            ) : null}
          </g>
        )}
      </B>
      {on('coat') && <path d="M-18 -28 Q0 -17 18 -28 L20.5 -19.5 Q0 -7 -20.5 -19.5Z" fill={CLO.fur[0]} {...stroke(CLO.fur[1], 2.6)} />}
      {on('scarf') && (
        <>
          <path d="M4 -18 L17 -20 L21.5 7 L8 9Z" fill={CLO.scarf[0]} {...stroke(CLO.scarf[1])} />
          <path d="M7.5 0 L20 -2" fill="none" {...stroke('#fff', 3)} />
          <path d="M-19 -30 Q0 -20 19 -30 L21 -20 Q0 -9 -21 -20Z" fill={CLO.scarf[0]} {...stroke(CLO.scarf[1])} />
          <path d="M-11 -25 l-.6 8 M0 -23.5 v8 M11 -25 l.6 8" fill="none" {...stroke('#fff', 3)} />
        </>
      )}
    </>
  )
}
function Hat() {
  if (!useOn()('hat')) return null
  return (
    <g transform="rotate(-5)">
      <ellipse cy={-25} rx={53} ry={11.5} fill={CLO.hat[0]} {...stroke(CLO.hat[1])} />
      <path d="M-29 -27 C-29 -66 29 -66 29 -27 Q0 -18 -29 -27Z" fill={CLO.hat[0]} {...stroke(CLO.hat[1])} />
      <path d="M-28.8 -31 Q0 -22 28.8 -31 L28 -39 Q0 -30.5 -28 -39Z" fill={CLO.ribbon[0]} {...stroke(CLO.ribbon[1], 2.2)} />
      <path d="M19 -31 l-9 -7 l1 13z M19 -31 l9 -8 l1 13z" fill={CLO.ribbon[0]} {...stroke(CLO.ribbon[1], 2.2)} />
      <Shine cx={-12} cy={-50} rx={10} ry={4} />
      <path d="M-40 -22 q8 4 18 5 M24 -17 q10 -1 17 -5" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.5} />
    </g>
  )
}
function ArmLow() {
  if (!useOn()('coat')) return null
  return <rect x={-8.2} y={7.5} width={16.4} height={7} rx={3.2} fill={CLO.fur[0]} {...stroke(CLO.fur[1], 2)} />
}
function LegLow() {
  const on = useOn()
  if (on('boots')) return <rect x={-9} y={5.5} width={18} height={4.6} rx={2.3} fill="#ffe894" {...stroke(CLO.boots[1], 1.8)} />
  if (on('socks')) return <path d="M-7.5 7.2 h15 v2.4 h-15z M-7.5 11.4 h15 v2.4 h-15z" fill="#fff" />
  return null
}
function Shoe() {
  const on = useOn()
  if (on('boots')) return (
    <>
      <ellipse cy={18.5} rx={13} ry={7.6} fill={CLO.boots[0]} {...stroke(CLO.boots[1])} />
      <path d="M-12 21.5 Q0 29.6 12 21.5 Q0 25.4 -12 21.5Z" fill="#f0a020" {...stroke(CLO.boots[1], 1.6)} />
      <Shine cx={-5} cy={15} rx={4} ry={1.8} />
    </>
  )
  if (on('shoes')) return (
    <>
      <ellipse cy={18} rx={12.6} ry={7.4} fill={CLO.shoes[0]} {...stroke(CLO.shoes[1])} />
      <path d="M-11.6 20.5 Q0 28.8 11.6 20.5 Q0 24.4 -11.6 20.5Z" fill="#fff" {...stroke(CLO.shoes[1], 1.6)} />
      <ellipse cy={20} rx={5} ry={2.4} fill="#fff" />
      <path d="M-3.5 13.8 h7 M-3 16.2 h6" fill="none" {...stroke('#fff', 1.7)} />
    </>
  )
  return null
}
/** shoes, then whatever the scene puts on both feet (skis, rollerblades) */
function Foot() {
  const h = useContext(HoldCtx)
  return <><Shoe />{h?.feet}</>
}
/* The umbrella is drawn upright for the arm pose of holdAnim() (hand frame turned -165°), leaning a little over the head. */
const RIBS = [-62, -37, -12, 12, 37, 62]
export const Umbrella = () => (
  <>
    <Tube d="M0 4 v9 a6 6 0 0 0 12 0" w={4.2} fill="#ffd34d" line="#d99a00" sw={1.8} />
    <Tube d="M0 2 V-104" w={3} fill="#c9d1e4" line="#6d7896" sw={1.8} />
    {RIBS.slice(0, 5).map((x, i) => {
      const x2 = RIBS[i + 1]
      return <path key={x} d={`M0 -143 Q${x * 0.96} -139 ${x} -100 Q${(x + x2) / 2} -112 ${x2} -100 Q${x2 * 0.96} -139 0 -143Z`} fill={i % 2 ? '#fff6fa' : CLO.brolly[0]} {...stroke(CLO.brolly[1], 3)} />
    })}
    <path d="M0 -143 v-7" fill="none" {...stroke(CLO.brolly[1], 4.5)} />
    <Shine cx={-30} cy={-128} rx={11} ry={4} r={-32} />
  </>
)
function Held({ side }: { side: -1 | 1 }) {
  const on = useOn()
  const h = useContext(HoldCtx)
  const thing = side === 1 ? h?.R : h?.L
  return (
    <>
      {side === 1 && on('umbrella') && <g transform="rotate(157)"><Umbrella /></g>}
      {thing && <B id={side < 0 ? 'heldL' : 'heldR'}>{thing}</B>}
    </>
  )
}
/** The arm pose for holding the umbrella up, laid over any action: wrap the kid's animator with it while the umbrella is worn. */
export const holdAnim = (base: Animator): Animator => (t, at, action) => {
  const p = base(t, at, action)
  p.armR = { r: -62 + Math.sin(t * 1.7) * 1.5 }
  p.armR_low = { r: -85 }
  p.armR_end = {}
  return p
}
const WEAR = { ArmLow, Held, LegLow, Foot }

/* Things a scene puts in the companion's hands (toothbrush, microphone, ski poles…) or on both feet. A held thing sits in
   its own bone (heldL / heldR) inside the hand, so it follows every joint; the animator may turn that bone to keep it upright. */
export type Hold = { L?: ReactNode; R?: ReactNode; feet?: ReactNode }
const HoldCtx = createContext<Hold | null>(null)
export const Holding = ({ hold, children }: { hold: Hold | null; children: ReactNode }) => <HoldCtx.Provider value={hold}>{children}</HoldCtx.Provider>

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
  BodyDeco: () => <Torso kid="boy" />,
  look: look('boy'), ...WEAR,
  Head: () => (
    <>
      <Skull />
      <path d="M-39 -1 C-45 -52 45 -52 39 -1 C35 -14 25 -21 14 -17 C6 -25 -8 -25 -15 -16 C-25 -20 -34 -12 -39 -1Z" fill={HAIR} {...stroke(HL)} />
      <path d="M-3 -39 q3 -13 15 -11 q-7 4 -5 13z" fill={HAIR} {...stroke(HL)} />
      <path d="M-24 -30 q10 -9 24 -8" fill="none" stroke="#5a433d" strokeWidth={3.5} strokeLinecap="round" />
      <Face />
      <Back />
      <Hat />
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
  BodyDeco: () => <Torso kid="girl" />,
  look: look('girl'), ...WEAR,
  Head: () => (
    <>
      <Pigtails />
      <Skull />
      <path d="M-39 2 C-46 -54 46 -54 39 2 C37 -14 24 -27 6 -25 C-8 -11 -28 -8 -39 2Z" fill={HAIR} {...stroke(HL)} />
      <path d="M-22 -32 q12 -9 26 -7" fill="none" stroke="#5a433d" strokeWidth={3.5} strokeLinecap="round" />
      <Face />
      <Back />
      <Hat />
    </>
  ),
}
