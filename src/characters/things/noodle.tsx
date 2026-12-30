import type { ReactNode } from 'react'
import type { ThingDraw } from '.'
import { Shine, stroke } from '../parts'

/* Clay drawings for the video islands: the shop (coin, jar), the present, and the three polite phrases
   (a speech bubble each, told apart by colour and by what is inside). Same frame as the other things: about -48…48. */
const GOLD = '#ffd34d', GOLD_L = '#c98a00'
const bubble = (line: string, inside: ReactNode) => (
  <>
    <path d="M-22 20 l-10 24 l30 -24z" fill="#fff" {...stroke(line, 5)} />
    <rect x={-46} y={-44} width={92} height={68} rx={24} fill="#fff" {...stroke(line, 5)} />
    <path d="M-20 21 l-6 14 l18 -14z" fill="#fff" />
    {inside}
  </>
)
const Box = ({ open }: { open?: boolean }) => (
  <>
    <rect x={-34} y={-10} width={68} height={50} rx={7} fill="#ff7fb0" {...stroke('#c2427a')} />
    <rect x={-8} y={-10} width={16} height={50} fill={GOLD} {...stroke(GOLD_L, 3)} />
    {open ? (
      <g transform="translate(-30 -24) rotate(-24)">
        <rect x={-42} y={-12} width={84} height={22} rx={7} fill="#ff9cc4" {...stroke('#c2427a')} />
        <rect x={-8} y={-12} width={16} height={22} fill={GOLD} {...stroke(GOLD_L, 3)} />
      </g>
    ) : (
      <>
        <rect x={-41} y={-28} width={82} height={22} rx={7} fill="#ff9cc4" {...stroke('#c2427a')} />
        <rect x={-8} y={-28} width={16} height={22} fill={GOLD} {...stroke(GOLD_L, 3)} />
        <path d="M0 -28 q-28 -24 -31 -4 q5 11 31 4z M0 -28 q28 -24 31 -4 q-5 11 -31 4z" fill={GOLD} {...stroke(GOLD_L, 3.5)} />
        <circle cy={-28} r={6} fill="#ffe27a" {...stroke(GOLD_L, 3)} />
      </>
    )}
  </>
)

export const NOODLE_THINGS: Record<string, ThingDraw> = {
  food_cheese: () => (
    <>
      <path d="M-45 10 L26 -32 q20 6 20 26 v26 q0 8 -8 8 h-75 q-8 0 -8 -8z" fill="#ffc83a" {...stroke('#c98a00')} />
      <path d="M-45 10 L26 -32 q20 6 20 26z" fill="#ffe27a" {...stroke('#c98a00')} />
      <circle cx={-18} cy={22} r={7} fill="#e8a30c" />
      <circle cx={12} cy={17} r={9.500} fill="#e8a30c" />
      <circle cx={33} cy={27} r={5} fill="#e8a30c" />
      <ellipse cx={14} cy={-13} rx={7} ry={3.500} fill="#f2c02a" transform="rotate(-18 14 -13)" />
      <Shine cx={-6} cy={-8} rx={10} ry={3} r={-30} />
    </>
  ),
  coin: () => (
    <>
      <circle r={40} fill={GOLD} {...stroke(GOLD_L, 5)} />
      <circle r={29} fill="#ffe27a" {...stroke('#e8ac10', 3.500)} />
      <path d="M0 -19 l5.500 12 13 1.700 -9.500 9 2.400 13 -11.400 -6.300 -11.400 6.300 2.400 -13 -9.500 -9 13 -1.700z" fill="#fff6c9" {...stroke('#e8ac10', 3)} />
      <Shine cx={-22} cy={-18} rx={5} ry={11} r={38} />
    </>
  ),
  jar: () => (
    <>
      <path d="M-30 -22 q-10 6 -10 22 v28 q0 16 16 16 h48 q16 0 16 -16 v-28 q0 -16 -10 -22z" fill="#dff4ff" opacity={0.9} {...stroke('#6aa9d6')} />
      <path d="M-34 20 q10 -14 22 -4 q10 -12 22 -2 q12 -10 24 4 v8 q0 12 -12 12 h-44 q-12 0 -12 -12z" fill={GOLD} {...stroke(GOLD_L, 3)} />
      <rect x={-33} y={-40} width={66} height={18} rx={7} fill="#ff8a5c" {...stroke('#c2512a')} />
      <path d="M-27 -8 v22" fill="none" {...stroke('#fff', 5)} opacity={0.8} />
    </>
  ),
  gift: () => <Box />,
  gift_open: () => (
    <>
      <Box open />
      <path d="M18 -30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z M36 -6 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill={GOLD} {...stroke(GOLD_L, 2)} />
    </>
  ),
  /* "Here you are": a present on its way to somebody */
  say_here: () => bubble('#3b9eff', (
    <>
      <g transform="translate(-14 -14) scale(0.5)"><Box /></g>
      <path d="M12 -10 h20 m-9 -9 l9 9 l-9 9" fill="none" {...stroke('#3b9eff', 5.500)} />
    </>
  )),
  /* "Thank you": a heart */
  say_thanks: () => bubble('#ff6b9a', (
    <path d="M0 10 C-36 -12 -17 -40 0 -21 C17 -40 36 -12 0 10z" fill="#ff6b8a" {...stroke('#c23b5e')} />
  )),
  /* "You're welcome": a happy face */
  say_welcome: () => bubble('#3ccf7e', (
    <g transform="translate(0 -10)">
      <circle r={24} fill={GOLD} {...stroke(GOLD_L)} />
      <path d="M-13 -5 q4 -6 8 0 M5 -5 q4 -6 8 0" fill="none" {...stroke('#7a4a00', 3.500)} />
      <path d="M-11 6 q11 12 22 0" fill="none" {...stroke('#7a4a00', 3.500)} />
      <circle cx={-16} cy={5} r={4} fill="#ff8fa3" opacity={0.8} /><circle cx={16} cy={5} r={4} fill="#ff8fa3" opacity={0.8} />
    </g>
  )),
}
