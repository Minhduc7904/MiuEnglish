import type { ReactNode } from 'react'
import type { ThingDraw } from '..'
import { Shine, stroke } from '../../parts'

/* The pictures of the jobs island ("Who Took The Cookie?"): SVG centred on 0,0 inside about -48…48.
   The hats are drawn once, in the coordinates of a person's head (an ellipse 38 × 36 round 0,0): people.tsx puts them
   on the rigged people, and here the same drawings are framed as things for the dress-for-work game. */
const GOLD = '#ffd34d', GOLD_L = '#c98a00', STEEL = '#e3e9f3', STEEL_L = '#7d8aa3', NAVY = '#27408b', NAVY_L = '#16255a', RED = '#e8392b', RED_L = '#9c1d14'
const star = (r: number) => Array.from({ length: 10 }, (_, k) => { const a = (k * Math.PI) / 5 - Math.PI / 2, q = k % 2 ? r * 0.45 : r; return `${k ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}` }).join(' ') + 'Z'
const cross = (x: number, y: number, r: number, c = RED) => { const a = (r * 2) / 3; return <path d={`M${x - r / 3} ${y - r} h${a} v${a} h${a} v${a} h${-a} v${a} h${-a} v${-a} h${-a} v${-a} h${a}z`} fill={c} /> }

const cap = (crown: string, line: string, band: string, badge: ReactNode) => (
  <>
    <path d="M-41 -28 C-53 -66 53 -66 41 -28 Q0 -19 -41 -28Z" fill={crown} {...stroke(line)} />
    <path d="M-40.5 -29 Q0 -20 40.5 -29 L39.5 -19 Q0 -10 -39.5 -19Z" fill={band} {...stroke(NAVY_L, 3)} />
    <path d="M-34 -18 Q0 -10 34 -18 Q27 -8 0 -6 Q-27 -8 -34 -18Z" fill="#1c2340" {...stroke('#0e1226', 3)} />
    <path d="M-22 -13 Q0 -8.5 22 -13" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.35} />
    <Shine cx={-18} cy={-47} rx={11} ry={4.5} />
    {badge}
  </>
)
const wings = (
  <>
    <path d="M-3 0 C-12 -8 -24 -8 -30 -4 C-26 -3 -24 0 -22 2 C-18 1 -16 3 -14 5 C-10 4 -6 5 -3 6Z M3 0 C12 -8 24 -8 30 -4 C26 -3 24 0 22 2 C18 1 16 3 14 5 C10 4 6 5 3 6Z" fill={GOLD} {...stroke(GOLD_L, 2.4)} />
    <circle cy={2} r={6.5} fill={GOLD} {...stroke(GOLD_L, 2.4)} />
    <circle cy={2} r={2.6} fill="#fff" opacity={0.8} />
  </>
)

