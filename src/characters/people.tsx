import type { ReactNode } from 'react'
import type { CharDef } from '.'
import { B, Rig } from '../rig/Rig'
import { bipedAnim } from '../rig/animators'
import { type BSpec, Biped, Wearing, bipedOpt, useWorn } from './Biped'
import { Blush, Eyes, Mouth, Shine, stroke } from './parts'
import { HAT, JOBS_THINGS } from './things/big/jobs'

/* The people of the "Who Took The Cookie?" island: teacher, doctor, firefighter, pilot, farmer, chef, police officer, nurse.
   Eight clay people on the same two-legged skeleton as Foxy and the child's companion (Biped + bipedAnim), so every
   action of the app (idle, talk, wave, cheer, oops, walk, clap, shake…) is real joint movement. Each has its own skin,
   hair, face and work clothes; the clothes are drawn inside the bones (torso, lower arms, lower legs, head, hand), so
   they follow every pose.
   Dress for work: `<Wearing items={['plain']}>` round a person shows the same person in plain clothes, without the hat;
   add 'hat' to put the hat on and 'tool' to put the tool in the hand. With nothing "worn" the person is in full uniform. */
export type JobId = 'teacher' | 'doctor' | 'firefighter' | 'pilot' | 'farmer' | 'chef' | 'police' | 'nurse'

type Tone = { s: string; l: string; lip: string }
const FAIR: Tone = { s: '#ffd3ad', l: '#c17a4a', lip: '#b0573c' }
const TAN: Tone = { s: '#f0b888', l: '#a8683c', lip: '#a04a34' }
const BROWN: Tone = { s: '#c98d60', l: '#80492a', lip: '#7e3324' }
const DEEP: Tone = { s: '#a06a44', l: '#5e3519', lip: '#6b2a1e' }
type C2 = readonly [fill: string, line: string]
const GOLD = '#ffd34d', GOLD_L = '#c98a00'
const JEANS: C2 = ['#6b84d8', '#3f55a8']

const Face = ({ t, brow, my = 0 }: { t: Tone; brow: string; my?: number }) => (
  <>
    <Shine cx={-17} cy={-8} rx={9} ry={4} />
    <B id="flush"><ellipse cy={5} rx={31} ry={23} fill="#ff4a3a" opacity={0.32} /></B>
    <B id="browL" x={-15.5} y={-9}><path d="M-6.5 1 q7 -5 13 -1" fill="none" {...stroke(brow, 2.8)} /></B>
    <B id="browR" x={15.5} y={-9}><path d="M6.5 1 q-7 -5 -13 -1" fill="none" {...stroke(brow, 2.8)} /></B>
    <Eyes dx={15} y={4} r={7.5} />
    <Blush dx={26} y={15} rx={6.5} />
    <path d="M-2.5 11 q2.5 2.5 5 0" fill="none" {...stroke(t.l, 2.2)} />
    <B id="smile"><path d={`M-8 ${18 + my} q8 7 16 0`} fill="none" {...stroke(t.lip, 2.6)} /></B>
    <B id="frown"><path d={`M-7 ${23 + my} q7 -7 14 0`} fill="none" {...stroke(t.lip, 2.6)} /></B>
    <Mouth y={19 + my} w={7} h={6} line={t.lip} teeth />
    <B id="tear" x={-16} y={13}><path d="M0 -6 q6 8 0 10 q-6 -2 0 -10z" fill="#7fd0ff" stroke="#2f8fd8" strokeWidth={1.6} /></B>
  </>
)
const Skull = ({ t }: { t: Tone }) => (
  <>
    <ellipse cx={-37} cy={5} rx={7} ry={8.5} fill={t.s} {...stroke(t.l)} />
    <ellipse cx={37} cy={5} rx={7} ry={8.5} fill={t.s} {...stroke(t.l)} />
    <ellipse rx={38} ry={36} fill={t.s} {...stroke(t.l)} />
  </>
)

