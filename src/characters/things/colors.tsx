import type { ThingDraw } from '.'
import { edgeOf } from '../../content/topics/colors'
import { Shine, blob, stroke } from '../parts'

/* Clay drawings of the "colors" things. Each is drawn centred on 0,0 inside a box of about -48…48 (see things/index.tsx). */

/** outline of a paint colour: darker same hue; white gets a cool grey so it still reads on a pale card */
const lineOf = (hex: string) => (/^#f[0-9a-f]f[0-9a-f]f[0-9a-f]$/i.test(hex) ? '#8f9ab3' : edgeOf(hex))
const light = (hex: string) => /^#f[0-9a-f]f[0-9a-f]f[0-9a-f]$/i.test(hex)
const dark = (hex: string) => { const n = parseInt(hex.slice(1), 16); return (n >> 16) + ((n >> 8) & 255) + (n & 255) < 260 }
/** a thing that waits for paint: white with a grey outline until it gets a colour */
const tone = (color?: string): [fill: string, line: string] => (color ? [color, lineOf(color)] : ['#ffffff', '#8f9ab3'])
const METAL = '#e9eef7', METAL_L = '#8b95ab'

const SPLAT = blob([[0, -44], [13, -27], [33, -36], [31, -15], [47, -2], [30, 9], [37, 31], [16, 26], [3, 45], [-12, 27], [-34, 35], [-29, 12], [-47, 0], [-30, -13], [-33, -35], [-13, -27]])
const star = (R: number, r: number) => Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5 - Math.PI / 2, k = i % 2 ? r : R
  return `${(Math.cos(a) * k).toFixed(1)} ${(Math.sin(a) * k).toFixed(1)}`
}).join(' ')

