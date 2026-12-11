import type { ReactNode } from 'react'
import type { ThingDraw } from '.'
import { CLO } from '../Kid'
import { Shine, Tube, stroke } from '../parts'

/* Clay drawings of the "weather" things: seven weather signs and ten clothes.
   Each is drawn centred on 0,0 inside a box of about -48…48 (see things/index.tsx).
   The clothes use the same colours as the garments the companion wears (CLO in Kid.tsx). */

const SUN = { f: '#ffd34d', l: '#d99a00', ray: '#ffb02e' }
const CLOUD = 'M-32 14 a13 13 0 0 1 0 -26 a19 19 0 0 1 36 -8 a15 15 0 0 1 24 12 a11 11 0 0 1 2 22z'
const Cloud = ({ x = 0, y = 0, k = 1, fill = '#fff', line = '#8fb1d8' }: { x?: number; y?: number; k?: number; fill?: string; line?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d={CLOUD} fill={fill} {...stroke(line, 3.5 / k)} />
    <path d="M-30 -2 a9 9 0 0 1 9 -8 M-6 -22 a13 13 0 0 1 14 -5" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" opacity={0.7} />
  </g>
)
const rays = (n: number, r0: number, r1: number, w: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
    const p = (r: number, d: number) => `${(c * r - s * d).toFixed(1)} ${(s * r + c * d).toFixed(1)}`
    return `M${p(r0, -w)} L${p(r1, 0)} L${p(r0, w)}Z`
  }).join(' ')
