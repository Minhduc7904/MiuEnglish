import { B } from '../rig/Rig'
import { type Animator, type Pose, bell, ease, seg, wave } from '../rig/core'
import { Shine, stroke } from './parts'

/* Clay props that are not characters: number tiles, hands, things to count, a cake, a robot. */
const FONT = { fontFamily: "'Baloo 2', sans-serif", fontWeight: 800, textAnchor: 'middle' as const }
const TILE: [fill: string, line: string][] = [['#ff6b6b', '#c23b32'], ['#3b9eff', '#1f5fbd'], ['#ffc83a', '#d18a00'], ['#3ccf7e', '#1b9a54'], ['#a685ff', '#6a48d8']]
export const tileTone = (n: number) => TILE[(n - 1) % TILE.length]

/** a block with a number, 100 × 100, centred */
export function NumberTile({ n, r = 0 }: { n: number; r?: number }) {
  const [fill, line] = tileTone(n)
  return (
    <g transform={r ? `rotate(${r})` : undefined}>
      <rect x={-48} y={-42} width={96} height={96} rx={22} fill={line} />
      <rect x={-48} y={-50} width={96} height={96} rx={22} fill={fill} {...stroke(line, 4)} />
      <Shine cx={-20} cy={-34} rx={18} ry={6} r={-14} />
      <text y={n > 9 ? 18 : 22} fontSize={n > 9 ? 58 : 70} {...FONT} fill="#fff" stroke={line} strokeWidth={3} paintOrder="stroke">{n}</text>
    </g>
  )
}

const SK = '#ffd3ad', SKL = '#c17a4a'
// counting order: index, middle, ring, little, thumb
const FINGERS: [x: number, len: number][] = [[-16.5, 31], [-5.5, 36], [5.5, 32], [16.5, 25]]
/** an open hand showing n fingers (0–5); `lit` fingers have been counted */
export function Hand({ n, flip, lit = 0, onFinger }: { n: number; flip?: boolean; lit?: number; onFinger?: () => void }) {
  const tap = onFinger ? { onClick: onFinger, style: { cursor: 'pointer' } } : {}
  const tone = (i: number) => (i < lit ? '#ffe08a' : SK)
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <rect x={-13} y={18} width={26} height={30} rx={8} fill={SK} {...stroke(SKL)} />
      {FINGERS.map(([x, len], i) => {
        const up = i < n, l = up ? len : 8
        return (
          <g key={i} {...(up ? tap : {})}>
            {up && <rect x={x - 9} y={-26 - l} width={18} height={l + 12} fill="transparent" />}
            <rect x={x - 5.5} y={-22 - l} width={11} height={l + 12} rx={5.5} fill={tone(i)} {...stroke(SKL)} />
          </g>
        )
      })}
      {n >= 5 && (
        <g transform="translate(-20 6) rotate(-58)" {...tap}>
          <rect x={-6} y={-30} width={12} height={32} rx={6} fill={tone(4)} {...stroke(SKL)} />
        </g>
      )}
      <rect x={-23} y={-22} width={46} height={46} rx={15} fill={SK} {...stroke(SKL)} />
      <rect x={-21} y={-26} width={42} height={12} fill={SK} />
      {FINGERS.map(([x], i) => i >= n && <path key={i} d={`M${x - 4} -8 q4 4 8 0`} fill="none" {...stroke(SKL, 2.5)} />)}
      {n < 5 && <rect x={-20} y={2} width={22} height={11} rx={5.5} fill={SK} {...stroke(SKL, 3)} transform="rotate(14 -20 8)" />}
      <path d="M-8 15 q9 5 18 -1" fill="none" {...stroke(SKL, 2.2)} opacity={0.6} />
    </g>
  )
}
/** one or two hands showing n fingers (0–10), about 150 wide */
export function Hands({ n, lit = 0, onFinger }: { n: number; lit?: number; onFinger?: () => void }) {
  if (n <= 5) return <Hand n={n} lit={lit} onFinger={onFinger} />
  return (
    <>
      <g transform="translate(-36 0)"><Hand n={5} lit={lit} onFinger={onFinger} /></g>
      <g transform="translate(36 0)"><Hand n={n - 5} flip lit={Math.max(0, lit - 5)} onFinger={onFinger} /></g>
    </>
  )
}

