import type { ThingDraw } from '..'
import { Shine, stroke } from '../../parts'

/* The pictures of the senses island: SVG centred on 0,0 inside about -48…48.
   Each sense keeps its own silhouette and main colour so they read at 60 px:
   see = blue eye with sun rays · hear = ear with blue waves · smell = nose over a pink flower · taste = tongue on an ice cream
   touch = hand on a fluffy lilac ball · tongue = open red mouth · loud = orange horn with zigzags · quiet = "shh" face. */
const S = '#ffd3ad', SL = '#c17a4a', LIP = '#e0455a', LIPL = '#a8263a', TNG = '#ff8fa8', TNGL = '#d6476a'

const eye = (x: number, y: number, k = 1) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-40 0 q40 -40 80 0 q-40 40 -80 0z" fill="#fff" {...stroke('#3a2a44')} />
    <circle r={17} fill="#4aa8ff" {...stroke('#1c5fc0', 3)} />
    <circle r={8.5} fill="#2a2236" />
    <circle cx={-5} cy={-6} r={4.5} fill="#fff" />
  </g>
)
const ear = (x: number, y: number, k = 1, flip = false) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
    <path d="M12 -34 c-30 -8 -42 18 -34 38 c5 12 4 22 14 28 c12 6 22 -4 20 -16 c-1 -8 8 -10 10 -22 c2 -14 -2 -24 -10 -28z" fill={S} {...stroke(SL)} />
    <path d="M8 -20 c-16 -4 -22 10 -18 20 c3 6 8 6 8 14 M-2 -4 c6 -4 10 2 6 8" fill="none" {...stroke(SL, 3.2)} />
  </g>
)
const nose = (x: number, y: number, k = 1) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-8 -34 q8 -6 16 0 q2 24 16 36 q10 12 -4 20 q-10 4 -16 -2 q-6 4 -12 0 q-6 6 -16 2 q-14 -8 -4 -20 q14 -12 16 -36z" fill={S} {...stroke(SL)} />
    <ellipse cx={-12} cy={13} rx={5} ry={3.6} fill="#8a4a2a" /><ellipse cx={12} cy={13} rx={5} ry={3.6} fill="#8a4a2a" />
    <ellipse cx={-6} cy={-12} rx={3} ry={9} fill="#fff" opacity={0.4} />
  </g>
)
const hand = (x: number, y: number, k = 1, r = 0, flip = false) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -k : k} ${k})`}>
    <path d="M-22 30 v-34 q0 -7 6 -7 q5 0 6 6 v-24 q0 -7 6 -7 q6 0 6 7 v-6 q0 -7 6 -7 q6 0 6 7 v8 q0 -6 6 -6 q6 0 6 7 v22 l7 -10 q5 -6 10 -2 q4 4 0 10 l-16 30 q-6 12 -20 12 h-14 q-15 0 -15 -6z" fill={S} {...stroke(SL)} />
    <path d="M-10 -5 v12 M2 -12 v18 M14 -10 v16" fill="none" {...stroke(SL, 2.6)} />
  </g>
)
const flower = (x: number, y: number, k = 1, stem = true) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {stem && <><path d="M0 8 q-4 22 2 40" fill="none" {...stroke('#2f8f37', 5)} /><path d="M1 30 q16 -12 24 0 q-12 10 -24 0z" fill="#5fc86a" {...stroke('#2f8f37', 3)} /></>}
    {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy={-17} rx={11} ry={14} fill="#ff8fc0" {...stroke('#d6477f', 3)} transform={`rotate(${a})`} />)}
    <circle r={10} fill="#ffd34d" {...stroke('#d99a00', 3)} />
  </g>
)
const waves = (x: number, y: number, c: string, k = 1) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} fill="none">
    <path d="M0 -9 q8 9 0 18" {...stroke(c, 5)} /><path d="M11 -18 q16 18 0 36" {...stroke(c, 5)} /><path d="M23 -27 q23 27 0 54" {...stroke(c, 5)} />
  </g>
)
const lips = () => (
  <>
    <path d="M-40 -8 q10 -22 26 -16 q14 6 14 6 q0 0 14 -6 q16 -6 26 16 q-8 34 -40 34 q-32 0 -40 -34z" fill={LIP} {...stroke(LIPL)} />
    <path d="M-30 -6 q30 -10 60 0 q-6 22 -30 22 q-24 0 -30 -22z" fill="#6e1d2e" />
    <path d="M-24 -7 q24 -7 48 0 v5 q-24 -5 -48 0z" fill="#fff" />
  </>
)

export const SENSES_THINGS: Record<string, ThingDraw> = {
  sense_see: () => (
    <>
      <path d="M0 -44 v-8 M-26 -38 l-6 -8 M26 -38 l6 -8 M-44 -22 l-8 -5 M44 -22 l8 -5" fill="none" {...stroke('#ffb800', 6)} />
      <path d="M-34 -18 l-7 -9 M-14 -27 l-3 -11 M14 -27 l3 -11 M34 -18 l7 -9" fill="none" {...stroke('#3a2a44', 4)} />
      {eye(0, 8, 1.12)}
    </>
  ),
  sense_hear: () => (
    <>
      {ear(-16, 0, 1.25)}
      {waves(14, -4, '#3d9bff', 1)}
    </>
  ),
  sense_smell: () => (
    <>
      {nose(-14, -12, 0.95)}
      <path d="M6 14 q-8 -6 0 -12 M16 20 q-8 -8 2 -16" fill="none" {...stroke('#7bc8ff', 4)} />
      {flower(26, 22, 0.85, false)}
      <path d="M26 30 q-2 10 2 18" fill="none" {...stroke('#2f8f37', 5)} />
    </>
  ),
  sense_taste: () => (
    <>
      <g transform="translate(22 -6) rotate(18) scale(0.82)">
        <path d="M-23 -2 L-3 43 q3 5 6 0 L23 -2z" fill="#f2b565" {...stroke('#b5742a')} />
        <path d="M-29 -8 a29 29 0 1 1 58 0 q-2 11 -10 4 q-5 11 -14 2 q-6 11 -15 0 q-7 9 -19 -6z" fill="#fff3d6" {...stroke('#d6a24a')} />
        <path d="M-8 -26 l5 4 M10 -22 l4 -5 M2 -12 l6 2" fill="none" strokeWidth={3.5} strokeLinecap="round" stroke="#ff8fc0" />
      </g>
      <g transform="translate(-20 18) scale(0.62)">{lips()}</g>
      <path d="M-30 20 q4 -34 26 -38 q12 0 10 12 q-4 22 -16 30z" fill={TNG} {...stroke(TNGL)} />
      <path d="M-18 14 q4 -16 12 -22" fill="none" {...stroke(TNGL, 3)} />
    </>
  ),
  sense_touch: () => (
    <>
      <g fill="#c9b3ff" {...stroke('#7a5bd6')}>
        <circle cx={-22} cy={24} r={17} /><circle cx={22} cy={24} r={17} /><circle cx={0} cy={30} r={17} /><circle cx={-12} cy={10} r={16} /><circle cx={13} cy={10} r={16} />
      </g>
      <g fill="#c9b3ff"><circle cx={-22} cy={24} r={14} /><circle cx={22} cy={24} r={14} /><circle cx={0} cy={28} r={16} /><circle cx={-12} cy={12} r={14} /><circle cx={13} cy={12} r={14} /></g>
      <path d="M-30 30 q6 5 12 0 M14 34 q6 5 12 0" fill="none" {...stroke('#7a5bd6', 3)} />
      {hand(2, -16, 0.8, 180)}
    </>
  ),
  sense_tongue: () => (
    <>
      <g transform="translate(0 -14)">{lips()}</g>
      <path d="M-19 -12 q19 -6 38 0 v30 q0 22 -19 22 q-19 0 -19 -22z" fill={TNG} {...stroke(TNGL)} />
      <path d="M0 -6 v30" fill="none" {...stroke(TNGL, 3.2)} />
      <ellipse cx={-9} cy={8} rx={3.5} ry={9} fill="#fff" opacity={0.4} />
    </>
  ),
  sense_loud: () => (
    <>
      <path d="M-44 -8 h14 l30 -24 q8 -4 8 6 v56 q0 10 -8 6 l-30 -24 h-14 q-6 0 -6 -6 v-8 q0 -6 6 -6z" fill="#ff8a2a" {...stroke('#b8500a')} />
      <path d="M-30 -8 v20" fill="none" {...stroke('#b8500a', 3.5)} />
      <path d="M-36 14 v12 q0 6 6 6 q6 0 6 -6 v-10" fill="#ffd34d" {...stroke('#b8500a', 3.5)} />
      <path d="M18 -30 l10 -12 l2 12 l12 -6 M20 2 h12 l-6 8 h18 M18 34 l10 12 l2 -12 l12 6" fill="none" {...stroke('#e8263a', 6)} />
      <Shine cx={-8} cy={-12} rx={4} ry={10} r={50} />
    </>
  ),
  sense_quiet: () => (
    <>
      <circle r={42} fill={S} {...stroke(SL)} />
      <path d="M-30 -8 q9 9 18 0 M12 -8 q9 9 18 0" fill="none" {...stroke('#3a2a44', 4.5)} />
      <ellipse cx={-27} cy={10} rx={8} ry={5} fill="#ff8fa3" opacity={0.6} /><ellipse cx={27} cy={10} rx={8} ry={5} fill="#ff8fa3" opacity={0.6} />
      <ellipse cy={20} rx={7} ry={6} fill="#c2495f" {...stroke(LIPL, 3)} />
      <path d="M-7 52 v-40 q0 -8 7 -8 q7 0 7 8 v40z" fill="#ffe2c4" {...stroke(SL)} />
      <path d="M-3 9 q3 -2 6 0" fill="none" {...stroke(SL, 2.4)} />
      <path d="M36 -40 q5 -3 5 -8 M45 -32 q7 -1 9 -6" fill="none" {...stroke('#9aa8d6', 4)} />
    </>
  ),

  /* body parts on their own (the spyglass scene) */
  sn_eyes: () => <>{eye(-24, 0, 0.58)}{eye(24, 0, 0.58)}<path d="M-40 -22 q16 -10 30 -2 M10 -24 q16 -8 30 2" fill="none" {...stroke('#3a2a44', 5)} /></>,
  sn_ears: () => <>{ear(-24, 0, 0.82)}{ear(24, 0, 0.82, true)}</>,
  sn_nose: () => nose(0, 4, 1.25),
  sn_hands: () => <>{hand(-24, 4, 0.62, -8, true)}{hand(24, 4, 0.62, 8)}</>,

  /* things that come out of the mystery box */
  sn_flower: () => flower(0, -12, 1.25),
  sn_bell: () => (
    <>
      <circle cy={-36} r={7} fill="none" {...stroke('#b8860b', 5)} />
      <path d="M-34 24 q10 -10 10 -34 a24 24 0 0 1 48 0 q0 24 10 34 q4 8 -6 8 h-56 q-10 0 -6 -8z" fill="#ffd34d" {...stroke('#b8860b')} />
      <path d="M-30 22 h60" fill="none" {...stroke('#b8860b', 3.5)} />
      <circle cy={38} r={8} fill="#e0960c" {...stroke('#8a5a00')} />
      <Shine cx={-12} cy={-6} rx={5} ry={14} r={14} />
    </>
  ),
  sn_drum: () => (
    <>
      <path d="M-30 -40 l22 26 M30 -40 l-22 26" fill="none" {...stroke('#8a5a2a', 6)} /><circle cx={-31} cy={-41} r={6} fill="#ffe2a8" {...stroke('#8a5a2a', 3)} /><circle cx={31} cy={-41} r={6} fill="#ffe2a8" {...stroke('#8a5a2a', 3)} />
      <path d="M-38 -6 v36 q38 18 76 0 v-36z" fill="#ff5c6c" {...stroke('#b8202f')} />
      <path d="M-38 6 l19 30 l19 -24 l19 24 l19 -30" fill="none" {...stroke('#ffe9a8', 3.5)} />
      <ellipse cy={-6} rx={38} ry={13} fill="#fff6e0" {...stroke('#b8860b')} />
      <path d="M-38 30 q38 18 76 0" fill="none" {...stroke('#ffd34d', 6)} />
    </>
  ),
  sn_rainbow: () => (
    <>
      {(['#ff5c6c', '#ffa23a', '#ffd84d', '#5fc86a', '#4aa8ff', '#9b6bff'] as const).map((c, i) => <path key={c} d={`M${-40 + i * 6} 22 a${40 - i * 6} ${40 - i * 6} 0 0 1 ${80 - i * 12} 0`} fill="none" stroke={c} strokeWidth={6.5} />)}
      <path d="M-43.5 22 a43.5 43.5 0 0 1 87 0" fill="none" {...stroke('#b8303f', 2.5)} />
      <g fill="#fff" {...stroke('#b9c6dc', 3)}><path d="M-48 30 a10 10 0 0 1 6 -18 a12 12 0 0 1 22 2 a9 9 0 0 1 2 16z" /><path d="M48 30 a10 10 0 0 0 -6 -18 a12 12 0 0 0 -22 2 a9 9 0 0 0 -2 16z" /></g>
    </>
  ),
  sn_star: () => (
    <>
      <path d="M0 -44 l12 27 l30 3 l-22 20 l7 29 l-27 -15 l-27 15 l7 -29 l-22 -20 l30 -3z" fill="#ffd34d" {...stroke('#d99a00')} />
      <circle cx={-9} cy={-2} r={3.4} fill="#3a2a44" /><circle cx={9} cy={-2} r={3.4} fill="#3a2a44" /><path d="M-7 8 q7 7 14 0" fill="none" {...stroke('#3a2a44', 3)} />
      <Shine cx={-12} cy={-18} rx={4} ry={9} r={30} />
    </>
  ),
  sn_teddy: () => (
    <>
      <circle cx={-27} cy={-30} r={13} fill="#c98a52" {...stroke('#7a4a1e')} /><circle cx={27} cy={-30} r={13} fill="#c98a52" {...stroke('#7a4a1e')} />
      <circle cx={-27} cy={-30} r={6} fill="#f2c89a" /><circle cx={27} cy={-30} r={6} fill="#f2c89a" />
      <ellipse cy={26} rx={28} ry={22} fill="#c98a52" {...stroke('#7a4a1e')} /><ellipse cy={28} rx={15} ry={13} fill="#f2c89a" />
      <circle cx={-30} cy={18} r={10} fill="#c98a52" {...stroke('#7a4a1e')} /><circle cx={30} cy={18} r={10} fill="#c98a52" {...stroke('#7a4a1e')} />
      <circle cy={-10} r={32} fill="#c98a52" {...stroke('#7a4a1e')} />
      <ellipse cy={0} rx={15} ry={12} fill="#f2c89a" />
      <circle cx={-12} cy={-16} r={4} fill="#2a2236" /><circle cx={12} cy={-16} r={4} fill="#2a2236" />
      <ellipse cy={-5} rx={5.5} ry={4} fill="#2a2236" /><path d="M0 -1 v5 M-6 5 q6 5 12 0" fill="none" {...stroke('#7a4a1e', 2.6)} />
    </>
  ),
  sn_feather: () => (
    <g transform="rotate(35)">
      <path d="M0 -46 q26 14 22 46 q-2 16 -22 26 q-20 -10 -22 -26 q-4 -32 22 -46z" fill="#7fd4ff" {...stroke('#3d8fd6')} />
      <path d="M0 -30 v56 M0 -10 l14 -10 M0 4 l17 -9 M0 18 l14 -7 M0 -10 l-14 -10 M0 4 l-17 -9 M0 18 l-14 -7" fill="none" {...stroke('#3d8fd6', 2.6)} />
      <path d="M0 26 v22" fill="none" {...stroke('#3d8fd6', 5)} />
    </g>
  ),
  sn_lemon: () => (
    <>
      <path d="M-42 4 q4 -34 40 -36 q30 0 40 24 q8 2 8 10 q0 8 -8 10 q-10 26 -40 26 q-36 -2 -40 -34z" fill="#ffe24a" {...stroke('#c9a100')} />
      <path d="M-4 -32 q4 -12 20 -12 q0 12 -20 12z" fill="#5fc86a" {...stroke('#2f8f37', 3)} />
      {[[-18, 14], [0, 22], [16, 8], [-24, -2], [4, 2]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} fill="#d9b400" />)}
      <Shine cx={-18} cy={-10} rx={6} ry={13} r={40} />
    </>
  ),
  sn_sock: () => (
    <>
      <path d="M-14 -44 h28 v40 l22 20 q10 10 0 20 q-10 10 -24 0 l-26 -24z" fill="#8fd08a" {...stroke('#3f8f3a')} />
      <path d="M-14 -32 h28 M-14 -20 h28" fill="none" {...stroke('#fff', 5)} />
      <path d="M-30 -8 q-8 -6 0 -12 q8 -6 0 -12 M-42 6 q-8 -6 0 -12" fill="none" {...stroke('#9aa64a', 4)} />
    </>
  ),
}
