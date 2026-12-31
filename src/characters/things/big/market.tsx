import type { ThingDraw } from '..'
import { Shine, stroke } from '../../parts'

/* The pictures of the market island: SVG centred on 0,0 inside about -48…48.
   Each food keeps its own silhouette so it reads at 60 px next to the old ones: butter = a yellow block on a dish,
   jam = a red jar with a cloth lid, peach = a pink ball with a cleft, lemon = a yellow oval with two points,
   strawberry = a red cone with seeds and a green cap, tomato = a squat red ball with a green star,
   corn = a yellow cob in green husks, potato = a brown lump with eyes. */
const LEAF = '#5fc86a', LEAF_L = '#2f8f37', STALK = '#7a4520'

export const MARKET_THINGS: Record<string, ThingDraw> = {
  food_butter: () => (
    <>
      <ellipse cy={30} rx={46} ry={11} fill="#fff" {...stroke('#aab3c9')} />
      <ellipse cy={28} rx={36} ry={6} fill="#e8edf6" />
      <path d="M-36 -6 l10 -18 h62 l-10 18z" fill="#fff3a6" {...stroke('#c98a00')} />
      <path d="M26 -6 l10 -18 v32 l-10 18z" fill="#f0bf2e" {...stroke('#c98a00')} />
      <rect x={-36} y={-6} width={62} height={32} rx={3} fill="#ffdc4f" {...stroke('#c98a00')} />
      <path d="M-14 -6 l10 -18 M-14 -6 v32" fill="none" {...stroke('#e0a80f', 3)} />
      <Shine cx={-27} cy={6} rx={3.5} ry={9} r={0} />
    </>
  ),
  food_jam: () => (
    <>
      <rect x={-29} y={-20} width={58} height={65} rx={14} fill="#e23b4e" {...stroke('#9c1f33')} />
      <path d="M-22 -8 v40" fill="none" stroke="#ff8a98" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      <rect x={-15} y={4} width={34} height={26} rx={7} fill="#fff7e3" {...stroke('#9c1f33', 3)} />
      <path d="M2 26 q-12 -7 -10 -15 q1 -5 6 -4 q3 1 4 4 q1 -3 4 -4 q5 -1 6 4 q2 8 -10 15z" fill="#ff4d5e" {...stroke('#b8202f', 2.5)} />
      <path d="M-36 -18 q-2 -24 36 -24 q38 0 36 24 q-7 7 -12 0 q-6 8 -12 0 q-6 8 -12 0 q-6 8 -12 0 q-6 8 -12 0 q-5 7 -12 0z" fill="#fff" {...stroke('#d6477f')} />
      {[[-20, -30], [0, -34], [20, -30], [-10, -24], [10, -24]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.4} fill="#ff8fc0" />)}
      <path d="M-31 -19 q31 8 62 0" fill="none" {...stroke('#ffc83a', 4)} />
    </>
  ),
  food_peach: () => (
    <>
      <path d="M2 -29 q-16 -11 -31 0 q-18 15 -13 41 q6 29 42 32 q36 -3 42 -32 q5 -26 -13 -41 q-13 -10 -27 0z" fill="#ffb07c" {...stroke('#d9653a')} />
      <path d="M12 -27 q28 8 26 42 q-4 22 -26 28 q18 -30 0 -70z" fill="#ff8f86" opacity={0.75} />
      <path d="M2 -29 q-12 22 -5 50" fill="none" {...stroke('#d9653a', 3.5)} />
      <path d="M2 -29 q0 -9 5 -15" fill="none" {...stroke(STALK, 4.5)} />
      <path d="M6 -38 q14 -14 34 -5 q-12 15 -34 5z" fill={LEAF} {...stroke(LEAF_L, 3)} />
      <Shine cx={-22} cy={-6} rx={6} ry={12} r={24} />
    </>
  ),
  food_lemon: () => (
    <g transform="rotate(-18)">
      <path d="M-46 2 q3 -9 11 -10 q10 -24 35 -24 q25 0 35 24 q8 1 11 10 q-3 9 -11 10 q-10 24 -35 24 q-25 0 -35 -24 q-8 -1 -11 -10z" fill="#ffe14a" {...stroke('#c9a000')} />
      {[[-14, 14], [6, 20], [20, 6], [-22, -4], [0, 0], [14, -14], [-6, -16]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} fill="#e6bd12" />)}
      <path d="M30 -24 q4 -18 22 -18 q0 18 -22 18z" fill={LEAF} {...stroke(LEAF_L, 3)} />
      <Shine cx={-14} cy={-14} rx={11} ry={4.5} r={-14} />
    </g>
  ),
  food_strawberry: () => (
    <>
      <path d="M0 46 q-42 -22 -40 -58 q2 -16 20 -16 h40 q18 0 20 16 q2 36 -40 58z" fill="#ff4d5e" {...stroke('#b8202f')} />
      {[[-20, -10], [0, -6], [20, -10], [-12, 8], [10, 8], [-2, 24], [-24, 4], [24, 4]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={2.3} ry={3.4} fill="#ffe27a" />)}
      <path d="M0 -24 l-12 12 l-4 -13 l-18 3 l12 -13 q22 -12 44 0 l12 13 l-18 -3 l-4 13z" fill={LEAF} {...stroke(LEAF_L, 3)} />
      <path d="M0 -32 q0 -9 6 -14" fill="none" {...stroke(LEAF_L, 4.5)} />
      <Shine cx={-25} cy={-8} rx={4} ry={10} r={14} />
    </>
  ),
  food_tomato: () => (
    <>
      <ellipse cy={8} rx={44} ry={37} fill="#f0483e" {...stroke('#a82a22')} />
      <path d="M-26 14 q4 18 20 24" fill="none" stroke="#ff8a7a" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
      <path d="M0 -24 l-9 15 l-5 -12 l-19 5 l14 -12 l-13 -9 l21 2 l11 -3 l11 3 l21 -2 l-13 9 l14 12 l-19 -5 l-5 12z" fill={LEAF} {...stroke(LEAF_L, 3)} />
      <path d="M0 -28 q-1 -10 6 -16" fill="none" {...stroke(LEAF_L, 5)} />
      <Shine cx={22} cy={-4} rx={6} ry={12} r={-28} />
    </>
  ),
  food_corn: () => (
    <g transform="rotate(18)">
      <path d="M0 -48 q21 5 21 42 q0 32 -21 46 q-21 -14 -21 -46 q0 -37 21 -42z" fill="#ffd53f" {...stroke('#c98a00')} />
      <path d="M-7 -40 v70 M7 -40 v70 M-18 -24 h36 M-20 -10 h40 M-20 4 h40 M-18 18 h36" fill="none" stroke="#e8ac10" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M0 46 q-38 -8 -32 -58 q26 14 32 58z" fill={LEAF} {...stroke(LEAF_L, 3.5)} />
      <path d="M0 46 q38 -8 32 -58 q-26 14 -32 58z" fill="#7bd884" {...stroke(LEAF_L, 3.5)} />
      <path d="M0 46 q-6 -22 0 -40 q6 18 0 40z" fill={LEAF} {...stroke(LEAF_L, 3)} />
      <Shine cx={-9} cy={-28} rx={3} ry={9} r={0} />
    </g>
  ),
  food_potato: () => (
    <g transform="rotate(-10)">
      <path d="M-44 4 q-4 -26 22 -31 q18 -4 32 2 q32 2 34 28 q2 28 -30 32 q-20 4 -34 -2 q-22 -4 -24 -29z" fill="#d7a468" {...stroke('#8a5a2c')} />
      <path d="M-24 -8 q5 4 10 0 M8 -14 q5 4 10 0 M20 12 q5 4 10 0 M-10 16 q5 4 10 0" fill="none" {...stroke('#a5713a', 3.5)} />
      <circle cx={-28} cy={12} r={2.4} fill="#a5713a" /><circle cx={30} cy={-4} r={2.4} fill="#a5713a" />
      <Shine cx={-16} cy={-20} rx={10} ry={3.5} r={-12} />
    </g>
  ),

  /* ── things of the games ── */
  mk_cart: () => (
    <>
      <path d="M-46 -34 h10 l8 14" fill="none" {...stroke('#3d4a6b', 6)} />
      <rect x={-50} y={-39} width={14} height={9} rx={4.5} fill="#ff6f5e" {...stroke('#b8402f', 3)} />
      <path d="M-30 -20 h76 l-10 38 h-56z" fill="#dfe8f6" {...stroke('#5f6f94')} />
      <path d="M-14 -20 l4 38 M4 -20 v38 M22 -20 l-4 38 M-27 -8 h70 M-24 5 h64" fill="none" stroke="#9fb0cf" strokeWidth={3} strokeLinecap="round" />
      <path d="M-30 -20 h76 l-10 38 h-56z" fill="none" {...stroke('#5f6f94')} />
      <path d="M-20 18 l-4 14 h56" fill="none" {...stroke('#5f6f94', 5)} />
      <circle cx={-20} cy={38} r={8} fill="#3d4a6b" /><circle cx={-20} cy={38} r={3} fill="#dfe8f6" />
      <circle cx={28} cy={38} r={8} fill="#3d4a6b" /><circle cx={28} cy={38} r={3} fill="#dfe8f6" />
    </>
  ),
  mk_bag: () => (
    <>
      <path d="M-14 -24 q0 -20 14 -20 q14 0 14 20" fill="none" {...stroke('#8a5a2c', 5)} />
      <path d="M-34 -26 h68 l6 68 q0 4 -4 4 h-72 q-4 0 -4 -4z" fill="#e6bb85" {...stroke('#8a5a2c')} />
      <path d="M-34 -26 h68 l1 12 h-70z" fill="#d3a36a" />
      <path d="M20 -26 l6 72" fill="none" stroke="#c9995f" strokeWidth={3} />
      <path d="M-6 30 q-17 -10 -15 -21 q1 -7 8 -6 q5 1 7 6 q2 -5 7 -6 q7 -1 8 6 q2 11 -15 21z" fill="#ff6f5e" {...stroke('#b8402f', 3)} />
    </>
  ),
  mk_can: () => (
    <>
      <path d="M22 -2 L44 -24" fill="none" {...stroke('#1c8f8a', 9)} />
      <path d="M36 -34 l16 16" fill="none" {...stroke('#1c8f8a', 8)} />
      <path d="M-28 -12 q-22 4 -18 26 q3 14 18 12" fill="none" {...stroke('#1c8f8a', 6)} />
      <path d="M-30 -20 h54 l-5 56 q-1 6 -7 6 h-30 q-6 0 -7 -6z" fill="#34c6bd" {...stroke('#1c8f8a')} />
      <ellipse cx={-3} cy={-20} rx={27} ry={6} fill="#8fe6df" {...stroke('#1c8f8a', 3.5)} />
      <circle cx={-3} cy={12} r={11} fill="#ffe27a" {...stroke('#e0960c', 3)} />
      <Shine cx={-20} cy={4} rx={3} ry={10} r={4} />
    </>
  ),
  mk_seedbag: () => (
    <>
      <path d="M-26 -30 q26 10 52 0 l-6 -12 q-20 8 -40 0z" fill="#e9cfa0" {...stroke('#8a5a2c')} />
      <path d="M-26 -30 q26 10 52 0 q14 30 8 62 q-2 12 -14 12 h-40 q-12 0 -14 -12 q-6 -32 8 -62z" fill="#f3deb4" {...stroke('#8a5a2c')} />
      <path d="M0 26 q-4 -14 0 -26 M0 6 q-12 -2 -14 -14 q12 0 14 14z M0 12 q12 -2 14 -14 q-12 0 -14 14z" fill={LEAF} {...stroke(LEAF_L, 3)} />
    </>
  ),
  mk_seed: () => (
    <>
      <path d="M0 -30 q26 26 20 44 q-5 16 -20 16 q-15 0 -20 -16 q-6 -18 20 -44z" fill="#b9814a" {...stroke('#6b4418')} />
      <Shine cx={-8} cy={8} rx={3.5} ry={9} r={10} />
    </>
  ),
  mk_basket: () => (
    <>
      <path d="M-34 -4 q0 -40 34 -40 q34 0 34 40" fill="none" {...stroke('#8a5a2c', 6)} />
      <path d="M-44 -6 h88 l-9 44 q-1 6 -7 6 h-56 q-6 0 -7 -6z" fill="#e0a560" {...stroke('#8a5a2c')} />
      <path d="M-41 8 h82 M-38 22 h76 M-24 -6 l5 50 M0 -6 v50 M24 -6 l-5 50" fill="none" stroke="#b97a3e" strokeWidth={3.2} strokeLinecap="round" />
      <rect x={-48} y={-12} width={96} height={11} rx={5.5} fill="#f0bd7d" {...stroke('#8a5a2c', 3.5)} />
    </>
  ),
  mk_weight: () => (
    <>
      <path d="M-12 -24 q0 -18 12 -18 q12 0 12 18" fill="none" {...stroke('#3d4a6b', 6)} />
      <path d="M-26 -24 h52 l14 62 q1 6 -5 6 h-70 q-6 0 -5 -6z" fill="#7d8aa3" {...stroke('#3d4a6b')} />
      <path d="M-22 -14 l-9 44" fill="none" stroke="#b6c0d4" strokeWidth={5} strokeLinecap="round" />
    </>
  ),
}