const Face = ({ y = 0, k = 1, hot = false }: { y?: number; k?: number; hot?: boolean }) => (
  <g transform={`translate(0 ${y}) scale(${k})`}>
    <ellipse cx={-9} cy={-3} rx={3.6} ry={4.6} fill="#2a2236" /><ellipse cx={9} cy={-3} rx={3.6} ry={4.6} fill="#2a2236" />
    <circle cx={-10.2} cy={-4.8} r={1.4} fill="#fff" /><circle cx={7.8} cy={-4.8} r={1.4} fill="#fff" />
    <ellipse cx={-16} cy={5} rx={4.6} ry={2.8} fill="#ff8f6b" opacity={0.7} /><ellipse cx={16} cy={5} rx={4.6} ry={2.8} fill="#ff8f6b" opacity={0.7} />
    {hot ? <ellipse cy={9} rx={5} ry={4} fill="#a8322a" /> : <path d="M-7 6 q7 8 14 0" fill="none" {...stroke('#a8521a', 2.8)} />}
  </g>
)
const Drop = ({ x, y, k = 1, fill = '#4fb4ff', line = '#1f7fd0' }: { x: number; y: number; k?: number; fill?: string; line?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(14) scale(${k})`}>
    <path d="M0 -10 C7 0 7 3 7 4.500 A7 7 0 0 1 -7 4.500 C-7 3 -7 0 0 -10Z" fill={fill} {...stroke(line, 2.6 / k)} />
    <ellipse cx={-2.4} cy={3.500} rx={1.6} ry={2.6} fill="#fff" opacity={0.7} />
  </g>
)
const Flake = ({ x = 0, y = 0, r = 10, w = 3, color = '#fff', line }: { x?: number; y?: number; r?: number; w?: number; color?: string; line?: string }) => {
  const arm = `M0 0 V${-r} M0 ${-r * 0.55} l${-r * 0.28} ${-r * 0.28} M0 ${-r * 0.55} l${r * 0.28} ${-r * 0.28}`
  const arms = (c: string, sw: number) => [0, 60, 120, 180, 240, 300].map((a) => <path key={a} d={arm} transform={`rotate(${a})`} fill="none" {...stroke(c, sw)} />)
  return <g transform={`translate(${x} ${y})`}>{line && arms(line, w + 3.6)}{arms(color, w)}</g>
}
const Thermo = ({ x = 0, y = 0, level, fill, line = '#7d8aa8' }: { x?: number; y?: number; level: number; fill: string; line?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-7 -36 a7 7 0 0 1 14 0 V12 a13 13 0 1 1 -14 0Z" fill="#fff" {...stroke(line)} />
    <path d={`M-3 ${14 - level * 48} a3 3 0 0 1 6 0 V16 h-6Z`} fill={fill} />
    <circle cy={22} r={8.500} fill={fill} />
    <circle cx={-3} cy={19.500} r={2.4} fill="#fff" opacity={0.7} />
    <path d="M7 -26 h5 M7 -16 h5 M7 -6 h5 M7 4 h5" fill="none" {...stroke(line, 2.4)} />
  </g>
)
const Leaf = ({ x, y, r, fill, line }: { x: number; y: number; r: number; fill: string; line: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M-11 0 Q0 -11 11 0 Q0 11 -11 0Z" fill={fill} {...stroke(line, 2.6)} />
    <path d="M-11 0 H7" fill="none" {...stroke(line, 2)} />
  </g>
)

const wx: Record<string, ThingDraw> = {
  wx_sunny: () => (
    <>
      <path d={rays(10, 33, 47, 7)} fill={SUN.ray} {...stroke(SUN.l, 3)} />
      <circle r={29} fill={SUN.f} {...stroke(SUN.l)} />
      <Shine cx={-12} cy={-17} rx={9} ry={4} />
      <Face y={2} />
    </>
  ),
  wx_rainy: () => (
    <>
      <Drop x={-24} y={22} /><Drop x={-2} y={36} /><Drop x={20} y={22} /><Drop x={-36} y={40} k={0.8} /><Drop x={34} y={40} k={0.8} />
      <Cloud y={-16} k={1.12} fill="#a9bbd9" line="#5d76a6" />
    </>
  ),
  wx_windy: () => (
    <>
      <Tube d="M-46 -22 H6 a11 11 0 1 0 -11 -11" w={6} fill="#bfeaf5" line="#3f9fc0" sw={3} />
      <Tube d="M-34 0 H26 a12 12 0 1 1 -12 12" w={6} fill="#bfeaf5" line="#3f9fc0" sw={3} />
      <Tube d="M-46 24 H-12" w={6} fill="#bfeaf5" line="#3f9fc0" sw={3} />
      <Leaf x={32} y={-30} r={-28} fill="#6fcf5a" line="#2f8a34" />
      <Leaf x={-28} y={40} r={20} fill="#ff9a3d" line="#c2601a" />
      <Leaf x={40} y={36} r={-50} fill="#ffd34d" line="#d99a00" />
    </>
  ),
  wx_snowy: () => (
    <>
      <circle cy={22} r={24} fill="#fff" {...stroke('#8fb1d8')} />
      <circle cy={-14} r={17} fill="#fff" {...stroke('#8fb1d8')} />
      <path d="M-15 -27 h30 l-4 -17 h-22z" fill="#3b5fc0" {...stroke('#22397c', 3)} />
      <path d="M-21 -27 h42" fill="none" {...stroke('#22397c', 5.500)} />
      <circle cx={-6} cy={-17} r={2.400} fill="#2a2236" /><circle cx={6} cy={-17} r={2.400} fill="#2a2236" />
      <path d="M0 -12 l14 3 l-14 3z" fill="#ff8a3d" {...stroke('#c2541a', 2)} />
      <path d="M-14 -1 q14 8 28 0 l1 7 q-15 8 -30 0z" fill={CLO.scarf[0]} {...stroke(CLO.scarf[1], 2.4)} />
      <circle cy={16} r={2.600} fill="#2a2236" /><circle cy={28} r={2.600} fill="#2a2236" />
      <Shine cx={-9} cy={10} rx={7} ry={3} />
      {([[-38, -30, 5.500], [38, -22, 5.500], [-40, 8, 4.500], [40, 12, 4.500], [30, -44, 4]] as const).map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#fff" {...stroke('#8fb1d8', 2.4)} />)}
    </>
  ),
  wx_cloudy: () => (
    <>
      <Cloud x={14} y={-18} k={0.86} fill="#c9d6ea" line="#7d93b8" />
      <Cloud x={-4} y={12} k={1.16} />
    </>
  ),
  wx_hot: () => (
    <>
      <g transform="translate(-10 -6)">
        <path d={rays(12, 27, 41, 5.500)} fill="#ff6a2b" {...stroke('#b93a10', 3)} />
        <circle r={25} fill="#ff9a2e" {...stroke('#b9560a')} />
        <Shine cx={-10} cy={-14} rx={8} ry={3.500} />
        <Face y={2} k={0.82} hot />
      </g>
      <Thermo x={32} y={6} level={0.9} fill="#f0352f" />
      <Drop x={-30} y={38} k={0.9} fill="#8fd8ff" /><Drop x={-6} y={44} k={0.7} fill="#8fd8ff" />
    </>
  ),
  wx_cold: () => (
    <>
      <Flake x={-13} y={-4} r={31} w={5.500} color="#dff4ff" line="#3f8fd0" />
      <circle cx={-13} cy={-4} r={5} fill="#dff4ff" {...stroke('#3f8fd0', 2.6)} />
      <Thermo x={32} y={6} level={0.12} fill="#2f7bff" line="#5f7fb8" />
      <Flake x={-34} y={38} r={8} w={2.6} color="#3f8fd0" /><Flake x={6} y={40} r={6} w={2.4} color="#3f8fd0" />
    </>
  ),
}

const [HAT, HATL] = CLO.hat, [RIB, RIBL] = CLO.ribbon, [COAT, COATL] = CLO.coat, [FUR, FURL] = CLO.fur, [TEE, TEEL] = CLO.tee
const [SHO, SHOL] = CLO.shorts, [SNK, SNKL] = CLO.shoes, [SOCK, SOCKL] = CLO.socks, [DRS, DRSL] = CLO.dress, [BOOT, BOOTL] = CLO.boots, [BRO, BROL] = CLO.brolly, [SCF, SCFL] = CLO.scarf
const pair = (one: ReactNode, dx: number, dy: number, r = 0) => (
  <>
    <g transform={`translate(${dx} ${-dy}) rotate(${r})`}>{one}</g>
    <g transform={`translate(${-dx} ${dy}) rotate(${-r})`}>{one}</g>
  </>
)
const sneaker = (
  <>
    <path d="M-30 -14 q9 5 16 -1 l14 9 q20 2 24 12 v7 h-54z" fill={SNK} {...stroke(SNKL)} />
    <path d="M-31 9 h56 q3 0 3 4 q0 6 -6 6 h-50 q-5 0 -5 -5 q0 -5 2 -5z" fill="#fff" {...stroke(SNKL, 3)} />
    <path d="M10 -3 q10 2 13 9 h-13 q-4 -4 0 -9z" fill="#fff" opacity={0.9} />
    <path d="M-12 -11 l8 8 M-6 -15 l8 8" fill="none" {...stroke('#fff', 3)} />
  </>
)
const sock = (
  <>
    <path d="M-14 -32 h22 v32 q14 3 20 12 q5 12 -8 12 h-22 q-12 0 -12 -12z" fill={SOCK} {...stroke(SOCKL)} />
    <path d="M-14 -34 h22 v10 h-22z" fill="#fff" {...stroke(SOCKL, 3)} />
    <path d="M-12.300 -15 h18.600 M-12.300 -6 h18.600" fill="none" stroke="#fff" strokeWidth={4.500} />
    <path d="M16 23 q10 -1 10 -9" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
  </>
)
const boot = (
  <>
    <path d="M-15 -34 h24 v34 q16 2 22 12 q3 8 -1 12 h-45z" fill={BOOT} {...stroke(BOOTL)} />
    <path d="M-17 23 h49 v5 q0 4 -4 4 h-41 q-4 0 -4 -4z" fill="#f0a020" {...stroke(BOOTL, 3)} />
    <path d="M-17 -36 h28 v9 h-28z" fill="#ffe894" {...stroke(BOOTL, 3)} />
    <Shine cx={-7} cy={-8} rx={3} ry={10} r={0} />
  </>
)

const clo: Record<string, ThingDraw> = {
  clo_hat: () => (
    <g transform="rotate(-6)">
      <ellipse cy={14} rx={47} ry={15} fill={HAT} {...stroke(HATL)} />
      <path d="M-27 12 C-27 -40 27 -40 27 12 Q0 22 -27 12Z" fill={HAT} {...stroke(HATL)} />
      <path d="M-27 8 Q0 18 27 8 L26.500 -3 Q0 7 -26.500 -3Z" fill={RIB} {...stroke(RIBL, 2.6)} />
      <path d="M17 5 l-10 -9 l1 15z M17 5 l11 -10 l0 16z" fill={RIB} {...stroke(RIBL, 2.6)} />
      <Shine cx={-11} cy={-17} rx={9} ry={4} />
      <path d="M-36 19 q12 6 26 7" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.5} />
    </g>
  ),
  clo_coat: () => (
    <>
      <path d="M-20 -32 L-44 14 L-30 22 L-19 0Z" fill={COAT} {...stroke(COATL)} />
      <path d="M20 -32 L44 14 L30 22 L19 0Z" fill={COAT} {...stroke(COATL)} />
      <path d="M-45 12 l14 9 l-4 8 l-15 -9z" fill={FUR} {...stroke(FURL, 2.6)} /><path d="M45 12 l-14 9 l4 8 l15 -9z" fill={FUR} {...stroke(FURL, 2.6)} />
      <path d="M-21 -34 Q0 -26 21 -34 L27 40 Q0 47 -27 40Z" fill={COAT} {...stroke(COATL)} />
      <path d="M0 -24 V43" fill="none" {...stroke(COATL, 3)} />
      {[-8, 8, 24].map((y) => <circle key={y} cx={8} cy={y} r={3.600} fill="#ffd34d" {...stroke('#d99a00', 2)} />)}
      <path d="M-21 18 h11 M13 18 h8" fill="none" {...stroke(COATL, 3)} />
      <path d="M-22 -38 Q0 -24 22 -38 L22 -27 Q0 -12 -22 -27Z" fill={FUR} {...stroke(FURL, 2.8)} />
      <Shine cx={-13} cy={-4} rx={4} ry={11} r={6} />
    </>
  ),
  clo_tshirt: () => (
    <>
      <path d="M-18 -34 Q0 -22 18 -34 L46 -16 L35 4 L24 -2 V36 Q0 41 -24 36 V-2 L-35 4 L-46 -16Z" fill={TEE} {...stroke(TEEL)} />
      <path d="M-24 4 Q0 9 24 4 V13 Q0 18 -24 13Z M-24 21 Q0 26 24 21 V30 Q0 35 -24 30Z" fill="#fff6e0" />
      <path d="M-18 -34 Q0 -22 18 -34 L46 -16 L35 4 L24 -2 V36 Q0 41 -24 36 V-2 L-35 4 L-46 -16Z" fill="none" {...stroke(TEEL)} />
      <path d="M-12 -33 Q0 -17 12 -33" fill="none" {...stroke(TEEL, 3)} />
      <Shine cx={-30} cy={-14} rx={7} ry={3} r={-32} />
    </>
  ),
  clo_shorts: () => (
    <>
      <path d="M-34 -30 H34 L42 30 Q24 36 5 31 L0 2 L-5 31 Q-24 36 -42 30Z" fill={SHO} {...stroke(SHOL)} />
      <path d="M-34 -30 H34 L35.500 -18 H-35.500Z" fill="#8fe08a" {...stroke(SHOL, 3)} />
      <path d="M0 -17 V2" fill="none" {...stroke(SHOL, 3)} />
      <path d="M-4 -14 q-8 10 -3 16 M4 -14 q8 10 3 16" fill="none" {...stroke('#fff', 3)} />
      <path d="M-39 22 Q-24 27 -7 23 M39 22 Q24 27 7 23" fill="none" {...stroke('#d8f7c8', 3.400)} />
      <Shine cx={-22} cy={-2} rx={4} ry={10} r={8} />
    </>
  ),
  clo_shoes: () => pair(sneaker, 9, 14),
  clo_socks: () => pair(sock, 17, 6, -8),
  clo_dress: () => (
    <>
      <path d="M-22 -40 h10 Q0 -28 12 -40 h10 l6 30 L44 34 Q0 48 -44 34 L-28 -10Z" fill={DRS} {...stroke(DRSL)} />
      {([[-13, -22], [12, -18], [-20, 10], [-2, 18], [18, 8], [30, 27], [-31, 28], [8, 33], [-12, 34]] as const).map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={3.200} fill="#fff" opacity={0.92} />)}
      <path d="M-28.500 -12 Q0 -4 28.500 -12 L30 -3 Q0 5 -30 -3Z" fill={RIB} {...stroke(RIBL, 2.6)} />
      <path d="M0 -5 l-11 -7 v14z M0 -5 l11 -7 v14z" fill="#ffd34d" {...stroke('#d99a00', 2.4)} />
      <circle cy={-5} r={3.600} fill="#ffd34d" {...stroke('#d99a00', 2.4)} />
    </>
  ),
  clo_boots: () => pair(boot, 15, 4, -5),
  clo_umbrella: () => (
    <g transform="rotate(12) translate(0 4)">
      <Tube d="M0 -20 V34 a8 8 0 0 0 16 0" w={5} fill="#ffd34d" line="#d99a00" sw={2.6} />
      {[-46, -23, 0, 23].map((x, i) => (
        <path key={x} d={`M0 -46 Q${x * 0.96} -42 ${x} -8 Q${x + 11.500} -18 ${x + 23} -8 Q${(x + 23) * 0.96} -42 0 -46Z`} fill={i % 2 ? '#fff6fa' : BRO} {...stroke(BROL, 3.2)} />
      ))}
      <path d="M0 -46 v-6" fill="none" {...stroke(BROL, 5)} />
      <Shine cx={-24} cy={-33} rx={9} ry={3.500} r={-34} />
    </g>
  ),
  clo_scarf: () => (
    <>
      <path d="M-2 -8 L20 -10 L30 38 L8 42Z" fill={SCF} {...stroke(SCFL)} />
      <path d="M2.500 12 l23 -3 M5.500 26 l23 -3" fill="none" stroke="#fff" strokeWidth={5.500} />
      <path d="M-2 -8 L20 -10 L30 38 L8 42Z" fill="none" {...stroke(SCFL)} />
      <path d="M10 42 l1 7 M17 41 l1 7 M24 40 l1 7" fill="none" {...stroke(SCFL, 3)} />
      <path d="M-40 -30 Q0 -6 40 -30 L42 -10 Q0 16 -42 -10Z" fill={SCF} {...stroke(SCFL)} />
      <path d="M-22 -19 l-3 18 M0 -13 v19 M22 -19 l3 18" fill="none" stroke="#fff" strokeWidth={5.500} strokeLinecap="round" />
      <Shine cx={-30} cy={-19} rx={6} ry={2.600} r={24} />
    </>
  ),
}

export const WEATHER_THINGS: Record<string, ThingDraw> = { ...wx, ...clo }
