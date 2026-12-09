import type { ReactNode } from 'react'
import type { SceneId } from '../characters'

/* Each scene is a set of 800-wide tiles that the Stage scrolls at different speeds (parallax). */
export type SceneDef = {
  sky: [string, string]
  ground: [string, string]
  groundY: number
  Static?: () => ReactNode
  Far: () => ReactNode
  Mid: () => ReactNode
  Near: () => ReactNode
  clouds?: boolean
}

const hills = (y: number, amp: number, fill: string) => (
  <path d={`M0 ${y} Q100 ${y - amp} 200 ${y} T400 ${y} T600 ${y} T800 ${y} V520 H0Z`} fill={fill} />
)
const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity={0.95}>
    <ellipse rx={48} ry={17} />
    <circle cx={-20} cy={-10} r={18} />
    <circle cx={8} cy={-18} r={23} />
    <circle cx={32} cy={-6} r={14} />
  </g>
)
export const Clouds = () => (
  <>
    <Cloud x={90} y={70} />
    <Cloud x={330} y={120} s={0.7} />
    <Cloud x={560} y={60} s={1.15} />
    <Cloud x={730} y={140} s={0.6} />
  </>
)
const Sun = ({ x = 660, y = 90, c = '#ffd84a' }) => (
  <g>
    <circle cx={x} cy={y} r={62} fill={c} opacity={0.25} />
    <circle cx={x} cy={y} r={42} fill={c} />
    <circle cx={x - 12} cy={y - 12} r={14} fill="#fff" opacity={0.35} />
  </g>
)
const Tree = ({ x, y, s = 1, leaf = '#4fb65a', dark = '#3a9a49', trunk = '#9a6a3c' }: { x: number; y: number; s?: number; leaf?: string; dark?: string; trunk?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-52} width={16} height={56} rx={6} fill={trunk} />
    <circle cx={-22} cy={-66} r={26} fill={dark} />
    <circle cx={22} cy={-64} r={28} fill={dark} />
    <circle cx={0} cy={-88} r={34} fill={leaf} />
    <circle cx={-12} cy={-98} r={10} fill="#fff" opacity={0.18} />
  </g>
)
const Bush = ({ x, y, s = 1, c = '#46ad55' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <circle cx={-18} cy={-10} r={16} />
    <circle cx={0} cy={-18} r={20} />
    <circle cx={20} cy={-10} r={15} />
    <rect x={-32} y={-10} width={66} height={14} rx={7} />
  </g>
)
const Tuft = ({ x, y, c = '#3f9f4a', s = 1 }: { x: number; y: number; c?: string; s?: number }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-10 0 q2 -14 -4 -20 q10 4 10 20 q0 -18 6 -26 q4 10 0 26 q4 -12 12 -16 q-2 8 -6 16z" fill={c} />
)
const Flower = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0 v-16" stroke="#3f9f4a" strokeWidth={3} strokeLinecap="round" />
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={a} cx={Math.sin((a * Math.PI) / 180) * 6} cy={-18 - Math.cos((a * Math.PI) / 180) * 6} r={4.6} fill={c} />
    ))}
    <circle cy={-18} r={3.4} fill="#ffd84a" />
  </g>
)
const Rock = ({ x, y, s = 1, c = '#b9b3a8' }: { x: number; y: number; s?: number; c?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-20 0 q-4 -16 10 -20 q18 -6 26 8 q6 8 0 12z" fill={c} />
    <path d="M-8 -16 q10 -4 16 2" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.4} fill="none" />
  </g>
)
const nearMeadow = (tuft: string, flowers: string[]) => (
  <>
    {[40, 180, 330, 470, 610, 740].map((x, i) => <Tuft key={x} x={x} y={452 + (i % 3) * 14} c={tuft} />)}
    {[110, 260, 420, 560, 690].map((x, i) => <Flower key={x} x={x} y={468 + (i % 2) * 16} c={flowers[i % flowers.length]} />)}
    {[70, 300, 520, 770].map((x, i) => <ellipse key={x} cx={x} cy={438 + (i % 2) * 40} rx={22} ry={5} fill="#fff" opacity={0.12} />)}
  </>
)

const meadow: SceneDef = {
  sky: ['#74ccff', '#e2f7ff'], ground: ['#74d463', '#4cae49'], groundY: 420, clouds: true,
  Static: () => <Sun />,
  Far: () => hills(330, 54, '#b9ecA2'),
  Mid: () => (
    <>
      {hills(372, 34, '#93dc7d')}
      <Tree x={120} y={372} s={0.9} />
      <Tree x={470} y={380} s={1.1} leaf="#5cc267" />
      <Bush x={300} y={392} />
      <Bush x={680} y={388} s={1.2} c="#52b85f" />
    </>
  ),
  Near: () => nearMeadow('#3f9f4a', ['#ff7aa8', '#fff', '#ffb84a']),
}