/** hats and what sits on the face, in head coordinates */
export const HAT: Record<string, () => ReactNode> = {
  teacher: () => (
    <>
      <path d="M-27 2 L-37 -1 M27 2 L37 -1 M-4.5 3 q4.5 -4 9 0" fill="none" {...stroke('#3a2e5c', 3)} />
      <circle cx={-15.5} cy={4} r={11.5} fill="#fff" fillOpacity={0.28} {...stroke('#3a2e5c', 3.2)} />
      <circle cx={15.5} cy={4} r={11.5} fill="#fff" fillOpacity={0.28} {...stroke('#3a2e5c', 3.2)} />
      <path d="M-22 -2 q4 -4 8 -3 M9 -2 q4 -4 8 -3" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
    </>
  ),
  doctor: () => (
    <>
      <path d="M-37.5 -11 Q0 -27 37.5 -11" fill="none" {...stroke('#3d4a68', 8)} />
      <path d="M-37.5 -11 Q0 -27 37.5 -11" fill="none" {...stroke('#6f7fa3', 4)} />
      <circle cx={13} cy={-27} r={12.5} fill={STEEL} {...stroke(STEEL_L)} />
      <circle cx={13} cy={-27} r={4.2} fill="#aab6cc" {...stroke(STEEL_L, 2)} />
      <Shine cx={8} cy={-32} rx={4.5} ry={2.2} />
    </>
  ),
  firefighter: () => (
    <>
      <path d="M-41 -14 C-46 -68 46 -68 41 -14 Q0 -26 -41 -14Z" fill={RED} {...stroke(RED_L)} />
      <path d="M-5 -55 Q0 -61 5 -55 L4.5 -24 h-9z" fill="#ff5d4d" {...stroke(RED_L, 2.6)} />
      <path d="M-48 -12 Q0 -29 48 -12 Q52 -3 45 -4 Q0 -19 -45 -4 Q-52 -3 -48 -12Z" fill="#c92a1e" {...stroke(RED_L)} />
      <path d="M0 -45 l11 4 v9 q0 9 -11 13 q-11 -4 -11 -13 v-9z" fill={GOLD} {...stroke(GOLD_L, 2.6)} />
      <path d={star(5.5)} transform="translate(0 -32)" fill="#fff" />
      <Shine cx={-22} cy={-45} rx={9} ry={4} r={-35} />
    </>
  ),
  pilot: () => cap('#fff', '#9aa5b8', NAVY, <g transform="translate(0 -40) scale(0.62)">{wings}</g>),
  farmer: () => (
    <g transform="rotate(-4)">
      <ellipse cy={-24} rx={54} ry={12} fill="#f2cf73" {...stroke('#b98a2c')} />
      <path d="M-29 -27 C-30 -66 30 -66 29 -27 Q0 -18 -29 -27Z" fill="#f7da86" {...stroke('#b98a2c')} />
      <path d="M-28.8 -31 Q0 -22 28.8 -31 L28 -39 Q0 -30.5 -28 -39Z" fill="#e8475c" {...stroke('#a82a40', 2.2)} />
      <path d="M-18 -52 q6 -6 14 -6 M-22 -44 q10 -8 26 -8 M-44 -22 q8 4 16 5 M26 -17 q10 -1 18 -5 M-8 -14 q8 1 16 0" fill="none" stroke="#c99a3a" strokeWidth={2.2} strokeLinecap="round" />
      <Shine cx={-12} cy={-50} rx={9} ry={3.5} />
    </g>
  ),
  chef: () => (
    <>
      <path d="M-33 -43 C-52 -47 -50 -68 -31 -65 C-27 -78 0 -80 5 -69 C16 -80 43 -73 38 -59 C50 -54 46 -41 33 -43 Q0 -36 -33 -43Z" fill="#fff" {...stroke('#9aa5b8')} />
      <path d="M-33 -44 Q0 -37 33 -44 L33.5 -28 Q0 -20 -33.5 -28Z" fill="#fff" {...stroke('#9aa5b8')} />
      <path d="M-16 -47 q-2 -9 2 -15 M4 -45 q-1 -11 2 -19 M22 -47 q1 -8 -2 -13" fill="none" stroke="#d5dbe8" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M-27 -32 Q0 -25 27 -32" fill="none" stroke="#d5dbe8" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  police: () => cap('#2f6fe0', '#1a47a8', '#16255a', (
    <>
      <path d="M-34 -24.5 Q0 -15.5 34 -24.5" fill="none" stroke="#fff" strokeWidth={3.4} strokeDasharray="5 5" opacity={0.9} />
      <path d={star(10)} transform="translate(0 -42)" fill={GOLD} {...stroke(GOLD_L, 2.2)} />
    </>
  )),
  nurse: () => (
    <>
      <path d="M-29 -28 Q0 -19 29 -28 L33 -52 Q0 -62 -33 -52Z" fill="#fff" {...stroke('#9aa5b8')} />
      <path d="M-30 -34 Q0 -25 30 -34" fill="none" stroke="#bfe9e0" strokeWidth={3} strokeLinecap="round" />
      {cross(0, -43, 8.5)}
    </>
  ),
}
/** how each hat is framed as a thing: [dy, scale] */
const FRAME: Record<string, [number, number]> = { teacher: [-5, 1.15], doctor: [26, 1.1], firefighter: [36, 0.95], pilot: [36, 0.98], farmer: [34, 0.84], chef: [54, 1], police: [36, 0.98], nurse: [56, 1.38] }
const hatThing = (id: string): ThingDraw => () => <g transform={`translate(0 ${FRAME[id][0]}) scale(${FRAME[id][1]})`}>{HAT[id]()}</g>