export const COLORS_THINGS: Record<string, ThingDraw> = {
  /** the picture of a colour word: a fat splat of paint */
  splat: ({ color = '#cccccc' }) => {
    const line = lineOf(color)
    return (
      <>
        {light(color) && <path d={SPLAT} fill="#c9d3e6" transform="translate(0 5)" />}
        <path d={SPLAT} fill={color} {...stroke(line, 4)} />
        <circle cx={44} cy={-34} r={6} fill={color} {...stroke(line, 3)} />
        <circle cx={-44} cy={30} r={5} fill={color} {...stroke(line, 3)} />
        <circle cx={34} cy={44} r={4} fill={color} {...stroke(line, 3)} />
        <path d="M-20 -8 q6 -14 22 -15" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={dark(color) ? 0.3 : light(color) ? 0 : 0.5} />
        {light(color) && <path d="M-18 16 q16 12 36 -2" fill="none" stroke="#c9d3e6" strokeWidth={5} strokeLinecap="round" />}
        <Shine cx={-12} cy={-12} rx={13} ry={7} r={-28} />
      </>
    )
  },
  /** an open pot of paint */
  pot: ({ color = '#cccccc' }) => {
    const line = lineOf(color)
    return (
      <>
        <path d="M-36 -20 V30 a36 13 0 0 0 72 0 V-20z" fill={METAL} {...stroke(METAL_L)} />
        <path d="M-36 -2 V22 a36 13 0 0 0 72 0 V-2 a36 13 0 0 1 -72 0z" fill={color} {...stroke(line, 3)} />
        <ellipse cy={-20} rx={36} ry={13} fill={METAL} {...stroke(METAL_L)} />
        <ellipse cy={-20} rx={29} ry={9} fill={color} {...stroke(line, 3)} />
        <path d="M14 -13 q1 16 7 16 q6 0 5 -19z" fill={color} {...stroke(line, 3)} />
        <ellipse cx={-10} cy={-22} rx={11} ry={3} fill="#fff" opacity={dark(color) ? 0.25 : 0.5} />
        <path d="M-36 -18 q-12 -30 36 -30 q48 0 36 30" fill="none" {...stroke(METAL_L, 3)} />
        <Shine cx={-24} cy={14} rx={5} ry={14} r={0} />
      </>
    )
  },
  /** a patch of blue sky with a cloud */
  sky: () => (
    <>
      <rect x={-46} y={-46} width={92} height={92} rx={24} fill="#4fb0ff" {...stroke('#2a78c9', 4)} />
      <path d="M-42 6 q0 -44 44 -48 h20 q20 0 20 20 v34z" fill="#7cc8ff" opacity={0.7} />
      <path d="M-30 22 a13 13 0 0 1 10 -21 a18 18 0 0 1 34 -3 a14 14 0 0 1 17 24z" fill="#fff" {...stroke('#b5cfea', 3)} />
      <path d="M-34 -24 a8 8 0 0 1 7 -12 a10 10 0 0 1 19 0 a7 7 0 0 1 6 12z" fill="#fff" opacity={0.9} />
      <Shine cx={24} cy={-32} rx={12} ry={4} r={0} />
    </>
  ),
  /** a chunky star: the thing that falls in the catch game */
  cstar: ({ color = '#ffd23a' }) => {
    const line = lineOf(color)
    return (
      <>
        <polygon points={star(38, 19)} fill={color} stroke={line} strokeWidth={19} strokeLinejoin="round" />
        <polygon points={star(38, 19)} fill={color} stroke={color} strokeWidth={12} strokeLinejoin="round" />
        <path d="M-17 -6 q3 -10 12 -14" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={dark(color) ? 0.3 : light(color) ? 0 : 0.55} />
        {light(color) && <path d="M-16 14 q16 10 32 0" fill="none" stroke="#c9d3e6" strokeWidth={5} strokeLinecap="round" />}
      </>
    )
  },

  /* ── white things that wait for paint ── */
  paint_butterfly: ({ color }) => {
    const [fill, line] = tone(color)
    const spot = color ? '#ffffff' : '#dfe5f1'
    return (
      <>
        {[1, -1].map((s) => (
          <g key={s} transform={`scale(${s} 1)`}>
            <path d="M4 -6 C14 -46 50 -46 46 -14 C44 2 22 4 4 2z" fill={fill} {...stroke(line)} />
            <path d="M4 2 C20 2 40 8 36 26 C32 44 10 38 4 12z" fill={fill} {...stroke(line)} />
            <circle cx={30} cy={-20} r={7} fill={spot} opacity={0.85} />
            <circle cx={23} cy={22} r={5} fill={spot} opacity={0.85} />
            <path d="M3 -22 q6 -16 14 -18" fill="none" {...stroke('#5a4a6a', 3)} />
            <circle cx={17} cy={-40} r={3} fill="#5a4a6a" />
          </g>
        ))}
        <rect x={-6} y={-24} width={12} height={54} rx={6} fill="#7a6690" {...stroke('#4b3d5e')} />
        <Shine cx={-28} cy={-26} rx={9} ry={4} r={-30} />
      </>
    )
  },
  paint_shirt: ({ color }) => {
    const [fill, line] = tone(color)
    return (
      <>
        <path d="M-18 -40 L-46 -22 L-34 0 L-24 -6 V40 H24 V-6 L34 0 L46 -22 L18 -40 Q0 -24 -18 -40z" fill={fill} {...stroke(line)} />
        <path d="M-18 -40 Q0 -20 18 -40" fill="none" {...stroke(line, 3)} />
        <path d="M-12 8 h24 M-12 20 h24" fill="none" stroke={color ? '#ffffff' : '#dfe5f1'} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
        <Shine cx={-12} cy={-18} rx={9} ry={4} r={-20} />
      </>
    )
  },
  paint_balloon: ({ color }) => {
    const [fill, line] = tone(color)
    return (
      <>
        <path d="M0 26 q-8 10 0 18 t0 6" fill="none" {...stroke('#8b95ab', 3)} />
        <ellipse cy={-12} rx={32} ry={36} fill={fill} {...stroke(line)} />
        <path d="M-6 30 l6 -7 6 7z" fill={fill} {...stroke(line, 3)} />
        <Shine cx={-13} cy={-28} rx={7} ry={12} r={24} />
      </>
    )
  },
  paint_fish: ({ color }) => {
    const [fill, line] = tone(color)
    return (
      <>
        <path d="M22 0 L46 -22 Q40 0 46 22z" fill={fill} {...stroke(line)} />
        <path d="M-8 -24 q10 -16 22 -6z" fill={fill} {...stroke(line)} />
        <ellipse cx={-8} rx={36} ry={26} fill={fill} {...stroke(line)} />
        <path d="M-4 -12 q10 12 0 24 M10 -8 q8 8 0 16" fill="none" stroke={color ? '#ffffff' : '#dfe5f1'} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
        <circle cx={-26} cy={-6} r={6} fill="#fff" {...stroke('#2a2236', 2.5)} />
        <circle cx={-27} cy={-6} r={2.6} fill="#2a2236" />
        <path d="M-40 8 q5 4 10 1" fill="none" {...stroke(line, 3)} />
        <Shine cx={-6} cy={-18} rx={12} ry={4} r={-8} />
      </>
    )
  },
  paint_car: ({ color }) => {
    const [fill, line] = tone(color)
    return (
      <>
        <path d="M-46 22 V2 q0 -8 10 -9 l10 -20 q3 -7 11 -7 h22 q8 0 12 7 l9 18 l10 3 q8 2 8 10 V22z" fill={fill} {...stroke(line)} />
        <path d="M-18 -6 l7 -16 h11 v16z M8 -6 v-16 h9 l8 16z" fill="#cfeaff" {...stroke('#6a9cc4', 3)} />
        <circle cx={-24} cy={24} r={12} fill="#4b4458" {...stroke('#2a2236')} />
        <circle cx={24} cy={24} r={12} fill="#4b4458" {...stroke('#2a2236')} />
        <circle cx={-24} cy={24} r={4.5} fill="#e9eef7" />
        <circle cx={24} cy={24} r={4.5} fill="#e9eef7" />
        <circle cx={41} cy={7} r={3.5} fill="#ffe08a" {...stroke('#d18a00', 2)} />
        <Shine cx={-30} cy={2} rx={9} ry={3} r={0} />
      </>
    )
  },
}