const farm: SceneDef = {
  sky: ['#86d5ff', '#fff6d8'], ground: ['#9ad65a', '#6db845'], groundY: 420, clouds: true,
  Static: () => <Sun x={130} y={84} />,
  Far: () => hills(336, 40, '#d6ee9a'),
  Mid: () => (
    <>
      {hills(376, 26, '#b4e070')}
      <g transform="translate(560 386)">
        <path d="M-70 0 V-70 L0 -116 L70 -70 V0Z" fill="#e8574a" />
        <path d="M-82 -64 L0 -124 L82 -64" fill="none" stroke="#fff5e6" strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
        <rect x={-24} y={-52} width={48} height={52} rx={4} fill="#b53a30" />
        <path d="M-24 -52 L24 0 M24 -52 L-24 0" stroke="#fff5e6" strokeWidth={5} />
        <circle cy={-84} r={11} fill="#fff5e6" />
      </g>
      {[40, 100, 160, 220, 280, 340].map((x) => (
        <rect key={x} x={x} y={352} width={12} height={40} rx={5} fill="#f6e2b8" />
      ))}
      <rect x={30} y={360} width={332} height={8} rx={4} fill="#f6e2b8" />
      <rect x={30} y={376} width={332} height={8} rx={4} fill="#f6e2b8" />
      <g transform="translate(730 392)">
        <ellipse rx={36} ry={26} fill="#f2c94c" />
        <path d="M-20 -8 q20 -12 40 0 M-24 6 q24 -10 48 0" stroke="#d9a520" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    </>
  ),
  Near: () => nearMeadow('#5aa63a', ['#ffe14a', '#fff', '#ff8f6b']),
}

const Acacia = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-6 0 q4 -40 -8 -74 M0 -40 q14 -14 26 -34" stroke="#8a5a2f" strokeWidth={10} strokeLinecap="round" fill="none" />
    <ellipse cx={-8} cy={-86} rx={62} ry={18} fill="#7fae3f" />
    <ellipse cx={30} cy={-78} rx={40} ry={13} fill="#93c14c" />
  </g>
)
const savanna: SceneDef = {
  sky: ['#ffb866', '#fff0c4'], ground: ['#f0cf72', '#d9ac4c'], groundY: 420,
  Static: () => <Sun x={620} y={150} c="#ff8a3c" />,
  Far: () => (
    <>
      <path d="M0 340 L80 300 H200 L250 340 H420 L470 280 H600 L660 340 H800 V520 H0Z" fill="#f2b56a" />
    </>
  ),
  Mid: () => (
    <>
      {hills(378, 22, '#e3b65a')}
      <Acacia x={150} y={382} />
      <Acacia x={600} y={388} s={1.25} />
      <Rock x={380} y={392} s={1.4} c="#c99b62" />
    </>
  ),
  Near: () => (
    <>
      {[60, 210, 350, 500, 640, 760].map((x, i) => <Tuft key={x} x={x} y={452 + (i % 3) * 14} c="#c7913a" />)}
      <Rock x={120} y={480} c="#c9a878" />
      <Rock x={580} y={470} s={0.8} c="#c9a878" />
    </>
  ),
}

const Trunk = ({ x, w = 44 }: { x: number; w?: number }) => (
  <g>
    <rect x={x} y={-20} width={w} height={420} fill="#7a5233" />
    <rect x={x + w * 0.62} y={-20} width={w * 0.2} height={420} fill="#000" opacity={0.12} />
    <path d={`M${x + w / 2} 0 q-40 90 -10 180`} stroke="#3f9a4d" strokeWidth={6} fill="none" strokeLinecap="round" />
    {[60, 120].map((yy) => <ellipse key={yy} cx={x + w / 2 - 24} cy={yy} rx={10} ry={6} fill="#52b85f" transform={`rotate(-30 ${x + w / 2 - 24} ${yy})`} />)}
  </g>
)
const jungle: SceneDef = {
  sky: ['#8fe3c0', '#e6fbe8'], ground: ['#5fc46f', '#3b9450'], groundY: 420,
  Far: () => (
    <g fill="#57b987">
      {[0, 100, 200, 300, 400, 500, 600, 700].map((x, i) => <circle key={x} cx={x + 50} cy={290 - (i % 3) * 18} r={78} />)}
      <rect y={300} width={800} height={120} />
    </g>
  ),
  Mid: () => (
    <>
      <Trunk x={90} />
      <Trunk x={520} w={56} />
      <g fill="#2f8f4e">
        {[0, 130, 260, 390, 520, 650].map((x, i) => <ellipse key={x} cx={x + 60} cy={8 + (i % 2) * 14} rx={90} ry={38} />)}
      </g>
      <g fill="#43a85a">
        {[40, 200, 360, 500, 700].map((x, i) => <ellipse key={x} cx={x} cy={30 + (i % 2) * 10} rx={60} ry={24} />)}
      </g>
      <Bush x={300} y={396} s={1.3} c="#2f8f4e" />
      <Bush x={720} y={398} s={1.1} c="#2f8f4e" />
    </>
  ),
  Near: () => (
    <>
      {[50, 190, 340, 480, 620, 750].map((x, i) => <Tuft key={x} x={x} y={452 + (i % 3) * 14} c="#2f8546" s={1.3} />)}
      {[130, 560].map((x) => (
        <g key={x} transform={`translate(${x} 476)`}>
          <rect x={-5} y={-12} width={10} height={14} rx={4} fill="#fff3dc" />
          <path d="M-16 -10 q16 -22 32 0z" fill="#ff6b6b" />
          <circle cx={-5} cy={-16} r={2.6} fill="#fff" /><circle cx={6} cy={-14} r={2} fill="#fff" />
        </g>
      ))}
    </>
  ),
}

