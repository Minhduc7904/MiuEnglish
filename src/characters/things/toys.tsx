import type { ReactNode } from 'react'
import type { ThingDraw } from '.'
import { Shine, stroke } from '../parts'

/* Clay drawings of the "toys" things. Each is drawn centred on 0,0 inside a box of about -48…48 (see things/index.tsx). */

/* ───────────── shapes: solid chunky blocks, one colour each ───────────── */
const rr = (w: number, h: number, r: number) => `M${-w / 2 + r} ${-h / 2} h${w - 2 * r} a${r} ${r} 0 0 1 ${r} ${r} v${h - 2 * r} a${r} ${r} 0 0 1 ${-r} ${r} h${-(w - 2 * r)} a${r} ${r} 0 0 1 ${-r} ${-r} v${-(h - 2 * r)} a${r} ${r} 0 0 1 ${r} ${-r}z`
const starPath = (() => {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 20 : 43
    d += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r + 3).toFixed(1)}`
  }
  return d + 'z'
})()
/** outline of each shape (the face of the block), also used for the hole of the shape sorter */
export const SHAPE_PATH: Record<string, string> = {
  shape_circle: 'M-40 0 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0z',
  shape_square: rr(74, 74, 10),
  shape_triangle: 'M0 -37 L42 33 L-42 33z',
  shape_rectangle: rr(94, 50, 9),
  shape_star: starPath,
  shape_heart: 'M0 38 C-54 6 -46 -36 -21 -36 C-9 -36 0 -28 0 -19 C0 -28 9 -36 21 -36 C46 -36 54 6 0 38z',
}
const SHAPE_TONE: Record<string, [fill: string, line: string, shine: [number, number, number, number, number]]> = {
  shape_circle: ['#3b9eff', '#1f5fbd', [-16, -26, 14, 5, -28]],
  shape_square: ['#ff6b5e', '#c23b32', [-16, -30, 14, 4.5, -8]],
  shape_triangle: ['#3ccf7e', '#1b9a54', [-9, -8, 4, 12, 30]],
  shape_rectangle: ['#ff9a3c', '#c9641a', [-24, -19, 16, 4, -6]],
  shape_star: ['#ffd34d', '#d99a00', [-9, -10, 9, 3.5, -30]],
  shape_heart: ['#ff7ab0', '#cf3f7c', [-22, -24, 10, 5, -35]],
}
const DEPTH = 8
const shape = (id: string): ThingDraw => () => {
  const [fill, line, s] = SHAPE_TONE[id], d = SHAPE_PATH[id]
  return (
    <g transform={`translate(0 ${-DEPTH / 2})`}>
      <path d={d} transform={`translate(0 ${DEPTH})`} fill={line} {...stroke(line, 5)} />
      <path d={d} fill={fill} {...stroke(line, 5)} />
      <Shine cx={s[0]} cy={s[1]} rx={s[2]} ry={s[3]} r={s[4]} />
    </g>
  )
}
/** the hole a shape drops into: its silhouette (face + thickness), a little larger than the block */
export function ShapeHole({ id, fill = '#3a2a5e', rim = '#fff' }: { id: string; fill?: string; rim?: string }) {
  const d = SHAPE_PATH[id]
  const both = (p: object) => <><path d={d} transform={`translate(0 ${DEPTH})`} {...p} /><path d={d} {...p} /></>
  return (
    <g transform={`translate(0 ${-DEPTH / 2})`}>
      <g opacity={0.6}>{both({ fill: rim, ...stroke(rim, 19) })}</g>
      {both({ fill, ...stroke(fill, 11) })}
    </g>
  )
}

/* ───────────── toys ───────────── */
const Ball = ({ r = 40 }: { r?: number }) => {
  const k = r / 25
  return (
    <g transform={`scale(${k})`}>
      <circle r={25} fill="#fff" />
      <path d="M-25 0 a25 25 0 0 1 25 -25 q-8 25 -25 25z" fill="#ff6b6b" /><path d="M25 0 a25 25 0 0 1 -25 25 q8 -25 25 -25z" fill="#ffc83a" /><path d="M0 -25 a25 25 0 0 1 25 25 q-25 -8 -25 -25z" fill="#3b9eff" />
      <circle r={25} fill="none" {...stroke('#3b6fd9', 3.5 / k)} />
      <ellipse cx={-10} cy={-14} rx={6} ry={3} fill="#fff" opacity={0.55} transform="rotate(-35 -10 -14)" />
    </g>
  )
}
const WOOD = { f: '#f4b860', l: '#a8641c', d: '#d98f35', in: '#8a5a2b', back: '#b9793a' }
/** the toy box: a chunky wooden box open at the front, standing on legs, so a toy can be in, on or under it */
export function ToyBox({ w = 68, h = 44, legs = 26, t = 6 }: { w?: number; h?: number; legs?: number; t?: number }) {
  const x = -w / 2
  return (
    <>
      <rect x={x + 5} y={h - 2} width={9} height={legs + 2} rx={3} fill={WOOD.d} {...stroke(WOOD.l, 3)} />
      <rect x={-x - 14} y={h - 2} width={9} height={legs + 2} rx={3} fill={WOOD.d} {...stroke(WOOD.l, 3)} />
      <rect x={x} y={0} width={w} height={h} rx={7} fill={WOOD.f} {...stroke(WOOD.l)} />
      <rect x={x + t} y={t} width={w - 2 * t} height={h - 2 * t} rx={3} fill={WOOD.in} {...stroke(WOOD.l, 2.5)} />
      <path d={`M${x + t} ${h - t - 7} h${w - 2 * t} v4 a3 3 0 0 1 -3 3 h${-(w - 2 * t - 6)} a3 3 0 0 1 -3 -3z`} fill={WOOD.back} />
      <Shine cx={x + w * 0.3} cy={t / 2 + 0.5} rx={w * 0.16} ry={1.6} r={0} />
    </>
  )
}
const place = (at: 'in' | 'on' | 'under' | null): ThingDraw => () => (
  <>
    <ellipse cy={50} rx={42} ry={4} fill="#1b2a4a" opacity={0.13} />
    <g transform="translate(0 -22)"><ToyBox w={74} h={42} legs={30} /></g>
    {at && <g transform={`translate(0 ${at === 'on' ? -36.5 : at === 'in' ? 0 : 35.5})`}><Ball r={14} /></g>}
  </>
)

const SKIN = '#ffd3ad', SKIN_L = '#c17a4a'
const face = (y: number, dx: number, line: string, r = 2.6): ReactNode => (
  <>
    <circle cx={-dx} cy={y} r={r} fill="#2a2236" /><circle cx={dx} cy={y} r={r} fill="#2a2236" />
    <path d={`M${-dx * 0.6} ${y + 6} q${dx * 0.6} ${dx * 0.55} ${dx * 1.2} 0`} fill="none" {...stroke(line, 2.2)} />
  </>
)
const wheel = (x: number, y: number, r: number) => (
  <g key={x}>
    <circle cx={x} cy={y} r={r} fill="#3d4663" {...stroke('#232a44', 3)} /><circle cx={x} cy={y} r={r * 0.42} fill="#dfe6f3" />
  </g>
)

export const TOYS_THINGS: Record<string, ThingDraw> = {
  toy_ball: () => <Ball r={41} />,
  toy_doll: () => (
    <>
      {/* hair behind, legs, dress, arms, head */}
      <path d="M-25 -24 q-6 22 -1 30 q8 4 12 -6z M25 -24 q6 22 1 30 q-8 4 -12 -6z" fill="#8a4b2a" {...stroke('#5c2f17', 3)} />
      <rect x={-13} y={28} width={9} height={17} rx={4.500} fill={SKIN} {...stroke(SKIN_L, 3)} /><rect x={4} y={28} width={9} height={17} rx={4.500} fill={SKIN} {...stroke(SKIN_L, 3)} />
      <path d="M-16.500 43 h13 v4 h-13z M3.500 43 h13 v4 h-13z" fill="#d63f6e" {...stroke('#9c2148', 2.5)} />
      <path d="M-27 2 q-10 8 -9 17" fill="none" {...stroke(SKIN_L, 10)} /><path d="M-27 2 q-10 8 -9 17" fill="none" {...stroke(SKIN, 5)} />
      <path d="M27 2 q10 8 9 17" fill="none" {...stroke(SKIN_L, 10)} /><path d="M27 2 q10 8 9 17" fill="none" {...stroke(SKIN, 5)} />
      <path d="M-11 -6 h22 l15 36 q-26 8 -52 0z" fill="#ff7ab0" {...stroke('#cf3f7c')} />
      <path d="M-22 22 q22 6 44 0" fill="none" {...stroke('#ffc2dc', 3)} />
      <circle cy={-22} r={21} fill={SKIN} {...stroke(SKIN_L)} />
      <path d="M-21 -22 q-2 -23 21 -23 q23 0 21 23 q-8 -12 -21 -13 q-13 1 -21 13z" fill="#8a4b2a" {...stroke('#5c2f17', 3)} />
      <path d="M8 -41 q8 -9 15 -3 q-2 9 -11 9z" fill="#ffd34d" {...stroke('#d99a00', 2.5)} />
      {face(-20, 8, '#b0522f')}
      <ellipse cx={-13} cy={-14} rx={4} ry={2.500} fill="#ff8fa3" opacity={0.6} /><ellipse cx={13} cy={-14} rx={4} ry={2.500} fill="#ff8fa3" opacity={0.6} />
    </>
  ),
  toy_teddy: () => {
    const f = '#b9793f', l = '#7a4a1f', p = '#f0d2a4'
    return (
      <>
        <circle cx={-21} cy={-36} r={10} fill={f} {...stroke(l)} /><circle cx={21} cy={-36} r={10} fill={f} {...stroke(l)} />
        <circle cx={-21} cy={-36} r={4.500} fill={p} /><circle cx={21} cy={-36} r={4.500} fill={p} />
        <ellipse cx={-17} cy={38} rx={12} ry={9} fill={f} {...stroke(l)} /><ellipse cx={17} cy={38} rx={12} ry={9} fill={f} {...stroke(l)} />
        <ellipse cx={-17} cy={39} rx={5.500} ry={4} fill={p} /><ellipse cx={17} cy={39} rx={5.500} ry={4} fill={p} />
        <ellipse cx={-29} cy={9} rx={9} ry={13} fill={f} {...stroke(l)} transform="rotate(28 -29 9)" /><ellipse cx={29} cy={9} rx={9} ry={13} fill={f} {...stroke(l)} transform="rotate(-28 29 9)" />
        <ellipse cy={17} rx={24} ry={25} fill={f} {...stroke(l)} />
        <ellipse cy={21} rx={13} ry={14} fill={p} />
        <circle cy={-20} r={25} fill={f} {...stroke(l)} />
        <ellipse cy={-12} rx={12} ry={9.500} fill={p} />
        <ellipse cy={-16} rx={4.500} ry={3.200} fill="#3a2414" />
        <path d="M0 -13 v4 M-5 -8 q5 4 10 0" fill="none" {...stroke('#3a2414', 2.2)} />
        <circle cx={-10} cy={-25} r={3} fill="#2a2236" /><circle cx={10} cy={-25} r={3} fill="#2a2236" />
        <path d="M-11 2 l11 5 11 -5 v11 l-11 -5 -11 5z" fill="#ff6b5e" {...stroke('#c23b32', 2.5)} />
        <Shine cx={-11} cy={-37} rx={8} ry={3} r={-25} />
      </>
    )
  },
  toy_car: () => (
    <>
      <path d="M-24 -6 q4 -22 20 -23 h12 q14 1 22 23z" fill="#3b9eff" {...stroke('#1f5fbd')} />
      <path d="M-15 -7 q3 -13 12 -14 h3 v14z M6 -21 h3 q9 1 14 14 h-17z" fill="#d4f0ff" {...stroke('#1f5fbd', 2.5)} />
      <path d="M-46 22 v-16 q0 -11 12 -12 h62 q18 2 18 16 v12 q0 4 -4 4 h-84 q-4 0 -4 -4z" fill="#3b9eff" {...stroke('#1f5fbd')} />
      <path d="M-46 14 h92" fill="none" {...stroke('#1f5fbd', 2.5)} />
      <rect x={36} y={1} width={10} height={8} rx={3} fill="#ffe27a" {...stroke('#d99a00', 2.5)} />
      <rect x={-47} y={2} width={7} height={7} rx={2.500} fill="#ff6b6b" {...stroke('#c23b32', 2.5)} />
      <Shine cx={-12} cy={0} rx={20} ry={3} r={0} />
      {wheel(-24, 27, 13)}{wheel(24, 27, 13)}
    </>
  ),
  toy_kite: () => (
    <>
      <path d="M2 14 q-16 12 -4 22 q10 8 -2 14" fill="none" {...stroke('#8a93ad', 2.5)} />
      {[[-7, 25, '#ff6b6b', '#c23b32', 20], [2, 39, '#3b9eff', '#1f5fbd', -25]].map(([x, y, f, l, r]) => (
        <path key={y} transform={`translate(${x} ${y}) rotate(${r})`} d="M0 0 l-9 -5 v10z M0 0 l9 -5 v10z" fill={f as string} {...stroke(l as string, 2.5)} />
      ))}
      <path d="M4 -48 L36 -16 L2 16 L-30 -18z" fill="#ffd34d" {...stroke('#d99a00')} />
      <path d="M4 -48 L36 -16 L3 -17z" fill="#ffe27a" />
      <path d="M-30 -18 L3 -17 L2 16z" fill="#ffb92e" />
      <path d="M4 -48 L2 16 M-30 -18 L36 -16" fill="none" {...stroke('#d99a00', 2.5)} />
      <path d="M4 -48 L36 -16 L2 16 L-30 -18z" fill="none" {...stroke('#d99a00')} />
      <Shine cx={15} cy={-27} rx={9} ry={3} r={45} />
    </>
  ),
  toy_train: () => {
    const f = '#3ccf7e', l = '#1b9a54'
    return (
      <>
        <circle cx={22} cy={-41} r={6} fill="#fff" opacity={0.9} /><circle cx={33} cy={-47} r={4} fill="#fff" opacity={0.8} />
        <path d="M15 -14 v-14 h-3 v-6 h16 v6 h-3 v14z" fill="#ff6b5e" {...stroke('#c23b32', 3)} />
        <rect x={-44} y={-36} width={36} height={48} rx={6} fill={f} {...stroke(l)} />
        <path d="M-49 -36 q0 -6 6 -6 h34 q6 0 6 6z" fill="#ffd34d" {...stroke('#d99a00', 3)} />
        <rect x={-37} y={-27} width={22} height={17} rx={4} fill="#d4f0ff" {...stroke(l, 2.5)} />
        <rect x={-12} y={-16} width={52} height={30} rx={13} fill={f} {...stroke(l)} />
        <path d="M2 -15 v28 M22 -15 v28" fill="none" {...stroke(l, 2.5)} />
        <circle cx={-1} cy={-19} r={4.500} fill="#ffd34d" {...stroke('#d99a00', 2.5)} />
        <rect x={-46} y={10} width={90} height={11} rx={5} fill="#ff6b5e" {...stroke('#c23b32', 3)} />
        <path d="M44 12 l6 10 h-9z" fill="#8a93ad" {...stroke('#55648f', 2.5)} />
        <Shine cx={14} cy={-9} rx={15} ry={3} r={0} />
        {wheel(-27, 28, 14)}{wheel(4, 31, 11)}{wheel(28, 31, 11)}
        <path d="M-27 28 L28 31" fill="none" {...stroke('#ffd34d', 3)} />
      </>
    )
  },
  toy_robot: () => {
    const f = '#b8c7dc', l = '#5d6f8c', d = '#8ea2bf'
    return (
      <>
        <path d="M0 -36 v-8" {...stroke(l, 3.5)} /><circle cy={-45} r={4.500} fill="#ff6b6b" {...stroke('#c23b32', 2.5)} />
        <rect x={-39} y={2} width={12} height={28} rx={6} fill={d} {...stroke(l, 3)} /><rect x={27} y={2} width={12} height={28} rx={6} fill={d} {...stroke(l, 3)} />
        <rect x={-18} y={32} width={13} height={15} rx={4} fill={d} {...stroke(l, 3)} /><rect x={5} y={32} width={13} height={15} rx={4} fill={d} {...stroke(l, 3)} />
        <rect x={-25} y={0} width={50} height={36} rx={9} fill={f} {...stroke(l)} />
        <rect x={-15} y={9} width={30} height={17} rx={5} fill="#3b9eff" {...stroke('#1f5fbd', 2.5)} />
        <circle cx={-7} cy={17.500} r={3.500} fill="#ffd34d" /><circle cx={7} cy={17.500} r={3.500} fill="#ff6b6b" />
        <rect x={-29} y={-37} width={58} height={38} rx={11} fill={f} {...stroke(l)} />
        <rect x={-35} y={-25} width={7} height={14} rx={3} fill={d} {...stroke(l, 2.5)} /><rect x={28} y={-25} width={7} height={14} rx={3} fill={d} {...stroke(l, 2.5)} />
        {[-12, 12].map((x) => <g key={x}><circle cx={x} cy={-21} r={8.500} fill="#fff" {...stroke(l, 2.5)} /><circle cx={x} cy={-21} r={4.500} fill="#1b2a5c" /><circle cx={x - 1.500} cy={-22.500} r={1.500} fill="#fff" /></g>)}
        <path d="M-9 -8 h18" fill="none" {...stroke(l, 3)} />
        <Shine cx={-12} cy={-32} rx={10} ry={2.500} r={-6} />
      </>
    )
  },
  toy_blocks: () => {
    const block = (x: number, y: number, f: string, l: string, r: number, mark: ReactNode) => (
      <g transform={`translate(${x} ${y}) rotate(${r})`}>
        <rect x={-21} y={-21} width={42} height={42} rx={8} fill={f} {...stroke(l)} />
        <Shine cx={-8} cy={-14} rx={8} ry={2.500} r={-8} />
        {mark}
      </g>
    )
    return (
      <>
        {block(-23, 24, '#ff6b5e', '#c23b32', -3, <circle cy={2} r={9} fill="#fff" opacity={0.9} />)}
        {block(23, 24, '#3b9eff', '#1f5fbd', 2, <path d="M0 -8 l10 17 h-20z" fill="#fff" opacity={0.9} strokeLinejoin="round" />)}
        {block(-2, -21, '#ffd34d', '#d99a00', 5, <rect x={-8.500} y={-6.500} width={17} height={17} rx={3} fill="#fff" opacity={0.9} />)}
      </>
    )
  },
  toy_puzzle: () => {
    // four jigsaw pieces of one square; the knobs make them read as a puzzle, the last piece is still loose
    const K = 9
    return (
      <>
        <g transform="translate(-4 4)">
          <path d={`M-38 -38 h38 v${19 - K} a${K} ${K} 0 1 1 0 ${2 * K} v${19 - K} h${-(19 - K)} a${K} ${K} 0 1 0 ${-2 * K} 0 h${-(19 - K)}z`} fill="#3b9eff" {...stroke('#1f5fbd')} />
          <path d={`M-38 0 h${19 - K} a${K} ${K} 0 1 1 ${2 * K} 0 h${19 - K} v${19 - K} a${K} ${K} 0 1 0 0 ${2 * K} v${19 - K} h-38z`} fill="#ffd34d" {...stroke('#d99a00')} />
          <path d={`M0 0 h${19 - K} a${K} ${K} 0 1 0 ${2 * K} 0 h${19 - K} v38 h-38 v${-(19 - K)} a${K} ${K} 0 1 1 0 ${-2 * K}z`} fill="#3ccf7e" {...stroke('#1b9a54')} />
          <Shine cx={-24} cy={-29} rx={9} ry={2.500} r={-6} />
        </g>
        <g transform="translate(22 -24) rotate(14)">
          <path d={`M-19 -19 h38 v38 h${-(19 - K)} a${K} ${K} 0 1 1 ${-2 * K} 0 h${-(19 - K)} v${-(19 - K)} a${K} ${K} 0 1 1 0 ${-2 * K}z`} fill="#ff6b5e" {...stroke('#c23b32')} />
          <Shine cx={4} cy={-11} rx={9} ry={2.500} r={-6} />
        </g>
      </>
    )
  },
  toy_balloon: () => (
    <>
      <path d="M0 22 q-7 9 0 15 t-1 11" fill="none" {...stroke('#8a93ad', 2.5)} />
      <path d="M-6 25 l6 -7 6 7z" fill="#ff5a52" {...stroke('#c23b32', 3)} />
      <ellipse cy={-13} rx={30} ry={34} fill="#ff5a52" {...stroke('#c23b32')} />
      <Shine cx={-12} cy={-28} rx={7} ry={12} r={24} />
    </>
  ),
  shape_circle: shape('shape_circle'),
  shape_square: shape('shape_square'),
  shape_triangle: shape('shape_triangle'),
  shape_rectangle: shape('shape_rectangle'),
  shape_star: shape('shape_star'),
  shape_heart: shape('shape_heart'),
  place_in: place('in'),
  place_on: place('on'),
  place_under: place('under'),
  box: place(null),
}