/* hair, in head coordinates */
const CROP = 'M-39 0 C-45 -52 45 -52 39 0 C37 -9 33 -15 28 -17 Q0 -23 -28 -17 C-33 -15 -37 -9 -39 0Z'
const PART = 'M-39 -1 C-46 -54 46 -54 39 -1 C37 -14 30 -24 16 -25 C2 -25 -14 -24 -22 -16 C-30 -14 -36 -8 -39 -1Z'
const ROUND = 'M-39 -2 C-46 -53 46 -53 39 -2 C34 -18 20 -27 0 -27 C-20 -27 -34 -18 -39 -2Z'
const TUFT = 'M-39 -1 C-45 -52 45 -52 39 -1 C35 -14 25 -21 14 -17 C6 -25 -8 -25 -15 -16 C-25 -20 -34 -12 -39 -1Z'
const gloss = <path d="M-24 -30 q10 -9 24 -8" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.22} />

/* the torso is an ellipse 25 × 27 round 0,0: bands and trousers follow its edge */
const hw = (y: number) => +(23.3 * Math.sqrt(Math.max(0, 1 - (y / 25.3) ** 2))).toFixed(1)
const band = (y0: number, y1: number) => `M${-hw(y0)} ${y0} Q0 ${y0 + 2.5} ${hw(y0)} ${y0} L${hw(y1)} ${y1} Q0 ${y1 + 2.5} ${-hw(y1)} ${y1}Z`
const Pants = ({ c, y = 7 }: { c: C2; y?: number }) => { const x = +(25 * Math.sqrt(1 - (y / 27) ** 2)).toFixed(1); return <path d={`M${-x} ${y} A25 27 0 0 0 ${x} ${y} Q0 ${y + 6} ${-x} ${y}Z`} fill={c[0]} {...stroke(c[1])} /> }
const Neck = ({ t }: { t: Tone }) => <rect x={-7} y={-39} width={14} height={15} rx={5} fill={t.s} {...stroke(t.l)} />
const vee = (w: number, d: number, fill: string) => <path d={`M${-w} -23.5 L0 ${d} L${w} -23.5 Q0 -20 ${-w} -23.5Z`} fill={fill} />
const tie = (fill: string, line: string, y = -21) => <path d={`M-2.6 ${y} h5.2 l2.4 11 l-5 5 l-5 -5z`} fill={fill} {...stroke(line, 1.8)} />
const Hem = ({ c }: { c: C2 }) => (
  <>
    <path d="M-25 -3 L-29.5 26 Q0 35 29.5 26 L25 -3Z" fill={c[0]} />
    <path d="M-25.2 -1 L-29.5 26 Q0 35 29.5 26 L25.2 -1" fill="none" {...stroke(c[1])} />
  </>
)
const dot = (x: number, y: number, fill: string, line: string, r = 2.3) => <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={fill} {...stroke(line, 1.4)} />
const star = (r: number) => Array.from({ length: 10 }, (_, k) => { const a = (k * Math.PI) / 5 - Math.PI / 2, q = k % 2 ? r * 0.45 : r; return `${k ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}` }).join(' ') + 'Z'

type Person = {
  tone: Tone
  hair: C2
  /** hair drawn over the skull */
  Hair: string
  /** hair behind the head (ponytail, braids, puffs): may use the bones earL / earR, which swing */
  Behind?: ReactNode
  /** on the face, under the hat (moustache, freckles) */
  Extra?: ReactNode
  my?: number
  hat: string
  /** the thing held in the hand in the dress-for-work game */
  tool: string
  /** held all the time (the teacher's book) */
  holds?: boolean
  top: C2
  /** lower sleeve; none = bare arm */
  sleeve?: C2
  Cuff?: ReactNode
  leg: C2
  shin?: C2
  shoe: C2
  Boot?: ReactNode
  Torso: ReactNode
  plain: C2
}
const usePlain = () => { const w = useWorn(); return { plain: w.includes('plain'), hat: !w.includes('plain') || w.includes('hat'), tool: w.includes('tool') } }