const Reed = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0 q-2 -40 2 -70 M10 0 q4 -30 0 -52 M-8 0 q-8 -24 -14 -40" stroke="#4d9f4a" strokeWidth={4} fill="none" strokeLinecap="round" />
    <rect x={-3} y={-86} width={10} height={24} rx={5} fill="#8a5a2f" />
    <rect x={6} y={-64} width={8} height={18} rx={4} fill="#8a5a2f" />
  </g>
)
const Lily = ({ x, y, flower }: { x: number; y: number; flower?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-26 0 a26 9 0 1 0 52 0 a26 9 0 1 0 -52 0 M0 0 l22 -6" fill="#59c16a" />
    {flower && <path d="M0 -2 q-10 -8 -6 -16 q6 2 6 10 q0 -8 6 -10 q4 8 -6 16z" fill="#ff9fc0" />}
  </g>
)
const pond: SceneDef = {
  sky: ['#7fd2ff', '#e8faff'], ground: ['#79d267', '#4fb04c'], groundY: 420, clouds: true,
  Static: () => <Sun x={140} y={90} />,
  Far: () => (
    <>
      {hills(310, 44, '#b9ecA2')}
      <Tree x={640} y={318} s={0.7} />
      <Tree x={250} y={322} s={0.6} leaf="#5cc267" />
    </>
  ),
  Mid: () => (
    <>
      <rect y={330} width={800} height={80} fill="#5ec3f2" />
      <rect y={330} width={800} height={10} fill="#8fdcff" />
      {[60, 260, 470, 660].map((x, i) => <path key={x} d={`M${x} ${356 + (i % 2) * 20} h46`} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.5} />)}
      <Lily x={150} y={372} flower />
      <Lily x={390} y={356} />
      <Lily x={600} y={380} flower />
      <Reed x={320} y={404} />
      <Reed x={740} y={404} />
    </>
  ),
  Near: () => (
    <>
      {nearMeadow('#3f9f4a', ['#fff', '#ffe14a', '#c9a7ff'])}
      <Rock x={220} y={440} />
    </>
  ),
}