const BALLOON = ['#ff6b6b', '#3b9eff', '#ffc83a', '#3ccf7e', '#a685ff', '#ff8fc0']
/** small things to count, about 56 across, centred */
export function Thing({ kind, tone = 0 }: { kind: string; tone?: number }) {
  if (kind === 'stars') return <path d="M0 -27 l8 17 18.500 2.500 -13.500 13 3.300 18.500 -16.300 -9 -16.300 9 3.300 -18.500 -13.500 -13 18.500 -2.500z" fill="#ffd34d" {...stroke('#d99a00')} />
  if (kind === 'balls') return (
    <>
      <circle r={25} fill="#fff" />
      <path d="M-25 0 a25 25 0 0 1 25 -25 q-8 25 -25 25z" fill="#ff6b6b" /><path d="M25 0 a25 25 0 0 1 -25 25 q8 -25 25 -25z" fill="#ffc83a" /><path d="M0 -25 a25 25 0 0 1 25 25 q-25 -8 -25 -25z" fill="#3b9eff" />
      <circle r={25} fill="none" {...stroke('#3b6fd9')} />
    </>
  )
  if (kind === 'balloons') {
    const c = BALLOON[tone % BALLOON.length]
    return (
      <>
        <path d="M0 14 q-5 9 0 15 t0 12" fill="none" stroke="#8a93ad" strokeWidth={2.5} strokeLinecap="round" />
        <ellipse cy={-8} rx={20} ry={24} fill={c} stroke="rgba(0,0,0,.28)" strokeWidth={3.5} />
        <path d="M-4 15 l4 -4 4 4z" fill={c} stroke="rgba(0,0,0,.28)" strokeWidth={3} strokeLinejoin="round" />
        <ellipse cx={-8} cy={-17} rx={5} ry={8} fill="#fff" opacity={0.5} transform="rotate(20 -8 -17)" />
      </>
    )
  }
  return (
    <>
      <path d="M0 -15 q-25 -12 -27 11 q0 26 19 28 q8 -3 8 -3 q0 0 8 3 q19 -2 19 -28 q-2 -23 -27 -11z" fill="#ff6b5e" {...stroke('#c23b32')} />
      <path d="M0 -15 q0 -10 6 -14" fill="none" {...stroke('#7a4520')} /><path d="M5 -25 q11 -7 16 3 q-11 5 -16 -3z" fill="#5fc86a" {...stroke('#2f8f37', 2)} />
      <ellipse cx={-13} cy={-3} rx={4} ry={8} fill="#fff" opacity={0.45} transform="rotate(18 -13 -3)" />
    </>
  )
}

const CANDLE = ['#ff8fc0', '#7fd0ff', '#ffd34d', '#9be37a']
/** a birthday cake with n candles; the base sits on y = 0 */
export function Cake({ n, lit = 0, onCandle }: { n: number; lit?: number; onCandle?: () => void }) {
  const gap = Math.min(22, 150 / n)
  return (
    <>
      <ellipse cy={2} rx={104} ry={13} fill="#fff" {...stroke('#b9c6dc')} />
      <path d="M-88 -4 v-52 q0 -14 14 -14 h148 q14 0 14 14 v52 q-88 16 -176 0z" fill="#ffb98a" {...stroke('#c97a45')} />
      <path d="M-88 -30 q22 12 44 0 t44 0 t44 0 t44 0" fill="none" {...stroke('#fff', 6)} />
      <path d="M-88 -52 q0 -18 14 -18 h148 q14 0 14 18 q-10 14 -22 2 q-11 16 -24 2 q-12 18 -26 0 q-12 16 -26 0 q-12 18 -26 2 q-13 14 -24 -2 q-12 12 -22 -4z" fill="#ff8fc0" {...stroke('#d6477f')} />
      {[-58, -19, 19, 58].map((x) => <circle key={x} cx={x} cy={-14} r={5} fill="#ff6b6b" />)}
      {Array.from({ length: n }, (_, i) => {
        const x = (i - (n - 1) / 2) * gap
        return (
          <g key={i} transform={`translate(${x} -70)`} onClick={onCandle} style={onCandle ? { cursor: 'pointer' } : undefined}>
            <rect x={-10} y={-48} width={20} height={52} fill="transparent" />
            <rect x={-4.5} y={-28} width={9} height={30} rx={3} fill={CANDLE[i % 4]} {...stroke('rgba(0,0,0,.3)', 2.5)} />
            <path className="flame" d="M0 -46 q9 10 0 17 q-9 -7 0 -17z" fill={i < lit ? '#ff7a1a' : '#ffd34d'} {...stroke('#f08a1c', 2)} />
          </g>
        )
      })}
    </>
  )
}

