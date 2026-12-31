import type { ThingDraw } from '..'
import { Shine, stroke } from '../../parts'

/* The pictures of the bakery island: SVG centred on 0,0 inside about -48…48.
   Each sweet keeps its own outline and main colour so they can be told apart in the dark room and in the claw machine:
   cookie = flat tan disc with chips, chocolate = dark bar in gold foil, candy = pink twist-wrapped sweet,
   lollipop = swirl on a stick, donut = ring, cupcake = paper cup with a cream swirl, pie = dish with a lattice top. */
const DOUGH = '#f6dba6', DOUGH_L = '#c9a15c', WOOD = '#d99a5b', WOOD_L = '#9a6130'
const sprinkles = (pts: [number, number, number, string][]) => pts.map(([x, y, r, c], i) => <rect key={i} x={x - 4} y={y - 1.7} width={8} height={3.4} rx={1.7} fill={c} transform={`rotate(${r} ${x} ${y})`} />)

export const BAKERY_THINGS: Record<string, ThingDraw> = {
  food_cookie: () => (
    <>
      <path d="M0 -41 q22 -2 33 13 q13 14 8 32 q-3 21 -22 29 q-18 10 -37 1 q-20 -8 -23 -29 q-5 -22 12 -36 q11 -11 29 -10z" fill="#e3a458" {...stroke('#9a5a1e')} />
      <path d="M-30 14 q8 18 30 20 q20 1 31 -14" fill="none" {...stroke('#c98636', 3)} />
      {[[-17, -18, 7.5], [12, -22, 6.5], [22, 4, 7.5], [-4, 2, 7], [-22, 12, 6], [6, 24, 6.5]].map(([x, y, r], i) => (
        <g key={i}><circle cx={x} cy={y} r={r} fill="#5a3216" {...stroke('#3a1d0a', 2.5)} /><circle cx={x - 2} cy={y - 2} r={1.8} fill="#a8703f" /></g>
      ))}
      <Shine cx={-26} cy={-12} rx={4} ry={9} r={30} />
    </>
  ),
  food_chocolate: () => (
    <g transform="rotate(-10)">
      <rect x={-30} y={-44} width={60} height={62} rx={7} fill="#7a4424" {...stroke('#3f1f0c')} />
      {[[-27, -41], [1, -41], [-27, -21], [1, -21], [-27, -1], [1, -1]].map(([x, y], i) => (
        <g key={i}><rect x={x + 2} y={y + 2} width={22} height={15} rx={3.5} fill="#935630" {...stroke('#4f2810', 2.5)} /><path d={`M${x + 6} ${y + 6} h12`} fill="none" {...stroke('#c08a5f', 2.5)} /></g>
      ))}
      <path d="M-34 12 l8 -7 l9 7 l9 -7 l8 7 l9 -7 l9 7 l8 -7 l8 7 v28 q0 6 -6 6 h-56 q-6 0 -6 -6z" fill="#ffd24d" {...stroke('#c98a00')} />
      <path d="M-34 27 h68" fill="none" stroke="#ff6f5e" strokeWidth={7} />
      <Shine cx={-22} cy={38} rx={7} ry={2.5} r={0} />
    </g>
  ),
  food_candy: () => (
    <g transform="rotate(-18)">
      <path d="M-22 0 l-22 -19 q-5 19 0 38z" fill="#ff9fcb" {...stroke('#c2377a')} />
      <path d="M22 0 l22 -19 q5 19 0 38z" fill="#ff9fcb" {...stroke('#c2377a')} />
      <path d="M-40 -8 l12 8 l-12 8 M40 -8 l-12 8 l12 8" fill="none" {...stroke('#c2377a', 2.5)} />
      <ellipse rx={27} ry={22} fill="#ff5fa2" {...stroke('#c2377a')} />
      <path d="M-14 -17 q10 17 0 35 M2 -20 q10 20 0 40 M17 -15 q7 15 -1 29" fill="none" {...stroke('#fff', 5)} />
      <Shine cx={-14} cy={-10} rx={4} ry={8} r={40} />
    </g>
  ),
  food_lollipop: () => (
    <>
      <path d="M0 6 v40" fill="none" {...stroke('#b9c6dc', 9)} />
      <path d="M0 6 v40" fill="none" {...stroke('#fff', 4.5)} />
      <circle cy={-13} r={31} fill="#ff5c5c" {...stroke('#b8202f')} />
      <path d="M0 -17 a5 5 0 0 1 5 5 a9 9 0 0 1 -10 9 a14 14 0 0 1 -13 -15 a19 19 0 0 1 20 -18 a24 24 0 0 1 23 25 a27 27 0 0 1 -9 20" fill="none" {...stroke('#fff', 6)} />
      <path d="M-10 19 q10 -6 20 0 l6 10 q-16 -8 -32 0z" fill="#ffd24d" {...stroke('#c98a00', 3)} />
      <Shine cx={-19} cy={-27} rx={4} ry={8} r={40} />
    </>
  ),
  food_donut: () => (
    <>
      <ellipse cy={4} rx={44} ry={36} fill="#e9a85c" {...stroke('#a8642a')} />
      <path d="M-40 -4 q2 -30 40 -32 q38 2 40 32 q-4 12 -12 3 q-6 14 -15 2 q-7 14 -15 1 q-8 12 -15 -2 q-9 11 -13 -2 q-8 6 -10 -2z" fill="#ff8fc0" {...stroke('#d6477f')} />
      <ellipse cy={-3} rx={13} ry={9} fill="#fff7e8" {...stroke('#d6477f')} />
      {sprinkles([[-24, -14, 30, '#fff'], [-6, -24, -20, '#ffe14d'], [16, -22, 50, '#7fd4ff'], [29, -8, -30, '#fff'], [-28, 2, -50, '#7be0a0'], [22, 6, 20, '#ffe14d'], [-10, 9, 70, '#7fd4ff']])}
      <Shine cx={-30} cy={22} rx={4} ry={8} r={55} />
    </>
  ),
  food_cupcake: () => (
    <>
      <path d="M-29 4 h58 l-8 38 q-21 6 -42 0z" fill="#7fd4ff" {...stroke('#2f86b8')} />
      <path d="M-16 8 l4 34 M0 8 v36 M16 8 l-4 34" fill="none" {...stroke('#2f86b8', 3)} />
      <path d="M-36 6 q-6 -15 9 -19 q-7 -14 9 -17 q0 -14 18 -15 q18 1 18 15 q16 3 9 17 q15 4 9 19 q-36 9 -72 0z" fill="#fff0f6" {...stroke('#d6477f')} />
      <path d="M-25 -13 q25 9 50 0 M-16 -30 q16 7 32 0" fill="none" {...stroke('#ffb3d3', 3.5)} />
      <circle cy={-40} r={8} fill="#ff4d5e" {...stroke('#b8202f', 3)} />
      {sprinkles([[-20, -3, 30, '#ffe14d'], [4, -2, -30, '#7be0a0'], [22, -5, 50, '#b9a2ff'], [-8, -21, -40, '#7fd4ff'], [12, -20, 20, '#ffe14d']])}
    </>
  ),
  food_pie: () => (
    <>
      <path d="M-45 2 h90 l-12 30 q-33 9 -66 0z" fill="#c7d3e6" {...stroke('#7d8aa3')} />
      <path d="M-46 2 q0 -34 46 -34 q46 0 46 34 q-46 12 -92 0z" fill="#f0bd6f" {...stroke('#a8642a')} />
      <path d="M-24 -6 l12 -8 l12 8 l-12 8z M0 -6 l12 -8 l12 8 l-12 8z M-12 -20 l12 -6 l12 6 l-12 8z" fill="#d6304f" />
      <path d="M-28 -18 l44 26 M-8 -29 l44 24 M28 -18 l-44 26 M8 -29 l-44 24" fill="none" {...stroke('#c98636', 6)} />
      <path d="M-46 2 q46 12 92 0" fill="none" {...stroke('#a8642a', 9)} />
      <path d="M-46 2 q46 12 92 0" fill="none" {...stroke('#ffe1a6', 5)} />
      <path d="M-10 -38 q-5 -5 0 -9 M6 -39 q5 -5 0 -9" fill="none" {...stroke('#fff', 3)} opacity={0.8} />
    </>
  ),

  /* the four things we do in the kitchen */
  cook_mix: () => (
    <>
      <path d="M12 -8 l22 -36" fill="none" {...stroke(WOOD_L, 11)} />
      <path d="M12 -8 l22 -36" fill="none" {...stroke(WOOD, 6)} />
      <path d="M-44 -8 h88 q0 46 -30 50 h-28 q-30 -4 -30 -50z" fill="#7fd4ff" {...stroke('#2f86b8')} />
      <ellipse cy={-8} rx={44} ry={11} fill="#fff3c9" {...stroke('#2f86b8')} />
      <path d="M-22 -8 q10 -8 20 0 q10 7 22 -1" fill="none" {...stroke('#e8c46a', 3.5)} />
      <path d="M-34 6 q4 24 22 30" fill="none" {...stroke('#c9ecff', 5)} />
      <path d="M-38 -34 a13 13 0 1 1 19 11" fill="none" {...stroke('#ff8a2a', 5)} />
      <path d="M-25 -30 l6 7 l6 -8" fill="none" {...stroke('#ff8a2a', 5)} />
    </>
  ),
  cook_roll: () => (
    <>
      <ellipse cy={24} rx={46} ry={15} fill={DOUGH} {...stroke(DOUGH_L)} />
      <g transform="rotate(-16 0 -4)">
        <path d="M-46 -4 h92" fill="none" {...stroke(WOOD_L, 11)} />
        <path d="M-46 -4 h92" fill="none" {...stroke('#f0c088', 6)} />
        <rect x={-28} y={-18} width={56} height={28} rx={12} fill={WOOD} {...stroke(WOOD_L)} />
        <path d="M-18 -10 h34" fill="none" {...stroke('#f3c88d', 4)} />
      </g>
      <path d="M-28 -40 h-13 M-35 -46 l-7 6 l7 6 M26 -42 h13 M33 -48 l7 6 l-7 6" fill="none" {...stroke('#ff8a2a', 4.5)} />
    </>
  ),
  cook_pat: () => (
    <>
      <ellipse cy={28} rx={44} ry={15} fill={DOUGH} {...stroke(DOUGH_L)} />
      <g transform="rotate(8 0 -6)">
        <path d="M-24 6 v-22 q0 -7 6 -7 q6 0 6 7 v-12 q0 -7 6 -7 q6 0 6 7 v-3 q0 -7 6 -7 q6 0 6 7 v7 q0 -6 6 -6 q6 0 6 6 v30 q0 16 -18 18 h-12 q-12 -1 -18 -12 l-10 -16 q-3 -7 3 -9 q5 -1 9 4z" fill="#ffd7b3" {...stroke('#c98a5c')} />
        <path d="M-12 -12 v12 M0 -16 v16 M12 -12 v12" fill="none" {...stroke('#e8ac82', 2.5)} />
      </g>
      <path d="M-38 -26 l-8 -8 M-42 -12 h-9 M40 -30 l8 -8 M44 -16 h9" fill="none" {...stroke('#ff8a2a', 4.5)} />
    </>
  ),
  cook_bake: () => (
    <>
      <rect x={-42} y={-44} width={84} height={88} rx={12} fill="#ff8a7a" {...stroke('#b8402f')} />
      <path d="M-42 -24 h84" fill="none" {...stroke('#b8402f')} />
      <circle cx={-24} cy={-34} r={5} fill="#fff" {...stroke('#b8402f', 2.5)} /><circle cx={-6} cy={-34} r={5} fill="#fff" {...stroke('#b8402f', 2.5)} />
      <rect x={12} y={-39} width={22} height={10} rx={5} fill="#ffe14d" {...stroke('#b8402f', 2.5)} />
      <rect x={-32} y={-16} width={64} height={50} rx={9} fill="#5a2a1a" {...stroke('#3a180c')} />
      <ellipse cy={12} rx={26} ry={20} fill="#ffb347" opacity={0.55} />
      <path d="M-18 26 v-14 q0 -5 5 -5 h26 q5 0 5 5 v14z" fill="#ffcf8f" {...stroke('#c97a45', 3)} />
      <path d="M-18 11 q0 -9 7 -9 h22 q7 0 7 9 q-4 6 -9 0 q-5 7 -9 0 q-5 6 -9 0 q-4 5 -9 0z" fill="#ff8fc0" {...stroke('#d6477f', 3)} />
      <path d="M-26 29 h52" fill="none" {...stroke('#9fb0c8', 4)} />
      <path d="M-20 -9 h40" fill="none" {...stroke('#fff', 4)} opacity={0.5} />
    </>
  ),

  /* toppings and props of the games */
  bk_strawberry: () => (
    <>
      <path d="M0 -22 q-36 -8 -36 16 q2 30 36 50 q34 -20 36 -50 q0 -24 -36 -16z" fill="#ff4d5e" {...stroke('#b8202f')} />
      {[[-16, -4], [0, 4], [16, -4], [-9, 16], [9, 16], [0, 30]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={2.2} ry={3.4} fill="#ffe89a" />)}
      <path d="M0 -20 q-22 -16 -28 2 q14 6 28 -2 q14 8 28 2 q-6 -18 -28 -2z M0 -20 q-6 -16 0 -24 q6 8 0 24z" fill="#5fc86a" {...stroke('#2f8f37', 3)} />
      <Shine cx={-20} cy={0} rx={4} ry={9} r={20} />
    </>
  ),
  bk_cherry: () => (
    <>
      <path d="M-14 8 q2 -34 26 -48 M18 14 q4 -30 -6 -54" fill="none" {...stroke('#7a4520', 4)} />
      <path d="M12 -40 q16 -12 30 0 q-14 12 -30 0z" fill="#5fc86a" {...stroke('#2f8f37', 3)} />
      <circle cx={-16} cy={22} r={20} fill="#e8203c" {...stroke('#8f1024')} />
      <circle cx={20} cy={26} r={18} fill="#ff4d5e" {...stroke('#8f1024')} />
      <Shine cx={-24} cy={14} rx={3.5} ry={7} r={30} /><Shine cx={13} cy={19} rx={3} ry={6} r={30} />
    </>
  ),
  bk_candle: () => (
    <>
      <rect x={-10} y={-14} width={20} height={58} rx={6} fill="#7fd4ff" {...stroke('#2f86b8')} />
      <path d="M-9 2 l18 -9 M-9 18 l18 -9 M-9 34 l18 -9" fill="none" {...stroke('#fff', 4)} />
      <path d="M0 -14 v-8" fill="none" {...stroke('#55648f', 3)} />
      <path d="M0 -46 q14 14 0 26 q-14 -12 0 -26z" fill="#ffc83a" {...stroke('#e0760c', 3)} />
      <path d="M0 -36 q6 7 0 13 q-6 -6 0 -13z" fill="#fff3b0" />
    </>
  ),
  bk_bag: () => (
    <g transform="rotate(28)">
      <path d="M-24 -44 q24 -8 48 0 l-14 62 h-20z" fill="#fff0f6" {...stroke('#d6477f')} />
      <path d="M-20 -28 q20 7 40 0" fill="none" {...stroke('#ffb3d3', 4)} />
      <path d="M-10 18 h20 l-4 20 h-12z" fill="#c7d3e6" {...stroke('#7d8aa3')} />
      <path d="M-4 38 q4 10 8 0z" fill="#fff" {...stroke('#d9c8d2', 3)} />
      <path d="M-22 -46 q22 -12 44 0" fill="none" {...stroke('#d6477f', 5)} />
    </g>
  ),
}
