import type { ThingDraw } from '.'
import { Shine, stroke } from '../parts'

/* Clay drawings of the "food" things. Each is drawn centred on 0,0 inside a box of about -48…48 (see things/index.tsx).
   Every food keeps its own silhouette and its own main colour so they can be told apart at 60 px
   (apple = red heart shape with a stalk, orange = plain ball with a leaf, milk = blue carton, juice = glass with a straw). */
const LEAF = '#5fc86a', LEAF_L = '#2f8f37', STALK = '#7a4520'
const grain = (pts: [number, number, number][]) => pts.map(([x, y, r], i) => <rect key={i} x={x - 3.5} y={y - 1.6} width={7} height={3.2} rx={1.6} fill="#cfd6e6" transform={`rotate(${r} ${x} ${y})`} />)

export const FOOD_THINGS: Record<string, ThingDraw> = {
  food_apple: () => (
    <>
      <path d="M0 -22 q-40 -19 -43 18 q0 42 30 45 q13 -5 13 -5 q0 0 13 5 q30 -3 30 -45 q-3 -37 -43 -18z" fill="#ff6b5e" {...stroke('#c23b32')} />
      <path d="M0 -22 q0 -15 9 -22" fill="none" {...stroke(STALK, 4.5)} />
      <path d="M8 -38 q17 -11 26 5 q-18 8 -26 -5z" fill={LEAF} {...stroke(LEAF_L, 3)} />
      <Shine cx={-21} cy={-2} rx={6} ry={13} r={18} />
    </>
  ),
  food_banana: () => (
    <>
      <path d="M-43 -22 C-41 18 -15 37 10 35 C27 34 39 23 45 9 C46 3 40 0 37 3 C28 12 12 13 0 7 C-14 0 -23 -14 -27 -28 C-28 -34 -43 -31 -43 -22z" fill="#ffd53f" {...stroke('#c98a00')} />
      <path d="M-35 -17 C-30 9 -9 25 11 25 C23 25 31 19 37 11" fill="none" {...stroke('#e8ac10', 3)} />
      <path d="M-44 -23 l1 -11 q7 -4 14 0 l2 8 q-8 -4 -17 3z" fill="#9a6a2c" {...stroke('#6b4418', 3)} />
      <circle cx={42} cy={6} r={3.6} fill="#6b4418" />
      <Shine cx={-12} cy={22} rx={12} ry={3.5} r={28} />
    </>
  ),
  food_orange: () => (
    <>
      <circle cy={5} r={39} fill="#ff9a2e" {...stroke('#c96208')} />
      {[[-14, 22], [8, 28], [22, 10], [-26, 6], [2, 8], [18, -12], [-6, -10]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.9} fill="#e07a10" />)}
      <path d="M0 -29 l-5 -4 M0 -29 l5 -4 M0 -29 v6" fill="none" {...stroke('#a65405', 3)} />
      <path d="M1 -33 q10 -17 32 -9 q-9 17 -32 9z" fill={LEAF} {...stroke(LEAF_L, 3)} />
      <Shine cx={-19} cy={-9} rx={7} ry={13} r={28} />
    </>
  ),
  food_grapes: () => (
    <>
      <path d="M0 -24 q-1 -12 5 -22" fill="none" {...stroke(STALK, 4.5)} />
      <path d="M4 -36 q14 -14 32 -4 q-10 16 -32 4z" fill={LEAF} {...stroke(LEAF_L, 3)} />
      {[[-30, -14], [-10, -16], [10, -16], [30, -14], [-20, 2], [0, 1], [20, 2], [-10, 18], [10, 18], [0, 34]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={12} fill="#9b6bff" {...stroke('#5a36bd', 3)} />
          <ellipse cx={x - 4} cy={y - 4} rx={2.6} ry={4} fill="#fff" opacity={0.45} transform={`rotate(30 ${x - 4} ${y - 4})`} />
        </g>
      ))}
    </>
  ),
  food_carrot: () => (
    <g transform="rotate(42) translate(0 -2)">
      <path d="M0 -22 q-22 -8 -19 -27 q17 3 19 27z M0 -22 q20 -9 19 -27 q-16 3 -19 27z" fill={LEAF} {...stroke(LEAF_L, 3)} />
      <path d="M0 -22 q-8 -18 0 -32 q9 14 0 32z" fill="#7bd884" {...stroke(LEAF_L, 3)} />
      <path d="M-17 -19 q17 -12 34 0 q3 30 -13 65 q-4 6 -8 0 q-16 -35 -13 -65z" fill="#ff8a2a" {...stroke('#c25a08')} />
      <path d="M-12 -4 h10 M3 10 h10 M-9 24 h8 M0 36 h6" fill="none" {...stroke('#d96a10', 3)} />
      <Shine cx={-8} cy={-8} rx={3.5} ry={9} r={6} />
    </g>
  ),
  food_bread: () => (
    <>
      <path d="M-45 12 q-5 -44 45 -44 q50 0 45 44 q0 16 -14 16 h-62 q-14 0 -14 -16z" fill="#e9a85c" {...stroke('#a8642a')} />
      <path d="M-41 16 q41 9 82 0 q0 9 -10 9 h-62 q-10 0 -10 -9z" fill="#f6c98a" />
      <path d="M-24 -17 q8 10 4 22 M-2 -21 q8 10 4 24 M20 -17 q8 10 4 22" fill="none" {...stroke('#ffe6b8', 6)} />
      <Shine cx={-26} cy={-18} rx={9} ry={4} r={-28} />
    </>
  ),
  food_egg: () => (
    <>
      <path d="M0 -42 C22 -42 35 -8 35 11 C35 31 20 43 0 43 C-20 43 -35 31 -35 11 C-35 -8 -22 -42 0 -42z" fill="#fff4de" {...stroke('#c49355')} transform="translate(-11 -6) rotate(-14) scale(0.86)" />
      <Shine cx={-22} cy={-22} rx={5} ry={11} r={10} />
      <ellipse cx={19} cy={21} rx={24} ry={21} fill="#fff" {...stroke('#c49355')} />
      <circle cx={19} cy={21} r={11.5} fill="#ffc83a" {...stroke('#e0960c', 3)} />
      <ellipse cx={15} cy={17} rx={3} ry={4.5} fill="#fff" opacity={0.55} transform="rotate(30 15 17)" />
    </>
  ),
  food_milk: () => (
    <>
      <path d="M-26 -16 l11 -19 h30 l11 19z" fill="#dcebff" {...stroke('#2f6fc9')} />
      <rect x={-16} y={-45} width={32} height={11} rx={3} fill="#3b9eff" {...stroke('#2f6fc9')} />
      <rect x={-26} y={-16} width={52} height={61} rx={6} fill="#fff" {...stroke('#2f6fc9')} />
      <path d="M-26 6 h52 v22 h-52z" fill="#3b9eff" {...stroke('#2f6fc9', 3)} />
      <path d="M0 5 q-10 13 -10 17 a10 9 0 0 0 20 0 q0 -4 -10 -17z" fill="#fff" {...stroke('#2f6fc9', 2.5)} />
      <Shine cx={-16} cy={-5} rx={4} ry={7} r={0} />
    </>
  ),
  food_juice: () => (
    <>
      <path d="M-27 -22 h54 l-7 61 q-1 7 -8 7 h-24 q-7 0 -8 -7z" fill="#e6f5ff" {...stroke('#5d9fd0')} />
      <path d="M-24 -6 h48 l-5 43 q-1 5 -6 5 h-26 q-5 0 -6 -5z" fill="#ffa42b" />
      <path d="M-24 -6 h48" fill="none" {...stroke('#ffc76b', 4)} />
      <path d="M6 18 L17 -41 L33 -47" fill="none" {...stroke('#d93a4a', 8)} />
      <path d="M6 18 L17 -41 L33 -47" fill="none" stroke="#ff7b86" strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M-27 -22 h54 l-7 61 q-1 7 -8 7 h-24 q-7 0 -8 -7z" fill="none" {...stroke('#5d9fd0')} />
      <g transform="translate(-25 -24)">
        <circle r={14} fill="#ffb648" {...stroke('#c96208', 3)} />
        <circle r={9} fill="#ffd994" />
        <path d="M0 -9 v18 M-9 0 h18 M-6 -6 l12 12 M6 -6 l-12 12" fill="none" stroke="#ffb648" strokeWidth={2} />
      </g>
      <Shine cx={-13} cy={14} rx={3} ry={13} r={6} />
    </>
  ),
  food_rice: () => (
    <>
      <path d="M12 -8 L43 -46 M22 -4 L48 -38" fill="none" {...stroke('#9a6a2c', 5)} />
      <path d="M-39 6 q-2 -19 12 -24 q7 -15 27 -13 q20 -2 27 13 q14 5 12 24z" fill="#fff" {...stroke('#aab3c9')} />
      {grain([[-20, -8, 20], [-4, -20, -30], [12, -10, 40], [-8, -4, -10], [24, -4, -25], [4, -6, 70], [-26, 0, -40], [16, -22, 10]])}
      <path d="M-44 6 h88 q0 33 -31 38 h-26 q-31 -5 -31 -38z" fill="#3b9eff" {...stroke('#1f5fbd')} />
      <path d="M-40 17 q40 9 80 0" fill="none" {...stroke('#bfe0ff', 4)} />
      <rect x={-16} y={41} width={32} height={7} rx={3.5} fill="#2f7fe0" {...stroke('#1f5fbd', 3)} />
      <Shine cx={-26} cy={26} rx={4} ry={8} r={30} />
    </>
  ),
  food_watermelon: () => (
    <g transform="rotate(-12) translate(0 -16)">
      <path d="M-46 0 h92 a46 46 0 0 1 -92 0z" fill="#3fae4f" {...stroke('#1f7a35')} />
      <path d="M-38 0 h76 a38 38 0 0 1 -76 0z" fill="#e9fbd2" />
      <path d="M-33 0 h66 a33 33 0 0 1 -66 0z" fill="#ff5468" />
      <path d="M-46 0 h92" fill="none" {...stroke('#d9364c')} />
      {[[-18, 9, 20], [0, 12, 0], [18, 9, -20], [-9, 22, 12], [9, 22, -12]].map(([x, y, r], i) => <path key={i} d="M0 -4 q4 5 0 8 q-4 -3 0 -8z" fill="#3a1f24" transform={`translate(${x} ${y}) rotate(${r})`} />)}
      <Shine cx={-14} cy={5} rx={9} ry={2.6} r={0} />
    </g>
  ),
  food_cake: () => (
    <>
      <ellipse cy={36} rx={46} ry={9} fill="#fff" {...stroke('#b9c6dc')} />
      <path d="M-35 34 v-36 q0 -8 8 -8 h54 q8 0 8 8 v36 q-35 10 -70 0z" fill="#ffcf8f" {...stroke('#c97a45')} />
      <path d="M-35 18 q35 9 70 0" fill="none" {...stroke('#fff', 5)} />
      <path d="M-35 -3 q0 -17 13 -17 h44 q13 0 13 17 q-5 13 -12 2 q-6 15 -15 2 q-7 14 -16 0 q-8 13 -15 0 q-7 9 -12 -4z" fill="#ff8fc0" {...stroke('#d6477f')} />
      <path d="M0 -29 q1 -10 9 -15" fill="none" {...stroke(STALK, 3)} />
      <circle cy={-27} r={10} fill="#ff4d5e" {...stroke('#b8202f')} />
      <ellipse cx={-3.500} cy={-30} rx={2.4} ry={3.6} fill="#fff" opacity={0.5} />
      <Shine cx={-18} cy={-12} rx={9} ry={3} r={-8} />
    </>
  ),
  food_icecream: () => (
    <>
      <path d="M-23 -2 L-3 43 q3 5 6 0 L23 -2z" fill="#f2b565" {...stroke('#b5742a')} />
      <path d="M-13 4 l18 22 M0 0 l13 16 M13 4 l-18 22 M0 0 l-13 16" fill="none" stroke="#c98a3c" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M-29 -8 a29 29 0 1 1 58 0 q-2 11 -10 4 q-5 11 -14 2 q-6 11 -15 0 q-7 9 -19 -6z" fill="#ff9cc6" {...stroke('#d6477f')} />
      <path d="M-8 -26 l5 4 M10 -22 l4 -5 M2 -12 l6 2 M-16 -12 l3 -6 M17 -8 l5 3" fill="none" strokeWidth={3.5} strokeLinecap="round" stroke="#fff" />
      <path d="M0 -37 q1 -6 6 -9" fill="none" {...stroke(STALK, 3)} />
      <circle cy={-36} r={7} fill="#ff4d5e" {...stroke('#b8202f', 3)} />
      <Shine cx={-17} cy={-20} rx={4} ry={9} r={30} />
    </>
  ),
  food_pizza: () => (
    <>
      <path d="M-38 -26 q38 -14 76 0 L5 43 q-5 7 -10 0z" fill="#ffd23f" {...stroke('#c98a00')} />
      <path d="M-45 -24 q-5 -11 5 -15 q40 -15 80 0 q10 4 5 15 q-45 -17 -90 0z" fill="#e9a85c" {...stroke('#a8642a')} />
      <circle cx={-12} cy={-9} r={8.5} fill="#f0483e" {...stroke('#b8202f', 3)} />
      <circle cx={14} cy={-3} r={7.5} fill="#f0483e" {...stroke('#b8202f', 3)} />
      <circle cx={0} cy={17} r={6.5} fill="#f0483e" {...stroke('#b8202f', 3)} />
      <path d="M-22 6 l5 3 M4 -17 l6 -1 M12 14 l4 4 M-4 2 l4 -3" fill="none" {...stroke('#3fae4f', 3.5)} />
      <Shine cx={-22} cy={-31} rx={10} ry={2.6} r={-12} />
    </>
  ),
}