function spec(p: Person): BSpec {
  const t = p.tone
  const Head = () => {
    const on = usePlain()
    return (
      <>
        {p.Behind}
        <Skull t={t} />
        <path d={p.Hair} fill={p.hair[0]} {...stroke(p.hair[1])} />
        {gloss}
        <Face t={t} brow={p.hair[1]} my={p.my} />
        {p.Extra}
        <B id="backHead"><ellipse rx={39} ry={37} fill={p.hair[0]} {...stroke(p.hair[1])} /></B>
        {on.hat && HAT[p.hat]()}
      </>
    )
  }
  const BodyDeco = () => {
    const on = usePlain()
    if (!on.plain) return <>{p.Torso}<Shine cx={-10} cy={-16} rx={7} ry={3} /></>
    return (
      <>
        <Neck t={t} />
        <Pants c={JEANS} />
        <B id="front"><path d="M-9 -23.5 Q0 -14 9 -23.5" fill="none" {...stroke(p.plain[1], 2.6)} /></B>
        <Shine cx={-10} cy={-14} rx={7} ry={3} />
      </>
    )
  }
  const Held = ({ side }: { side: -1 | 1 }) => {
    const on = usePlain()
    if (side !== -1 || !(on.tool || (p.holds && !on.plain))) return null
    return <g transform="rotate(-14) translate(-2 2) scale(0.5)">{JOBS_THINGS[p.tool]({})}</g>
  }
  const ArmLow = () => (usePlain().plain ? null : <>{p.Cuff}</>)
  const LegLow = () => (usePlain().plain ? null : <>{p.Boot}</>)
  return {
    line: t.l,
    body: { w: 50, h: 54, fill: p.top[0], line: p.top[1] },
    arm: { len: 40, w: 13, fill: p.top[0], hand: t.s, low: p.sleeve?.[0] ?? t.s, upLine: p.top[1], lowLine: p.sleeve?.[1] },
    leg: { len: 30, w: 15, fill: p.leg[0], upLine: p.leg[1], low: (p.shin ?? p.leg)[0], lowLine: (p.shin ?? p.leg)[1], foot: p.shoe[0], footLine: p.shoe[1] },
    headUp: 42,
    Head, BodyDeco, Held, ArmLow, LegLow,
    look: (w) => (w.includes('plain') ? {
      body: { fill: p.plain[0], line: p.plain[1] },
      arm: { fill: p.plain[0], upLine: p.plain[1], low: t.s, lowLine: undefined },
      leg: { fill: JEANS[0], upLine: JEANS[1], low: JEANS[0], lowLine: JEANS[1], foot: '#fff', footLine: '#9aa5b8' },
    } : {}),
  }
}

const braid = (c: C2) => (
  <>
    <ellipse cy={9} rx={7.5} ry={8.5} fill={c[0]} {...stroke(c[1], 3)} />
    <ellipse cy={22} rx={7} ry={8} fill={c[0]} {...stroke(c[1], 3)} />
    <ellipse cy={34} rx={6} ry={7} fill={c[0]} {...stroke(c[1], 3)} />
    <circle cy={41} r={4} fill="#e8475c" {...stroke('#a82a40', 2)} />
    <path d="M-3 45 l-2 7 M3 45 l2 7" fill="none" {...stroke(c[1], 3)} />
  </>
)
const cuffBand = (fill: string, line: string) => <rect x={-8.2} y={8.5} width={16.4} height={6} rx={3} fill={fill} {...stroke(line, 1.8)} />