const Wheel = ({ x, y, r, hub = STEEL }: { x: number; y: number; r: number; hub?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="jb-wheel">
      <circle r={r} fill="#3a3f52" {...stroke('#1c2030')} />
      <circle r={r * 0.5} fill={hub} {...stroke(STEEL_L, 2)} />
      <path d={`M0 ${-r * 0.5} V${r * 0.5} M${-r * 0.5} 0 H${r * 0.5}`} stroke={STEEL_L} strokeWidth={2} strokeLinecap="round" />
    </g>
  </g>
)
const cookie = (x = 0, y = 0, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={30} fill="#d99a4e" {...stroke('#8a5a2c')} />
    <path d="M-20 -14 a26 26 0 0 1 22 -12" fill="none" stroke="#f0c07a" strokeWidth={4} strokeLinecap="round" />
    {[[-12, -8, 5], [10, -12, 4.5], [14, 8, 5.5], [-6, 12, 5], [-18, 6, 3.5], [2, -1, 3.8]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#5a3418" />)}
  </g>
)
const lid = (
  <>
    <rect x={-32} y={-30} width={64} height={11} rx={5} fill="#ff6f5e" {...stroke('#b8402f')} />
    <circle cy={-36} r={7} fill="#ff6f5e" {...stroke('#b8402f')} />
  </>
)
const jar = (full: boolean) => (
  <>
    <path d="M-30 -22 Q-40 -12 -40 4 V30 Q-40 44 -26 44 H26 Q40 44 40 30 V4 Q40 -12 30 -22Z" fill="#dff3ff" fillOpacity={0.85} {...stroke('#6fa6d0')} />
    {full
      ? <>{cookie(-14, 26, 0.42)}{cookie(14, 28, 0.42)}{cookie(0, 10, 0.44)}{cookie(-18, -2, 0.38)}{cookie(17, 0, 0.4)}</>
      : [[-20, 38, 3], [-6, 40, 2.2], [10, 38, 3.2], [22, 40, 2.2], [0, 35, 1.8]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#c98d48" />)}
    <path d="M-40 4 V30 Q-40 44 -26 44 H26 Q40 44 40 30 V4" fill="none" {...stroke('#6fa6d0')} />
    <rect x={-27} y={-2} width={54} height={22} rx={6} fill="#fff7e3" {...stroke('#c99a3a', 2.6)} />
    <g transform="translate(0 9) scale(0.3)">{cookie()}</g>
    <Shine cx={-33} cy={24} rx={3} ry={10} r={0} />
    {full ? lid : <g transform="translate(20 4) rotate(24)">{lid}</g>}
  </>
)

export const JOBS_THINGS: Record<string, ThingDraw> = {
  /* ── the four rides: seen from the side, driving to the right; the wheels can turn (class jb-wheel) ── */
  ride_firetruck: () => (
    <>
      <path d="M-44 -30 H10 M-44 -21 H10" fill="none" {...stroke('#8a93a8', 4)} />
      {[-36, -24, -12, 0].map((x) => <path key={x} d={`M${x} -30 v9`} stroke="#8a93a8" strokeWidth={3.4} strokeLinecap="round" />)}
      <rect x={22} y={-31} width={10} height={8} rx={3} fill="#58b8ff" {...stroke('#1f6fb8', 2.6)} />
      <path d="M-46 -16 H14 V22 H-46Z" fill={RED} {...stroke(RED_L)} />
      <path d="M14 -24 H31 Q44 -22 46 -4 V22 H14Z" fill="#f04a3a" {...stroke(RED_L)} />
      <path d="M20 -18 H30 Q38 -16 40 -4 H20Z" fill="#cfeeff" {...stroke('#1f6fb8', 2.6)} />
      <path d="M-45 4 H45" stroke="#fff" strokeWidth={5} />
      <circle cx={-28} cy={-5} r={6.5} fill={GOLD} {...stroke(GOLD_L, 2.4)} />
      <path d="M-14 -10 h20 v9 h-20z" fill="#ffd9d4" {...stroke(RED_L, 2.4)} />
      <rect x={42} y={10} width={6} height={8} rx={2} fill={GOLD} {...stroke(GOLD_L, 2)} />
      <Wheel x={-26} y={24} r={12} /><Wheel x={26} y={24} r={12} />
    </>
  ),
  ride_plane: () => (
    <>
      <path d="M-36 -8 L-46 -34 H-32 L-18 -10Z" fill="#3b9eff" {...stroke('#1f5fbd')} />
      <path d="M-46 0 Q-46 -13 -30 -13 H16 Q42 -11 47 2 Q42 13 16 13 H-30 Q-46 13 -46 0Z" fill="#fff" {...stroke('#7d8aa3')} />
      <path d="M-44 5 Q-20 9 16 8 Q36 8 45 4 Q40 13 16 13 H-30 Q-42 13 -44 5Z" fill="#3b9eff" />
      <path d="M24 -8 Q36 -7 41 -1 H24Z" fill="#8fd3ff" {...stroke('#1f5fbd', 2.4)} />
      {[-22, -9, 4].map((x) => <circle key={x} cx={x} cy={-3} r={4} fill="#8fd3ff" {...stroke('#1f5fbd', 2.2)} />)}
      <path d="M-4 5 L-24 34 H-8 L18 5Z" fill="#3b9eff" {...stroke('#1f5fbd')} />
      <rect x={-12} y={17} width={16} height={9} rx={4.5} fill="#ff6f5e" {...stroke('#b8402f', 2.4)} />
      <path d="M-40 2 l-8 10 h10 l6 -8z" fill="#3b9eff" {...stroke('#1f5fbd', 2.6)} />
      <g transform="translate(48 1)"><g className="jb-prop"><ellipse rx={2.6} ry={15} fill="#5b667f" {...stroke('#2a3145', 2)} /></g></g>
      <circle cx={47} cy={1} r={3.2} fill={GOLD} {...stroke(GOLD_L, 2)} />
      <Shine cx={-12} cy={-9} rx={16} ry={2.2} r={0} />
    </>
  ),
  ride_tractor: () => (
    <>
      <path d="M24 -8 V-30" fill="none" {...stroke('#5b667f', 6)} />
      <rect x={20} y={-36} width={8} height={7} rx={2.5} fill="#3a3f52" />
      <path d="M-40 -40 H-2 V-33 H-40Z" fill="#2f9e44" {...stroke('#1c6b2c')} />
      <path d="M-36 -34 H-6 V2 H-36Z" fill="#cfeeff" {...stroke('#1c6b2c')} />
      <path d="M-21 -34 V2" stroke="#1c6b2c" strokeWidth={3} />
      <path d="M-8 -12 H34 Q42 -12 42 -4 V16 H-8Z" fill="#4fc15a" {...stroke('#1c6b2c')} />
      <path d="M-40 0 H0 V18 H-40Z" fill="#4fc15a" {...stroke('#1c6b2c')} />
      <path d="M2 -3 h28 M2 4 h28" stroke="#2f9e44" strokeWidth={3} strokeLinecap="round" />
      <rect x={38} y={-2} width={6} height={8} rx={2} fill={GOLD} {...stroke(GOLD_L, 2)} />
      <Wheel x={-22} y={14} r={22} hub={GOLD} /><Wheel x={30} y={24} r={12} hub={GOLD} />
    </>
  ),
  ride_ambulance: () => (
    <>
      <rect x={-8} y={-33} width={12} height={9} rx={3.5} fill="#58b8ff" {...stroke('#1f6fb8', 2.6)} />
      <path d="M-46 -25 H14 L34 -8 Q46 -5 46 6 V22 H-46Z" fill="#fff" {...stroke('#7d8aa3')} />
      <path d="M16 -19 L31 -6 H16Z" fill="#cfeeff" {...stroke('#1f6fb8', 2.6)} />
      <path d="M-45 8 H45 V15 H-45Z" fill={RED} />
      <circle cx={-18} cy={-8} r={12} fill="#fff" {...stroke(RED_L, 2.4)} />
      {cross(-18, -8, 8)}
      <rect x={41} y={9} width={6} height={7} rx={2} fill={GOLD} {...stroke(GOLD_L, 2)} />
      <Wheel x={-24} y={24} r={12} /><Wheel x={26} y={24} r={12} />
    </>
  ),

  /* ── cookies ── */
  jb_cookie: () => cookie(0, 0, 1.3),
  jb_jar: () => jar(true),
  jb_jar_empty: () => jar(false),
  jb_crumbs: () => <>{[[-22, 6, 6], [-4, -8, 4.5], [10, 10, 7], [26, -4, 4], [-12, 22, 3.5], [20, 24, 3]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#d99a4e" {...stroke('#8a5a2c', 2.4)} />)}</>,
  job_chef: () => (
    <>
      <g transform="translate(-4 46) scale(0.95)">{HAT.chef()}</g>
      {cookie(22, 28, 0.62)}
    </>
  ),

  /* ── hats and tools of the eight jobs (dress for work) ── */
  jb_glasses: hatThing('teacher'), jb_mirror: hatThing('doctor'), jb_helmet: hatThing('firefighter'), jb_pilotcap: hatThing('pilot'),
  jb_strawhat: hatThing('farmer'), jb_chefhat: hatThing('chef'), jb_policecap: hatThing('police'), jb_nursecap: hatThing('nurse'),
  jb_book: () => (
    <>
      <path d="M-30 -38 H24 Q32 -38 32 -30 V40 H-22 Q-30 40 -30 32Z" fill="#3b9eff" {...stroke('#1f5fbd')} />
      <path d="M-22 32 H32 V40 H-22 Q-28 40 -28 36 Q-28 32 -22 32Z" fill="#fff7e3" {...stroke('#1f5fbd', 2.6)} />
      <path d="M-20 -38 V30" stroke="#1f5fbd" strokeWidth={3} />
      <rect x={-10} y={-24} width={32} height={26} rx={5} fill="#fff7e3" {...stroke('#1f5fbd', 2.6)} />
      <text x={6} y={-5} fontSize={17} fontWeight={800} textAnchor="middle" fill="#e2571c" fontFamily="'Baloo 2', sans-serif">ABC</text>
      <path d={star(7)} transform="translate(6 16)" fill={GOLD} {...stroke(GOLD_L, 2)} />
    </>
  ),
  jb_stetho: () => (
    <>
      <path d="M-22 -36 C-26 -4 -14 12 0 12 C14 12 26 -4 22 -36" fill="none" {...stroke('#27305a', 8)} />
      <path d="M-22 -36 C-26 -4 -14 12 0 12 C14 12 26 -4 22 -36" fill="none" {...stroke('#5b79c9', 4)} />
      <path d="M0 12 V20 Q0 34 14 32" fill="none" {...stroke('#27305a', 8)} />
      <path d="M0 12 V20 Q0 34 14 32" fill="none" {...stroke('#5b79c9', 4)} />
      <circle cx={-22} cy={-38} r={5} fill="#27305a" /><circle cx={22} cy={-38} r={5} fill="#27305a" />
      <circle cx={24} cy={30} r={13} fill={STEEL} {...stroke(STEEL_L)} />
      <circle cx={24} cy={30} r={6} fill="#aab6cc" {...stroke(STEEL_L, 2)} />
    </>
  ),
  jb_hose: () => (
    <>
      <circle cx={-6} cy={8} r={30} fill="none" {...stroke(RED_L, 13)} />
      <circle cx={-6} cy={8} r={30} fill="none" {...stroke('#f04a3a', 7)} />
      <circle cx={-6} cy={8} r={15} fill="none" {...stroke(RED_L, 11)} />
      <circle cx={-6} cy={8} r={15} fill="none" {...stroke('#f04a3a', 5.5)} />
      <path d="M18 -14 L32 -30" fill="none" {...stroke(RED_L, 13)} />
      <path d="M18 -14 L32 -30" fill="none" {...stroke('#f04a3a', 7)} />
      <path d="M26 -36 l12 12 l8 -12 l-8 -8z" fill={GOLD} {...stroke(GOLD_L, 2.8)} />
    </>
  ),
  jb_wings: () => <g transform="translate(0 -2) scale(1.45)">{wings}</g>,
  jb_fork: () => (
    <>
      <path d="M0 -6 V44" fill="none" {...stroke('#7a4520', 9)} />
      <path d="M0 -6 V44" fill="none" {...stroke('#b9743a', 4.5)} />
      <path d="M-20 -42 V-16 Q-20 -6 0 -6 Q20 -6 20 -16 V-42 M0 -44 V-6" fill="none" {...stroke(STEEL_L, 8)} />
      <path d="M-20 -42 V-16 Q-20 -6 0 -6 Q20 -6 20 -16 V-42 M0 -44 V-6" fill="none" {...stroke(STEEL, 3.6)} />
    </>
  ),
  jb_spoon: () => (
    <g transform="rotate(18)">
      <path d="M0 -8 V42" fill="none" {...stroke('#7a4520', 10)} />
      <path d="M0 -8 V42" fill="none" {...stroke('#d9a05a', 5)} />
      <ellipse cy={-26} rx={17} ry={21} fill="#d9a05a" {...stroke('#7a4520')} />
      <ellipse cy={-25} rx={10} ry={14} fill="#c08544" />
      <Shine cx={-7} cy={-33} rx={3} ry={7} r={10} />
    </g>
  ),
  jb_badge: () => (
    <>
      <path d="M0 -42 L32 -30 V-2 Q32 28 0 42 Q-32 28 -32 -2 V-30Z" fill="#3f7fe8" {...stroke('#1a47a8')} />
      <path d="M0 -33 L24 -24 V-2 Q24 21 0 33 Q-24 21 -24 -2 V-24Z" fill="none" stroke="#fff" strokeWidth={2.4} opacity={0.6} />
      <path d={star(19)} transform="translate(0 -2)" fill={GOLD} {...stroke(GOLD_L, 2.6)} />
    </>
  ),
  jb_kit: () => (
    <>
      <path d="M-14 -22 V-32 Q-14 -38 -8 -38 H8 Q14 -38 14 -32 V-22" fill="none" {...stroke('#7d8aa3', 6)} />
      <rect x={-40} y={-24} width={80} height={60} rx={12} fill="#fff" {...stroke('#7d8aa3')} />
      <path d="M-40 -6 H40" stroke="#d5dbe8" strokeWidth={3} />
      <circle cy={8} r={17} fill="#ffe1dd" />
      {cross(0, 8, 13)}
      <Shine cx={-26} cy={-15} rx={8} ry={3} r={0} />
    </>
  ),

  /* ── things for helping ── */
  jb_hay: () => (
    <>
      <path d="M-38 -14 Q-40 -30 -22 -28 Q-10 -40 6 -30 Q26 -38 34 -22 Q44 -12 38 8 V28 Q0 38 -38 28Z" fill="#f2cf73" {...stroke('#b98a2c')} />
      <path d="M-26 -12 l6 16 M-8 -18 l-4 20 M10 -16 l6 18 M26 -10 l-6 14 M-18 10 l4 14 M2 8 l-2 18 M20 10 l2 12" fill="none" stroke="#c99a3a" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M-38 6 Q0 16 38 6" fill="none" {...stroke('#e8475c', 4.5)} />
    </>
  ),
  jb_bandage: () => (
    <g transform="rotate(-24)">
      <rect x={-44} y={-15} width={88} height={30} rx={15} fill="#f7c9a0" {...stroke('#b97a4a')} />
      <rect x={-15} y={-15} width={30} height={30} fill="#fff3e3" {...stroke('#b97a4a', 2.6)} />
      {[[-32, -5], [-26, 5], [-36, 5], [28, -5], [34, 5], [24, 5]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2} fill="#c98d5c" />)}
      <path d="M0 5 c-9 -6 -6 -12 0 -8 c6 -4 9 2 0 8z" fill="#ff6f8f" />
    </g>
  ),
  jb_soup: () => (
    <>
      <path d="M-14 -24 q-6 -8 0 -14 M2 -26 q-6 -8 0 -16 M18 -24 q-6 -8 0 -14" fill="none" stroke="#b9c5d9" strokeWidth={4} strokeLinecap="round" />
      <path d="M-42 -8 H42 Q42 34 0 36 Q-42 34 -42 -8Z" fill="#ff8a5e" {...stroke('#b8482a')} />
      <ellipse cy={-8} rx={42} ry={11} fill="#ffd27a" {...stroke('#b8482a')} />
      {[[-18, -9, 4], [4, -6, 4.5], [20, -10, 3.5], [-4, -12, 3]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#5fc86a' : '#ff6b5e'} />)}
      <path d="M-30 12 Q0 22 30 12" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </>
  ),
  jb_thermo: () => (
    <g transform="rotate(35)">
      <rect x={-8} y={-40} width={16} height={62} rx={8} fill="#fff" {...stroke('#7d8aa3')} />
      <circle cy={28} r={14} fill={RED} {...stroke(RED_L)} />
      <path d="M0 26 V-22" stroke={RED} strokeWidth={6} strokeLinecap="round" />
      <path d="M8 -28 h6 M8 -16 h6 M8 -4 h6" stroke="#7d8aa3" strokeWidth={2.6} strokeLinecap="round" />
    </g>
  ),
  jb_teddy: () => (
    <>
      <circle cx={-24} cy={-30} r={11} fill="#c98d5c" {...stroke('#7d4a26')} /><circle cx={24} cy={-30} r={11} fill="#c98d5c" {...stroke('#7d4a26')} />
      <ellipse cy={22} rx={26} ry={24} fill="#c98d5c" {...stroke('#7d4a26')} />
      <ellipse cy={26} rx={14} ry={14} fill="#f2d2a8" />
      <ellipse cx={-27} cy={12} rx={8} ry={13} fill="#c98d5c" {...stroke('#7d4a26')} transform="rotate(24 -27 12)" /><ellipse cx={27} cy={12} rx={8} ry={13} fill="#c98d5c" {...stroke('#7d4a26')} transform="rotate(-24 27 12)" />
      <circle cy={-14} r={27} fill="#c98d5c" {...stroke('#7d4a26')} />
      <ellipse cy={-6} rx={12} ry={9.5} fill="#f2d2a8" />
      <ellipse cy={-10} rx={4.5} ry={3.2} fill="#3a2418" />
      <circle cx={-10} cy={-19} r={3.4} fill="#3a2418" /><circle cx={10} cy={-19} r={3.4} fill="#3a2418" />
    </>
  ),
  jb_kitten: () => (
    <>
      <path d="M-22 -22 L-28 -44 L-8 -32Z M22 -22 L28 -44 L8 -32Z" fill="#ffb24d" {...stroke('#b86a12')} />
      <ellipse cy={-12} rx={28} ry={24} fill="#ffb24d" {...stroke('#b86a12')} />
      <ellipse cx={-10} cy={-14} rx={4} ry={5.5} fill="#2a2236" /><ellipse cx={10} cy={-14} rx={4} ry={5.5} fill="#2a2236" />
      <circle cx={-11.5} cy={-16} r={1.6} fill="#fff" /><circle cx={8.5} cy={-16} r={1.6} fill="#fff" />
      <path d="M-3 -5 h6 l-3 4z" fill="#ff7fa0" />
      <path d="M0 -1 q-4 5 -8 2 M0 -1 q4 5 8 2 M-34 -8 h-10 M-34 -2 l-9 4 M34 -8 h10 M34 -2 l9 4" fill="none" stroke="#b86a12" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M-40 10 H40 L32 40 Q0 46 -32 40Z" fill="#c98d48" {...stroke('#7a4520')} />
      <path d="M-36 20 Q0 28 36 20 M-33 30 Q0 38 33 30 M-18 12 l4 30 M0 13 v31 M18 12 l-4 30" fill="none" stroke="#7a4520" strokeWidth={2.4} opacity={0.6} />
      <ellipse cx={-16} cy={10} rx={8} ry={5} fill="#ffb24d" {...stroke('#b86a12', 2.6)} /><ellipse cx={16} cy={10} rx={8} ry={5} fill="#ffb24d" {...stroke('#b86a12', 2.6)} />
    </>
  ),

  /* ── places ── */
  jb_firestation: () => (
    <>
      <path d="M-44 -22 H44 V40 H-44Z" fill="#f2705a" {...stroke(RED_L)} />
      <path d="M-48 -22 H48 L40 -36 H-40Z" fill="#c92a1e" {...stroke(RED_L)} />
      <path d="M-34 40 V2 Q-34 -6 -26 -6 H-6 Q2 -6 2 2 V40Z" fill="#ffd9d4" {...stroke(RED_L)} />
      <path d="M-34 8 H2 M-34 20 H2 M-34 30 H2" stroke={RED_L} strokeWidth={2.4} opacity={0.55} />
      <rect x={14} y={-8} width={20} height={18} rx={4} fill="#cfeeff" {...stroke(RED_L, 2.6)} />
      <path d="M24 -8 v18 M14 1 h20" stroke={RED_L} strokeWidth={2.2} />
      <path d="M26 -36 V-48" stroke="#5b667f" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M26 -48 q10 2 14 -3 v9 q-6 5 -14 2z" fill={GOLD} {...stroke(GOLD_L, 2.2)} />
    </>
  ),
  jb_airport: () => (
    <>
      <path d="M-46 4 H22 V40 H-46Z" fill="#dfe9f7" {...stroke('#6f7fa3')} />
      {[-36, -20, -4].map((x) => <rect key={x} x={x} y={12} width={12} height={12} rx={2.5} fill="#8fd3ff" {...stroke('#1f6fb8', 2.2)} />)}
      <path d="M26 40 V-10 h12 V40Z" fill="#c5d2e8" {...stroke('#6f7fa3')} />
      <path d="M16 -10 H48 L44 -28 H20Z" fill="#8fd3ff" {...stroke('#1f6fb8')} />
      <path d="M22 -28 H42 L38 -36 H26Z" fill="#fff" {...stroke('#6f7fa3', 2.6)} />
      <path d="M32 -36 V-46" stroke={RED} strokeWidth={3.4} strokeLinecap="round" /><circle cx={32} cy={-47} r={3.4} fill={RED} />
      <g transform="translate(-14 -18) rotate(-14) scale(0.42)">
        <path d="M-46 0 Q-46 -13 -30 -13 H16 Q42 -11 47 2 Q42 13 16 13 H-30 Q-46 13 -46 0Z" fill="#fff" {...stroke('#7d8aa3', 6)} />
        <path d="M-4 0 L-26 34 H-8 L18 0Z M-36 -8 L-46 -34 H-32 L-18 -10Z" fill="#3b9eff" {...stroke('#1f5fbd', 6)} />
      </g>
    </>
  ),
  jb_farm: () => (
    <>
      <path d="M-40 40 V-8 L-24 -34 H24 L40 -8 V40Z" fill="#e8574a" {...stroke('#8f2a20')} />
      <path d="M-46 -6 L-27 -38 H27 L46 -6" fill="none" {...stroke('#8f2a20', 7)} />
      <path d="M-46 -6 L-27 -38 H27 L46 -6" fill="none" {...stroke('#fff', 3)} />
      <path d="M-18 40 V8 H18 V40Z" fill="#fff3e3" {...stroke('#8f2a20')} />
      <path d="M-18 8 L18 40 M18 8 L-18 40" stroke="#8f2a20" strokeWidth={3} />
      <rect x={-9} y={-24} width={18} height={15} rx={3} fill="#5a2f1c" {...stroke('#fff', 2.6)} />
    </>
  ),
  jb_hospital: () => (
    <>
      <path d="M-40 -30 H40 V40 H-40Z" fill="#fff" {...stroke('#6f7fa3')} />
      <path d="M-46 -30 H46 V-40 H-46Z" fill="#8cc8ff" {...stroke('#4a8fd8')} />
      <circle cy={-10} r={15} fill="#ffe1dd" {...stroke(RED_L, 2.4)} />
      {cross(0, -10, 11)}
      <path d="M-12 40 V16 H12 V40Z" fill="#8fd3ff" {...stroke('#1f6fb8')} />
      <path d="M0 16 V40" stroke="#1f6fb8" strokeWidth={2.4} />
      {[[-32, -20], [22, -20], [-32, 6], [22, 6]].map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width={10} height={12} rx={2} fill="#8fd3ff" {...stroke('#1f6fb8', 2.2)} />)}
    </>
  ),
}