/* ───────────── robot (built piece by piece; arms really swing at the shoulder) ───────────── */
const RB = { f: '#b8c7dc', l: '#5d6f8c', d: '#8ea2bf', a: '#3b9eff', al: '#1f5fbd', y: '#ffd34d' }
export const ROBOT_BOX = '-95 -215 190 230'
export const RobotPiece = ({ part }: { part: string }) => {
  switch (part) {
    case 'head': return (
      <>
        <path d="M0 -34 v-16" {...stroke(RB.l, 4)} /><circle cy={-54} r={7} fill="#ff6b6b" {...stroke('#c23b32', 3)} />
        <rect x={-40} y={-34} width={80} height={64} rx={16} fill={RB.f} {...stroke(RB.l)} />
        <rect x={-48} y={-10} width={9} height={20} rx={4} fill={RB.d} {...stroke(RB.l, 3)} /><rect x={39} y={-10} width={9} height={20} rx={4} fill={RB.d} {...stroke(RB.l, 3)} />
        <Shine cx={-18} cy={-24} rx={14} ry={4} r={-8} />
      </>
    )
    case 'eyes': return (
      <>
        {[-17, 17].map((x) => <g key={x}><circle cx={x} r={12} fill="#fff" {...stroke(RB.l, 3)} /><circle cx={x} r={6.5} fill="#1b2a5c" /><circle cx={x - 2.500} cy={-2.500} r={2.200} fill="#fff" /></g>)}
      </>
    )
    case 'mouth': return (
      <>
        <rect x={-20} y={-8} width={40} height={16} rx={6} fill="#fff" {...stroke(RB.l, 3)} />
        <path d="M-10 -8 v16 M0 -8 v16 M10 -8 v16" stroke={RB.l} strokeWidth={2.5} />
      </>
    )
    case 'arm': return (
      <>
        <rect x={-9} y={-6} width={18} height={52} rx={9} fill={RB.a} {...stroke(RB.al)} />
        <circle r={10} fill={RB.y} {...stroke('#d99a00', 3)} />
      </>
    )
    case 'hand': return (
      <>
        <path d="M-11 -4 a11 11 0 0 1 22 0 v10 h-6 v-8 a5 5 0 0 0 -10 0 v8 h-6z" fill={RB.d} {...stroke(RB.l, 3)} transform="rotate(180)" />
      </>
    )
    case 'leg': return <rect x={-11} y={0} width={22} height={40} rx={8} fill={RB.a} {...stroke(RB.al)} />
    case 'foot': return <path d="M-17 0 q0 -16 17 -16 q17 0 17 16z" fill="#ff6b6b" {...stroke('#c23b32')} />
    default: return null
  }
}
const Ghost = ({ d }: { d: string }) => <path d={d} fill="rgba(255,255,255,.35)" stroke="#fff" strokeWidth={3} strokeDasharray="7 7" strokeLinecap="round" />
/** `has` lists the pieces already put on; the next missing one is shown as a dashed outline */
export function Robot({ has, next }: { has: string[]; next?: string }) {
  const on = (p: string) => has.includes(p)
  const ghost = (p: string) => next === p
  return (
    <>
      <ellipse rx={62} ry={9} fill="rgba(20,40,90,.16)" />
      <B id="root">
        {on('legs') ? [-22, 22].map((x) => <g key={x} transform={`translate(${x} -56)`}><RobotPiece part="leg" /></g>) : ghost('legs') && <Ghost d="M-33 -56 h22 v40 h-22z M11 -56 h22 v40 h-22z" />}
        {on('feet') ? [-22, 22].map((x) => <g key={x} transform={`translate(${x} 0)`}><RobotPiece part="foot" /></g>) : ghost('feet') && <Ghost d="M-39 0 q0 -16 17 -16 q17 0 17 16z M5 0 q0 -16 17 -16 q17 0 17 16z" />}
        {([['L', -1], ['R', 1]] as const).map(([s, k]) => (
          <B key={s} id={`arm${s}`} x={k * 50} y={-112} r={-k * 8}>
            {on('arms') ? <RobotPiece part="arm" /> : ghost('arms') && <Ghost d="M-9 -6 h18 v52 h-18z" />}
            {on('hands') ? <g transform="translate(0 52)"><RobotPiece part="hand" /></g> : ghost('hands') && on('arms') && <Ghost d="M-11 46 h22 v16 h-22z" />}
          </B>
        ))}
        <B id="body" y={-88}>
          <rect x={-40} y={-36} width={80} height={70} rx={16} fill={RB.f} {...stroke(RB.l)} />
          <rect x={-24} y={-20} width={48} height={30} rx={8} fill="#e9f1fb" {...stroke(RB.l, 3)} />
          <B id="heart"><path d="M0 6 c-13 -9 -8 -17 0 -11 c8 -6 13 2 0 11z" fill="#ff6b6b" transform="translate(0 -4)" /></B>
          <circle cx={-14} cy={22} r={4.500} fill={RB.y} /><circle cy={22} r={4.500} fill="#3ccf7e" /><circle cx={14} cy={22} r={4.500} fill="#ff6b6b" />
          <Shine cx={-20} cy={-28} rx={12} ry={3.500} r={-8} />
        </B>
        <B id="head" y={-158}>
          {on('head') ? <RobotPiece part="head" /> : ghost('head') && <Ghost d="M-40 -34 h80 v64 h-80z" />}
          <B id="eyes" y={-8}>{on('eyes') ? <RobotPiece part="eyes" /> : ghost('eyes') && <Ghost d="M-29 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0 M5 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0" />}</B>
          <g transform="translate(0 16)">{on('mouth') ? <RobotPiece part="mouth" /> : ghost('mouth') && <Ghost d="M-20 -8 h40 v16 h-40z" />}</g>
        </B>
      </B>
    </>
  )
}
export const robotAnim: Animator = (t, at, action) => {
  const p: Pose = {
    root: {}, body: { sy: 1 + wave(t, 0.5) * 0.012 }, heart: { sx: 1 + bell((t * 1.1) % 1, 0, 0.3) * 0.25, sy: 1 + bell((t * 1.1) % 1, 0, 0.3) * 0.25 },
    head: { r: wave(t, 0.22) * 2 }, eyes: { sy: (t * 0.31 + 0.4) % 1 < 0.035 ? 0.1 : 1 }, armL: { r: wave(t, 0.3) * 3 }, armR: { r: -wave(t, 0.3) * 3 },
  }
  if (action === 'snap') {
    // a new piece clicks into place: a quick squash and a little hop
    const k = bell(at, 0, 0.32)
    p.root = { y: -8 * bell(at, 0.05, 0.4) }
    p.body = { sy: 1 - 0.06 * k, sx: 1 + 0.05 * k }
    p.head = { y: 3 * k }
  } else if (action === 'wave') {
    const up = ease.out(seg(at, 0, 0.35))
    p.armR = { r: -(150 * up + wave(at, 2.2) * 20 * up) }
    p.armL = { r: 14 * up }
    p.head = { r: -6 * up + wave(at, 2.2) * 3 }
    p.root = { y: -Math.abs(wave(at, 1.1)) * 5 * up }
  }
  return p
}