const H = { brown: ['#6b4630', '#3f2616'], black: ['#33272b', '#1a1216'], auburn: ['#b5532a', '#7a3214'], ginger: ['#e88a3a', '#a85616'], grey: ['#8d8590', '#5a5360'], blond: ['#f2c94c', '#b98a1e'] } satisfies Record<string, C2>
const WHITE: C2 = ['#ffffff', '#aab4c8'], DENIM: C2 = ['#4f7bd6', '#2f55a8'], NAVY: C2 = ['#27408b', '#16255a'], DARK: C2 = ['#3a3f52', '#22263a']

const SPEC: Record<JobId, BSpec> = {
  /* a man with grey hair, round glasses, a green cardigan and a tie, a book in his hand */
  teacher: spec({
    tone: FAIR, hair: H.grey, Hair: PART, hat: 'teacher', tool: 'jb_book', holds: true,
    top: ['#3fae7a', '#237a50'], sleeve: ['#3fae7a', '#237a50'], Cuff: cuffBand('#7fd4a8', '#237a50'),
    leg: ['#8a5a3c', '#5c3a22'], shoe: ['#5a3a22', '#33200f'], plain: ['#ffb86b', '#c9781f'],
    Torso: (
      <>
        <Neck t={FAIR} />
        <Pants c={['#8a5a3c', '#5c3a22']} />
        <B id="front">
          {vee(9, -3, '#fff7e3')}
          {tie('#e8475c', '#a82a40')}
          <path d="M-9 -23.5 L0 -3 L9 -23.5" fill="none" {...stroke('#237a50', 2.6)} />
          <path d="M0 -3 V8" fill="none" {...stroke('#237a50', 2.6)} />
          {dot(4.5, 2.5, GOLD, GOLD_L)}
          <path d="M-19 0 h9 M10 0 h9" fill="none" {...stroke('#237a50', 2.4)} />
        </B>
      </>
    ),
  }),
  /* a woman with dark skin and two curly puffs, a white coat, a head mirror and a stethoscope */
  doctor: spec({
    tone: DEEP, hair: H.black, Hair: ROUND, hat: 'doctor', tool: 'jb_stetho',
    Behind: (
      <>
        <B id="earL" x={-31} y={-27}><circle r={16} fill={H.black[0]} {...stroke(H.black[1])} /></B>
        <B id="earR" x={31} y={-27}><circle r={16} fill={H.black[0]} {...stroke(H.black[1])} /></B>
      </>
    ),
    top: WHITE, sleeve: WHITE, leg: ['#58b8c9', '#2f8a9c'], shoe: ['#fff', '#9aa5b8'], plain: ['#ff8fb8', '#c9457c'],
    Torso: (
      <>
        <Neck t={DEEP} />
        <Hem c={WHITE} />
        <B id="front">
          {vee(10, -1, '#8cc8ff')}
          <path d="M-10 -23.5 L-1.5 0 M10 -23.5 L1.5 0 M0 0 V31" fill="none" {...stroke('#aab4c8', 2.6)} />
          {dot(5, 9, '#d5dbe8', '#8a94a8')}{dot(5, 19, '#d5dbe8', '#8a94a8')}
          <path d="M-20 9 h11 v9 h-11z" fill="none" {...stroke('#aab4c8', 2.2)} />
          <path d="M-16 5 v6" fill="none" {...stroke('#e8392b', 2.6)} />
          <path d="M-8 -24 C-14 -7 -4 3 0 3 C4 3 14 -7 8 -24" fill="none" {...stroke('#27305a', 3.4)} />
          <path d="M0 3 V8" fill="none" {...stroke('#27305a', 3.4)} />
          <circle cy={11.5} r={5} fill="#e3e9f3" {...stroke('#7d8aa3', 2.2)} />
        </B>
      </>
    ),
  }),
  /* a woman with an auburn ponytail, a red helmet, a yellow coat with silver bands and black boots */
  firefighter: spec({
    tone: TAN, hair: H.auburn, Hair: CROP, hat: 'firefighter', tool: 'jb_hose',
    Behind: <B id="earR" x={33} y={2}><path d="M-4 -8 C20 -8 30 16 19 40 C15 27 8 18 -6 13Z" fill={H.auburn[0]} {...stroke(H.auburn[1])} /></B>,
    top: ['#ffc928', '#b8860b'], sleeve: ['#ffc928', '#b8860b'], Cuff: cuffBand('#e9eef5', '#8a94a8'),
    leg: DARK, shoe: ['#2a2236', '#120e1a'], Boot: <rect x={-9} y={6} width={18} height={4.6} rx={2.3} fill="#ffc928" {...stroke('#b8860b', 1.8)} />,
    plain: ['#8fd3ff', '#3b8fd0'],
    Torso: (
      <>
        <Neck t={TAN} />
        <Hem c={['#ffc928', '#b8860b']} />
        <path d="M-28.4 20 Q0 29 28.4 20 L27.6 14 Q0 23 -27.6 14Z" fill="#e9eef5" {...stroke('#8a94a8', 2)} />
        <B id="front">
          <path d={band(-7, -1)} fill="#e9eef5" {...stroke('#8a94a8', 2)} />
          <path d="M0 -18 V31" fill="none" {...stroke('#b8860b', 2.6)} />
          {[-14, 5].map((y) => <rect key={y} x={-5.5} y={y} width={11} height={4.6} rx={2.3} fill="#3a3f52" />)}
        </B>
        <path d="M-16 -27 Q0 -17 16 -27 L18 -19.5 Q0 -8 -18 -19.5Z" fill="#3a3f52" {...stroke('#22263a', 2.6)} />
      </>
    ),
  }),
  /* a man with brown skin, a white captain's cap with gold wings, a navy uniform with gold stripes */
  pilot: spec({
    tone: BROWN, hair: H.black, Hair: CROP, hat: 'pilot', tool: 'jb_wings',
    top: NAVY, sleeve: NAVY, Cuff: <path d="M-6.5 9 h13 M-6.5 13.5 h13" fill="none" stroke={GOLD} strokeWidth={2.6} />,
    leg: ['#1f3275', '#16255a'], shoe: ['#2a2236', '#120e1a'], plain: ['#7be0a0', '#2f9c5c'],
    Torso: (
      <>
        <Neck t={BROWN} />
        <Pants c={['#1f3275', '#16255a']} />
        <B id="front">
          {vee(9, -3, '#fff')}
          {tie('#16255a', '#0c1433')}
          <path d="M-9 -23.5 L-1.5 -3 M9 -23.5 L1.5 -3 M0 -3 V8" fill="none" {...stroke('#16255a', 2.6)} />
          {dot(-5, 2.5, GOLD, GOLD_L)}{dot(5, 2.5, GOLD, GOLD_L)}
          <g transform="translate(-14 -9) scale(0.3)">{JOBS_THINGS.jb_wings({})}</g>
        </B>
        <path d="M-23 -12 l7 -5 M23 -12 l-7 -5" fill="none" stroke={GOLD} strokeWidth={3} strokeLinecap="round" />
      </>
    ),
  }),
  /* a woman with freckles and two ginger braids, a straw hat, a red shirt and blue overalls */
  farmer: spec({
    tone: FAIR, hair: H.ginger, Hair: CROP, hat: 'farmer', tool: 'jb_fork',
    Behind: (
      <>
        <B id="earL" x={-34} y={6}>{braid(H.ginger)}</B>
        <B id="earR" x={34} y={6}>{braid(H.ginger)}</B>
      </>
    ),
    Extra: <>{[[-24, 10], [-19, 13], [-27, 14], [24, 10], [19, 13], [27, 14]].map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={1.3} fill="#c17a4a" />)}</>,
    top: ['#e8574a', '#a8332a'], leg: DENIM, shoe: ['#8a5a2c', '#5c3a18'],
    Boot: <rect x={-9} y={8} width={18} height={4.6} rx={2.3} fill="#a8703a" {...stroke('#5c3a18', 1.8)} />,
    plain: ['#c3a8ff', '#7a5cd0'],
    Torso: (
      <>
        <Neck t={FAIR} />
        <path d="M-12 -22 V3 M12 -22 V3 M-22 -13 H22 M-24.5 -3 H24.5" fill="none" stroke="#ffb0a8" strokeWidth={2} opacity={0.75} />
        <Pants c={DENIM} y={3} />
        <B id="front">
          <path d="M-11 -7 L-14 -23.5 M11 -7 L14 -23.5" fill="none" {...stroke(DENIM[1], 8)} />
          <path d="M-11 -7 L-14 -23.5 M11 -7 L14 -23.5" fill="none" {...stroke(DENIM[0], 4.6)} />
          <rect x={-13.5} y={-10} width={27} height={17} rx={3.5} fill={DENIM[0]} {...stroke(DENIM[1])} />
          <path d="M-6 -3 h12 v5 q-6 3 -12 0z" fill="none" {...stroke(DENIM[1], 2)} />
          {dot(-9.5, -6.5, GOLD, GOLD_L)}{dot(9.5, -6.5, GOLD, GOLD_L)}
        </B>
      </>
    ),
  }),
  /* a man with a curly moustache, a tall white hat, a white jacket, a red neckerchief and an apron */
  chef: spec({
    tone: TAN, hair: H.black, Hair: CROP, hat: 'chef', tool: 'jb_spoon', my: 2,
    Extra: <path d="M0 15.5 C-5 11 -15 12 -19 17.5 C-13 19.5 -6 20 0 17.5 C6 20 13 19.5 19 17.5 C15 12 5 11 0 15.5Z" fill={H.black[0]} {...stroke(H.black[1], 2)} />,
    top: WHITE, sleeve: WHITE, leg: ['#4a4f63', '#2c3042'], shoe: ['#2a2236', '#120e1a'], plain: ['#ffd866', '#c98a1a'],
    Torso: (
      <>
        <Neck t={TAN} />
        <Pants c={['#4a4f63', '#2c3042']} y={10} />
        <path d="M-23.5 6 Q0 10.5 23.5 6 L26.5 27 Q0 36 -26.5 27Z" fill="#f3f6fb" {...stroke('#aab4c8')} />
        <path d="M-10 14 h20 v7 q-10 4 -20 0z" fill="none" {...stroke('#c5cee0', 2.2)} />
        <B id="front">
          <path d="M0 -14 V5" fill="none" {...stroke('#d5dbe8', 2.2)} />
          {[-7, 1].flatMap((y) => [dot(-6, y, '#5b667f', '#2c3042'), dot(6, y, '#5b667f', '#2c3042')])}
        </B>
        <path d="M-15 -26.5 Q0 -17 15 -26.5 L17 -19.5 Q0 -9 -17 -19.5Z" fill="#e8475c" {...stroke('#a82a40', 2.6)} />
        <path d="M0 -14 l-6 9 h12z" fill="#e8475c" {...stroke('#a82a40', 2.2)} />
      </>
    ),
  }),
  /* a woman with brown skin and a dark bob, a blue cap with a gold star, a blue shirt, a tie, a badge and a belt */
  police: spec({
    tone: BROWN, hair: H.brown, Hair: CROP, hat: 'police', tool: 'jb_badge',
    Behind: (
      <>
        <path d="M-36 -10 C-49 4 -47 25 -36 33 C-31 22 -33 6 -31 -8Z" fill={H.brown[0]} {...stroke(H.brown[1])} />
        <path d="M36 -10 C49 4 47 25 36 33 C31 22 33 6 31 -8Z" fill={H.brown[0]} {...stroke(H.brown[1])} />
      </>
    ),
    top: ['#3f7fe8', '#1f4fb0'], sleeve: ['#3f7fe8', '#1f4fb0'], Cuff: cuffBand('#16255a', '#0c1433'),
    leg: ['#1f2f6b', '#141d47'], shoe: ['#2a2236', '#120e1a'], plain: ['#ff9d6b', '#c9571f'],
    Torso: (
      <>
        <Neck t={BROWN} />
        <Pants c={['#1f2f6b', '#141d47']} y={10} />
        <path d={band(5.5, 11)} fill="#1c2030" />
        <rect x={-4.5} y={6} width={9} height={7.5} rx={2} fill={GOLD} {...stroke(GOLD_L, 1.8)} />
        <B id="front">
          <path d="M-10 -24 L0 -15 L-13 -11Z M10 -24 L0 -15 L13 -11Z" fill="#6da0f5" {...stroke('#1f4fb0', 2.2)} />
          {tie('#16255a', '#0c1433', -16)}
          <path d={star(6.5)} transform="translate(13 -3)" fill={GOLD} {...stroke(GOLD_L, 1.8)} />
          <path d="M-19 -5 h9 v6 h-9z" fill="none" {...stroke('#1f4fb0', 2.2)} />
        </B>
      </>
    ),
  }),
  /* a man with blond hair, a white cap with a red cross and mint green scrubs */
  nurse: spec({
    tone: FAIR, hair: H.blond, Hair: TUFT, hat: 'nurse', tool: 'jb_kit',
    top: ['#6fd9c8', '#2f9c8a'], leg: ['#58c4b3', '#2f9c8a'], shoe: ['#fff', '#9aa5b8'], plain: ['#ff8a7a', '#c2483a'],
    Torso: (
      <>
        <Neck t={FAIR} />
        <Pants c={['#58c4b3', '#2f9c8a']} y={12} />
        <B id="front">
          {vee(8, -10, '#fff')}
          <path d="M-8 -23.5 L0 -10 L8 -23.5" fill="none" {...stroke('#2f9c8a', 2.6)} />
          <rect x={5} y={-5} width={13} height={11} rx={2.5} fill="#8be5d6" {...stroke('#2f9c8a', 2.2)} />
          <path d="M10.3 -2.5 h2.4 v2.3 h2.3 v2.4 h-2.3 v2.3 h-2.4 v-2.3 h-2.3 v-2.4 h2.3z" fill="#e8392b" />
          <rect x={-17} y={-6} width={8} height={10} rx={2} fill="#fff" {...stroke('#7d8aa3', 1.8)} />
          <path d="M-15 -1 h4" fill="none" {...stroke('#7d8aa3', 1.6)} />
        </B>
      </>
    ),
  }),
}

const still = () => 0
const JOBS: JobId[] = ['teacher', 'doctor', 'firefighter', 'pilot', 'farmer', 'chef', 'police', 'nurse']
export const PEOPLE = Object.fromEntries(JOBS.map((id, k): [JobId, CharDef] => {
  const s = SPEC[id]
  return [id, { Art: () => <Biped s={s} />, animate: bipedAnim(bipedOpt(s, 31 + k, 62, 128)), speed: still, scene: 'playground', move: 'wave' }]
})) as Record<JobId, CharDef>

/** One of the eight people in a close frame of its own (the shared BOX of <Animal> is much wider than a person). `worn`: see the top of this file. */
export function Person({ id, action = 'idle', actionKey, worn, className, box = '-72 -208 144 222' }: { id: JobId; action?: string; actionKey?: number; worn?: readonly string[]; className?: string; box?: string }) {
  const d = PEOPLE[id]
  const fig = (
    <svg viewBox={box} className={className} aria-hidden style={{ overflow: 'visible' }}>
      <Rig animator={d.animate} action={action} actionKey={actionKey}><d.Art /></Rig>
    </svg>
  )
  return worn ? <Wearing items={worn}>{fig}</Wearing> : fig
}
