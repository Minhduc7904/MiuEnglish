import type { ReactNode } from 'react'
import type { ThingDraw } from '..'
import { Shine, stroke } from '../../parts'

/* The pictures of the clean island: SVG centred on 0,0 inside about -48 to 48.
   The action pictures must not look alike at 60 px, so each has its own main shape and colour:
   wash = a silver tap over two hands, wet = one hand with big blue drops, scrub = a white cloud of foam,
   rinse = a teal shower head with rain, dry = an orange towel round the hands with sparkles. */
export const SKIN = '#ffcfa8', SKIN_L = '#c47f55'
const WATER = '#5cc3ff', WATER_L = '#1f86cf', FOAM_L = '#9cc9ea'

type HandP = { x?: number; y?: number; r?: number; s?: number; flip?: boolean; fill?: string; line?: string; /** width of the outline */ sw?: number; /** no line in the palm */ plain?: boolean }
/** an open cartoon hand, fingers up, palm centred on 0,0 (about 34 wide and 50 high at s = 1); `flip` makes the other hand */
export function Hand({ x = 0, y = 0, r = 0, s = 1, flip, fill = SKIN, line = SKIN_L, sw = 3.2, plain }: HandP) {
  const shapes = (p: Record<string, unknown>) => (
    <>
      <rect x={-13} y={-8} width={26} height={27} rx={10} {...p} />
      {[[-9.6, -23], [-3.2, -29], [3.2, -28], [9.6, -21]].map(([fx, fy], i) => <rect key={i} x={fx - 3.4} y={fy} width={6.8} height={-fy + 2} rx={3.4} {...p} />)}
      <rect x={-3.7} y={-17} width={7.4} height={20} rx={3.7} transform="translate(-12 7) rotate(-50)" {...p} />
    </>
  )
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`}>
      {shapes({ fill: line, stroke: line, strokeWidth: sw * 2, strokeLinejoin: 'round' })}
      {shapes({ fill })}
      {!plain && <path d="M-5 5 q5 5 11 1" fill="none" stroke={line} strokeWidth={1.8} strokeLinecap="round" opacity={0.55} />}
    </g>
  )
}
export const drop = (x: number, y: number, s = 1, key?: number): ReactNode => (
  <path key={key} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -9 q7 9 7 13 a7 7 0 0 1 -14 0 q0 -4 7 -13z" fill={WATER} {...stroke(WATER_L, 2.6 / s)} />
)
export const foam = (pts: number[][], key = 'f'): ReactNode => (
  <g key={key}>
    {pts.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" {...stroke(FOAM_L, 2.6)} />)}
    {pts.map(([x, y, r], i) => <circle key={`i${i}`} cx={x} cy={y} r={r - 1.2} fill="#fff" />)}
  </g>
)
export const spark = (x: number, y: number, s = 1, key?: number, fill = '#ffd84d'): ReactNode => (
  <path key={key} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -9 q1.6 7.4 9 9 q-7.4 1.6 -9 9 q-1.6 -7.4 -9 -9 q7.4 -1.6 9 -9z" fill={fill} {...stroke('#e09a00', 1.6 / s)} />
)
const bubble = (x: number, y: number, r: number, key?: number): ReactNode => (
  <g key={key}>
    <circle cx={x} cy={y} r={r} fill="#dff5ff" opacity={0.9} {...stroke('#5fb2e6', 3)} />
    <circle cx={x} cy={y} r={r * 0.72} fill="none" stroke="#ffb3e0" strokeWidth={1.6} opacity={0.6} />
    <path d={`M${x - r * 0.55} ${y - r * 0.15} q${r * 0.1} ${-r * 0.42} ${r * 0.45} ${-r * 0.5}`} fill="none" stroke="#fff" strokeWidth={Math.max(2, r * 0.2)} strokeLinecap="round" />
    <circle cx={x + r * 0.42} cy={y + r * 0.42} r={r * 0.1} fill="#fff" />
  </g>
)
/** a silly germ: `n` picks one of the faces */
export function Germ({ color = '#8fd35a', n = 0 }: { color?: string; n?: number }) {
  const dark = 'rgba(30, 40, 20, 0.45)'
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + n
        return <g key={i}><path d={`M${Math.cos(a) * 20} ${Math.sin(a) * 20} L${Math.cos(a) * 33} ${Math.sin(a) * 33}`} {...stroke(dark, 4)} /><circle cx={Math.cos(a) * 35} cy={Math.sin(a) * 35} r={5} fill={color} {...stroke(dark, 3)} /></g>
      })}
      <circle r={26} fill={color} {...stroke(dark, 4)} />
      <ellipse cx={-10} cy={-12} rx={5} ry={8} fill="#fff" opacity={0.35} transform="rotate(30 -10 -12)" />
      {n % 3 === 1 ? <><circle cy={-6} r={10} fill="#fff" {...stroke(dark, 2.5)} /><circle cx={1} cy={-5} r={4.5} fill="#2a2236" /></>
        : <><circle cx={-9} cy={-6} r={7.5} fill="#fff" {...stroke(dark, 2.5)} /><circle cx={9} cy={-6} r={7.5} fill="#fff" {...stroke(dark, 2.5)} /><circle cx={-7.5} cy={-5} r={3.4} fill="#2a2236" /><circle cx={10.5} cy={-5} r={3.4} fill="#2a2236" /></>}
      {n % 2 ? <path d="M-11 9 q11 10 22 0z" fill="#5a1f33" {...stroke(dark, 2.5)} /> : <><path d="M-12 8 h24 q-2 11 -12 11 q-10 0 -12 -11z" fill="#5a1f33" {...stroke(dark, 2.5)} /><path d="M-6 8.5 v4.5 h5 v-4.5 M2 8.5 v4.5 h5 v-4.5" fill="#fff" /></>}
    </>
  )
}
const ShowerHead = () => (
  <>
    <path d="M46 -44 Q14 -46 4 -26" fill="none" {...stroke('#177f86', 13)} />
    <path d="M46 -44 Q14 -46 4 -26" fill="none" {...stroke('#3cc9c3', 7)} />
    <path d="M-22 -16 q22 -26 48 -6 q-22 10 -48 6z" fill="#3cc9c3" {...stroke('#177f86')} />
    <path d="M-22 -16 q26 4 48 -6" fill="none" {...stroke('#177f86', 3)} />
  </>
)

export const CLEAN_THINGS: Record<string, ThingDraw> = {
  clean_wash: () => (
    <>
      <rect x={-12} y={-24} width={10} height={38} rx={5} fill={WATER} {...stroke(WATER_L, 3)} />
      <path d="M48 -34 H6 Q-7 -34 -7 -22" fill="none" {...stroke('#6c7a96', 16)} />
      <path d="M48 -34 H6 Q-7 -34 -7 -22" fill="none" {...stroke('#dfe6f2', 9)} />
      <rect x={18} y={-50} width={22} height={9} rx={4.5} fill="#ff6f5e" {...stroke('#b8402f', 3)} />
      <rect x={25} y={-43} width={8} height={7} fill="#6c7a96" />
      <Hand x={-22} y={26} r={38} s={0.95} />
      <Hand x={10} y={28} r={-38} s={0.95} flip />
      {drop(-34, -2, 0.7)}{drop(22, 2, 0.7)}{drop(-7, 44, 0.6)}
    </>
  ),
  clean_wet: () => (
    <>
      <Hand y={2} s={1.5} />
      {drop(-30, -30, 1.25)}{drop(31, -14, 1.5)}{drop(2, 4, 1.15)}{drop(-34, 30, 1.05)}{drop(26, 38, 0.9)}
    </>
  ),
  clean_soap: () => (
    <>
      <path d="M0 -20 V-36 H-22 Q-30 -36 -30 -27" fill="none" {...stroke('#6c7a96', 11)} />
      <path d="M0 -20 V-36 H-22 Q-30 -36 -30 -27" fill="none" {...stroke('#dfe6f2', 5)} />
      <rect x={-11} y={-45} width={22} height={9} rx={4.5} fill="#ff8fc0" {...stroke('#c2457f', 3)} />
      <rect x={-9} y={-20} width={18} height={12} rx={3} fill="#ff8fc0" {...stroke('#c2457f', 3)} />
      <rect x={-25} y={-10} width={50} height={56} rx={13} fill="#5fd0a2" {...stroke('#218a62')} />
      <ellipse cy={20} rx={16} ry={15} fill="#fff" {...stroke('#218a62', 3)} />
      {bubble(-3, 22, 7)}{bubble(7, 13, 4)}
      <Shine cx={-16} cy={8} rx={3.5} ry={12} r={0} />
      <path d="M-30 -20 q5 7 5 10 a5 5 0 0 1 -10 0 q0 -3 5 -10z" fill="#ffb3d9" {...stroke('#c2457f', 2.4)} />
    </>
  ),
  clean_scrub: () => (
    <>
      <Hand x={-13} y={8} r={52} s={1.15} />
      <Hand x={13} y={4} r={-52} s={1.15} flip />
      {foam([[-18, -10, 12], [0, -18, 15], [18, -8, 12], [-8, 6, 13], [12, 8, 11], [-24, 8, 8], [26, 10, 7]])}
      {bubble(-36, -30, 6)}{bubble(34, -32, 8)}{bubble(4, -42, 5)}
      <path d="M-46 14 q-5 10 0 20 M46 12 q5 10 0 20" fill="none" {...stroke('#ff8f3a', 4)} />
    </>
  ),
  clean_rinse: () => (
    <>
      <Hand x={2} y={30} r={-8} s={0.9} />
      {foam([[-22, 42, 7], [24, 40, 8], [34, 28, 5]])}
      {[-16, -4, 8, 20].map((x, i) => <path key={i} d={`M${x} -6 l${(x - 2) * 0.1} 11`} fill="none" {...stroke(WATER_L, 6)} />)}
      {[-16, -4, 8, 20].map((x, i) => <path key={`c${i}`} d={`M${x} -6 l${(x - 2) * 0.1} 11`} fill="none" {...stroke(WATER, 3.2)} />)}
      <ShowerHead />
    </>
  ),
  clean_dry: () => (
    <>
      <Hand x={20} y={-10} r={24} s={1.05} />
      <Hand x={-20} y={-6} r={-24} s={1.05} flip />
      <path d="M-44 8 q4 -16 22 -10 q22 8 44 0 q18 -6 22 10 q4 24 -6 36 q-38 10 -76 0 q-10 -12 -6 -36z" fill="#ffb347" {...stroke('#c9741a')} />
      <path d="M-44 20 q44 12 88 0 M-42 32 q42 12 84 0" fill="none" {...stroke('#fff3d6', 4.5)} />
      {spark(-36, -36, 1.1)}{spark(38, -38, 0.8)}{spark(2, -42, 0.6)}
    </>
  ),
  clean_towel: () => (
    <>
      <path d="M-46 -36 H46" fill="none" {...stroke('#6c7a96', 9)} />
      <path d="M-46 -36 H46" fill="none" {...stroke('#dfe6f2', 4)} />
      <rect x={-27} y={-41} width={54} height={84} rx={6} fill="#6fc0ff" {...stroke('#2476bd')} />
      <path d="M-27 -22 h54" {...stroke('#2476bd', 3)} opacity={0.5} />
      <rect x={-25} y={14} width={50} height={7} fill="#fff" opacity={0.9} />
      <rect x={-25} y={26} width={50} height={7} fill="#ffe26b" />
      {[-20, -10, 0, 10, 20].map((x) => <path key={x} d={`M${x} 44 v5`} {...stroke('#2476bd', 3.4)} />)}
      <Shine cx={-17} cy={-4} rx={3.5} ry={12} r={0} />
    </>
  ),
  clean_bubbles: () => <>{bubble(-10, 8, 27)}{bubble(24, -16, 16)}{bubble(27, 24, 11)}{bubble(-28, -30, 11)}{bubble(4, -38, 6)}</>,
  clean_toothbrush: () => (
    <g transform="rotate(-32)">
      <rect x={14} y={-23} width={30} height={16} rx={3} fill="#fff" {...stroke('#8fa3c4', 3)} />
      <path d="M21 -22 v13 M29 -22 v13 M37 -22 v13" {...stroke('#b9c8df', 2.4)} />
      <rect x={-48} y={-7} width={96} height={15} rx={7.5} fill="#4aa8ff" {...stroke('#1c66b8')} />
      <rect x={-34} y={-7} width={18} height={15} fill="#ffe26b" opacity={0.95} />
      <path d="M-44 -2 h86" {...stroke('#fff', 2.6)} opacity={0.4} />
    </g>
  ),
  clean_toothpaste: () => (
    <g transform="rotate(-24)">
      <path d="M-38 -20 L16 -14 Q24 -13 24 -6 V6 Q24 13 16 14 L-38 20z" fill="#fff" {...stroke('#8fa3c4')} />
      <path d="M-22 -18.2 L0 -15.8 V15.8 L-22 18.2z" fill="#ff6f5e" />
      <path d="M0 -15.8 L10 -14.7 V14.7 L0 15.8z" fill="#4aa8ff" />
      <rect x={-46} y={-23} width={9} height={46} rx={3} fill="#cfd8e8" {...stroke('#8fa3c4', 3)} />
      <rect x={24} y={-6} width={7} height={12} fill="#cfd8e8" {...stroke('#8fa3c4', 3)} />
      <rect x={31} y={-10} width={15} height={20} rx={4} fill="#35b866" {...stroke('#1c7a3f', 3.4)} />
      <path d="M-38 -20 L16 -14 Q24 -13 24 -6 V6 Q24 13 16 14 L-38 20z" fill="none" {...stroke('#8fa3c4')} />
    </g>
  ),
  clean_comb: () => (
    <>
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-41 + i * 8.6} y={-14} width={5} height={46 - (i > 7 ? (i - 7) * 5 : 0)} rx={2.5} fill="#ff9a4d" {...stroke('#b85608', 2.8)} />)}
      <rect x={-45} y={-32} width={90} height={24} rx={10} fill="#ff9a4d" {...stroke('#b85608')} />
      <path d="M-36 -24 h60" {...stroke('#fff', 3.4)} opacity={0.45} />
    </>
  ),
  clean_mirror: () => (
    <>
      <rect x={-7} y={14} width={14} height={34} rx={7} fill="#b58cff" {...stroke('#6d3fc4')} />
      <circle cy={-12} r={34} fill="#b58cff" {...stroke('#6d3fc4')} />
      <circle cy={-12} r={25} fill="#d4f1ff" {...stroke('#7fbfe6', 3)} />
      <path d="M-13 -6 l16 -18 M-4 2 l19 -21" fill="none" {...stroke('#fff', 5)} />
      {spark(27, -38, 0.8)}
    </>
  ),
  /* props of the games */
  cl_sponge: () => (
    <>
      <rect x={-40} y={-14} width={80} height={52} rx={14} fill="#ffd84d" {...stroke('#c98a00')} />
      {[[-24, 2, 5], [-6, 20, 4], [10, 0, 6], [26, 18, 5], [-22, 26, 3.5], [28, -2, 3]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.8} fill="#e0a90f" />)}
      {foam([[-26, -18, 12], [-6, -26, 14], [16, -20, 12], [32, -12, 8]])}
      {bubble(34, -36, 6)}{bubble(-40, -34, 5)}
    </>
  ),
  cl_shower: () => (
    <>
      {[-14, -2, 10, 22].flatMap((x, i) => [drop(x - 2, 8 + (i % 2) * 8, 0.62, i), drop(x + (x - 4) * 0.3, 32 + ((i + 1) % 2) * 8, 0.62, i + 10)])}
      <ShowerHead />
    </>
  ),
  cl_germ: ({ color }) => <Germ color={color} />,
  cl_tap: () => (
    <>
      <rect x={-13} y={2} width={10} height={40} rx={5} fill={WATER} {...stroke(WATER_L, 3)} />
      <path d="M40 44 V-14 Q40 -30 24 -30 H6 Q-8 -30 -8 -14 V-4" fill="none" {...stroke('#6c7a96', 17)} />
      <path d="M40 44 V-14 Q40 -30 24 -30 H6 Q-8 -30 -8 -14 V-4" fill="none" {...stroke('#dfe6f2', 10)} />
      <rect x={26} y={-48} width={28} height={10} rx={5} fill="#ff6f5e" {...stroke('#b8402f', 3)} />
    </>
  ),
}