const Seaweed = ({ x, y, h = 90, c = '#2fb38a' }: { x: number; y: number; h?: number; c?: string }) => (
  <path d={`M${x} ${y} q-16 ${-h * 0.25} 0 ${-h * 0.5} q16 ${-h * 0.25} 0 ${-h * 0.5} M${x + 14} ${y} q14 ${-h * 0.2} 0 ${-h * 0.38} q-12 ${-h * 0.16} 0 ${-h * 0.34}`} stroke={c} strokeWidth={9} strokeLinecap="round" fill="none" />
)
const Coral = ({ x, y, c, s = 1 }: { x: number; y: number; c: string; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c} strokeWidth={12} strokeLinecap="round" fill="none">
    <path d="M0 0 v-46 M0 -20 q-22 -4 -24 -30 M0 -28 q22 -4 26 -30 M-24 -34 q-12 -2 -14 -16 M26 -40 q10 -4 12 -14" />
  </g>
)
const sea: SceneDef = {
  sky: ['#4fb8f0', '#1463b8'], ground: ['#f6e0a4', '#dcbf7c'], groundY: 452,
  Static: () => (
    <g fill="#fff" opacity={0.1}>
      <path d="M120 0 L260 0 L120 520 L20 520Z" />
      <path d="M420 0 L500 0 L420 520 L360 520Z" />
      <path d="M640 0 L760 0 L700 520 L620 520Z" />
    </g>
  ),
  Far: () => (
    <g fill="#2f86d4" opacity={0.8}>
      <path d="M0 440 q60 -120 140 -60 q50 -80 120 0 q40 40 60 60z" />
      <path d="M440 440 q40 -150 130 -70 q70 -60 130 10 q40 30 100 60z" />
    </g>
  ),
  Mid: () => (
    <>
      <Seaweed x={90} y={440} h={130} />
      <Coral x={260} y={440} c="#ff8fb0" s={1.2} />
      <Seaweed x={430} y={440} h={100} c="#3fc79a" />
      <Coral x={600} y={440} c="#ffb04a" />
      <Seaweed x={730} y={440} h={150} />
      {[180, 520, 690].map((x, i) => <circle key={x} cx={x} cy={160 + i * 70} r={7} fill="none" stroke="#fff" strokeWidth={2.5} opacity={0.5} />)}
    </>
  ),
  Near: () => (
    <>
      {[60, 280, 500, 720].map((x, i) => <path key={x} d={`M${x} ${472 + (i % 2) * 14} q20 -8 40 0 q20 8 40 0`} stroke="#c9a862" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />)}
      <g transform="translate(180 486)">
        {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 0 L-5 -16 L0 -20 L5 -16Z" fill="#ff8a5c" transform={`rotate(${a})`} />)}
      </g>
      <path d="M600 490 q-16 -22 10 -24 q22 2 10 24z" fill="#ffd0e0" stroke="#f29ab8" strokeWidth={3} />
      <Seaweed x={400} y={500} h={50} c="#2fb38a" />
    </>
  ),
}

/* ───────────── playground (Move Your Body) ───────────── */
const playground: SceneDef = {
  sky: ['#7fd0ff', '#eafaff'], ground: ['#8ddc73', '#5cba52'], groundY: 420, clouds: true,
  Static: () => <Sun x={120} y={86} />,
  Far: () => (
    <>
      {hills(336, 46, '#c3efab')}
      <Tree x={70} y={352} s={0.7} leaf="#7fd07a" dark="#63bb63" />
      <Tree x={650} y={356} s={0.8} leaf="#7fd07a" dark="#63bb63" />
    </>
  ),
  Mid: () => (
    <>
      {hills(378, 22, '#a3e389')}
      {/* slide */}
      <g transform="translate(150 398)">
        <rect x={-8} y={-118} width={10} height={120} rx={5} fill="#f29a3a" />
        <rect x={34} y={-118} width={10} height={120} rx={5} fill="#f29a3a" />
        {[-92, -66, -40, -14].map((y) => <rect key={y} x={-6} y={y} width={48} height={7} rx={3.5} fill="#ffc46b" />)}
        <path d="M40 -112 q70 14 96 104 l22 6" fill="none" stroke="#ff6b8b" strokeWidth={22} strokeLinecap="round" />
        <path d="M40 -116 q70 14 96 104" fill="none" stroke="#ff9db3" strokeWidth={7} strokeLinecap="round" />
        <rect x={-14} y={-128} width={64} height={14} rx={7} fill="#3b9eff" />
      </g>
      {/* swing */}
      <g transform="translate(590 398)">
        <path d="M-78 0 L-52 -138 M78 0 L52 -138 M-26 0 L-52 -138 M26 0 L52 -138" stroke="#5aa9f0" strokeWidth={10} strokeLinecap="round" />
        <rect x={-62} y={-146} width={124} height={12} rx={6} fill="#3b82f6" />
        <path d="M-18 -136 v86 M18 -136 v86" stroke="#fff" strokeWidth={3.5} opacity={0.9} />
        <rect x={-26} y={-54} width={52} height={11} rx={5.5} fill="#ffc83a" />
      </g>
      <Bush x={370} y={394} c="#58bd63" />
      <Bush x={770} y={392} s={0.9} c="#58bd63" />
    </>
  ),
  Near: () => (
    <>
      {nearMeadow('#49a84a', ['#ff7aa8', '#fff', '#ffd34d'])}
      <g transform="translate(646 478)">
        <circle r={20} fill="#fff" stroke="#2f7bff" strokeWidth={3.5} />
        <path d="M-20 0 a20 20 0 0 1 20 -20 q-7 20 -20 20z" fill="#ff6b6b" />
        <path d="M20 0 a20 20 0 0 1 -20 20 q7 -20 20 -20z" fill="#ffc83a" />
      </g>
    </>
  ),
}

export const SCENES: Record<SceneId, SceneDef> = { meadow, farm, savanna, jungle, pond, sea, playground }
