import { B } from '../rig/Rig'
import { Blush, CapF, CapO, Dust, Eyes, Mouth, Rings, Shadow, Shine, blob, stroke } from './parts'

/* ───────────── frog (side view, hind legs really fold and extend) ───────────── */
const G = { f: '#7fd858', l: '#2f8f37', d: '#5cc043', c: '#eafbb9' }
function HindLeg({ sfx, far }: { sfx: string; far?: boolean }) {
  const fill = far ? G.d : G.f
  return (
    <B id={`thigh${sfx}`} x={far ? -16 : -24} y={-28} r={-110.6}>
      <CapO len={34} w={20} line={G.l} />
      <B id={`shin${sfx}`} y={34} r={157.2}>
        <CapO len={49} w={14} line={G.l} />
        <B id={`foot${sfx}`} y={49} r={-135}>
          <CapO len={30} w={10} line={G.l} />
          <CapF len={30} w={10} fill={fill} />
          <circle cx={-4} cy={34} r={5} fill={fill} {...stroke(G.l, 2.5)} />
          <circle cx={5} cy={35} r={5} fill={fill} {...stroke(G.l, 2.5)} />
        </B>
        <CapF len={49} w={14} fill={fill} />
      </B>
      <CapF len={34} w={20} fill={fill} />
    </B>
  )
}
function FrontArm({ id, x, far }: { id: string; x: number; far?: boolean }) {
  const fill = far ? G.d : G.f
  return (
    <B id={id} x={x} y={10} r={-8}>
      <CapO len={18} w={11} line={G.l} />
      <CapF len={18} w={11} fill={fill} />
      <ellipse cx={3} cy={22} rx={9} ry={5} fill={fill} {...stroke(G.l, 3)} />
    </B>
  )
}
export function Frog() {
  return (
    <>
      <Shadow rx={56} />
      <Dust id="dustL" x={-30} />
      <Dust id="dustR" x={34} />
      <B id="root">
        <HindLeg sfx="F" far />
        <B id="body" y={-34}>
          <FrontArm id="armFar" x={36} far />
          <circle cx={6} cy={-38} r={15} fill={G.d} {...stroke(G.l)} />
          <path d={blob([[-46, 8], [-32, -22], [0, -34], [30, -30], [52, -10], [48, 12], [20, 25], [-22, 25]])} fill={G.f} {...stroke(G.l)} />
          <B id="throat" x={34} y={14}>
            <ellipse rx={17} ry={11} fill={G.c} {...stroke(G.l, 3)} />
          </B>
          <path d={blob([[-30, 14], [0, 8], [40, 6], [44, 14], [20, 23], [-20, 23]])} fill={G.c} />
          <circle cx={-18} cy={-14} r={6} fill={G.d} />
          <circle cx={-32} cy={-2} r={4.5} fill={G.d} />
          <circle cx={-2} cy={-22} r={4} fill={G.d} />
          <Shine cx={-14} cy={-27} rx={14} ry={5} r={-12} />
          <circle cx={28} cy={-36} r={17} fill={G.f} {...stroke(G.l)} />
          <circle cx={29} cy={-37} r={11.5} fill="#fff" />
          <Eyes dx={0} x={31} y={-37} r={8} one />
          <ellipse cx={38} cy={-10} rx={6} ry={3.6} fill="#ffb3c4" opacity={0.9} />
          <path d="M53 -9 q-12 13 -34 9" fill="none" {...stroke(G.l, 3)} />
          <Mouth x={44} y={-2} w={9} h={7} line={G.l} />
          <FrontArm id="armF" x={24} />
        </B>
        <HindLeg sfx="N" />
      </B>
      <Rings x={96} y={-44} color="#a6e36a" />
    </>
  )
}

/* ───────────── bird (really flaps and lifts off) ───────────── */
const Bi = { f: '#58c2f5', l: '#1f7fbd', d: '#3aa7e3', c: '#fff2b8', k: '#ffa23a' }
const wingD = 'M-13 0 C-17 24 -7 46 0 52 C9 44 17 22 13 0 C8 -9 -8 -9 -13 0Z'
function BirdLeg({ id, x }: { id: string; x: number }) {
  return (
    <B id={id} x={x} y={-15}>
      <path d="M0 0 V13 M-6 14 H7 M0 13 l8 -3" fill="none" {...stroke(Bi.k, 4)} />
    </B>
  )
}
export function Bird() {
  return (
    <>
      <Shadow rx={40} />
      <B id="root">
        <BirdLeg id="legL" x={-7} />
        <BirdLeg id="legR" x={9} />
        <B id="body" y={-46}>
          <B id="tail" x={-32} y={4} r={-12}>
            <path d="M0 -8 L-34 -18 L-30 -4 L-38 6 L-26 8 L0 10Z" fill={Bi.d} {...stroke(Bi.l)} />
          </B>
          <B id="wingFar" x={2} y={-10} r={62}>
            <path d={wingD} fill={Bi.d} {...stroke(Bi.l)} />
          </B>
          <ellipse rx={38} ry={33} fill={Bi.f} {...stroke(Bi.l)} />
          <path d={blob([[-8, 6], [18, -8], [36, 4], [26, 26], [0, 31], [-18, 22]])} fill={Bi.c} />
          <B id="head" x={24} y={-34}>
            <B id="jaw" x={22} y={5}>
              <path d="M0 0 L17 2 L0 9Z" fill="#f08a1c" {...stroke('#c96a10', 2.5)} />
            </B>
            <path d="M21 -4 L44 4 L21 7Z" fill={Bi.k} {...stroke('#c96a10', 2.5)} />
            <path d="M-8 -24 q-4 -14 8 -16 q-2 8 6 12" fill={Bi.f} {...stroke(Bi.l)} />
            <circle r={26} fill={Bi.f} {...stroke(Bi.l)} />
            <Shine cx={-9} cy={-15} rx={9} ry={4} />
            <Eyes dx={0} x={9} y={-3} r={8} one />
            <Blush dx={0} x={10} y={12} rx={5.5} />
          </B>
          <B id="wing" x={-6} y={-8} r={62}>
            <path d={wingD} fill={Bi.d} {...stroke(Bi.l)} />
            <path d="M-5 14 q5 6 10 0 M-4 26 q4 6 8 0" fill="none" {...stroke(Bi.l, 2.5)} opacity={0.6} />
          </B>
        </B>
      </B>
    </>
  )
}

/* ───────────── duck (waddles on two real legs) ───────────── */
const Du = { f: '#ffd84f', l: '#c98a0c', d: '#f5c22e', k: '#ff9838', kl: '#cf6a12' }
function DuckLeg({ id, x }: { id: string; x: number }) {
  return (
    <B id={id} x={x} y={-24}>
      <CapO len={18} w={8} line={Du.kl} sw={3} />
      <CapF len={18} w={8} fill={Du.k} />
      <path d="M-5 19 L16 19 Q18 25 12 25 L-5 25 Q-9 22 -5 19Z" fill={Du.k} {...stroke(Du.kl, 3)} />
    </B>
  )
}
export function Duck() {
  return (
    <>
      <Shadow rx={48} />
      <B id="root">
        <DuckLeg id="legL" x={-10} />
        <B id="body" y={-52}>
          <B id="tail" x={-38} y={-6}>
            <path d="M6 12 L-22 -16 L8 -12Z" fill={Du.f} {...stroke(Du.l)} />
          </B>
          <ellipse rx={46} ry={34} fill={Du.f} {...stroke(Du.l)} />
          <ellipse cx={6} cy={14} rx={30} ry={17} fill="#fff3b0" />
          <B id="head" x={28} y={-40}>
            <B id="jaw" x={20} y={8}>
              <path d="M0 0 Q16 2 24 6 Q12 12 0 9Z" fill="#f08420" {...stroke(Du.kl, 2.5)} />
            </B>
            <path d="M18 -3 Q36 -5 48 6 Q32 12 18 8Z" fill={Du.k} {...stroke(Du.kl, 2.5)} />
            <path d="M-6 -24 q-2 -12 8 -14 q-1 7 5 10" fill={Du.f} {...stroke(Du.l)} />
            <circle r={27} fill={Du.f} {...stroke(Du.l)} />
            <Shine cx={-10} cy={-15} rx={9} ry={4} />
            <Eyes dx={0} x={8} y={-4} r={8} one />
            <Blush dx={0} x={8} y={12} rx={5.5} />
          </B>
          <B id="wing" x={-8} y={-6} r={72}>
            <path d="M-11 0 C-14 18 -6 34 0 38 C8 32 14 16 11 0 C7 -8 -7 -8 -11 0Z" fill={Du.d} {...stroke(Du.l)} />
          </B>
        </B>
        <DuckLeg id="legR" x={10} />
      </B>
    </>
  )
}

/* ───────────── fish (tail and fins really swim) ───────────── */
const Fi = { f: '#ff8b3d', l: '#c4501a', d: '#ffc24d', c: '#ffe0b0' }
export function Fish() {
  return (
    <B id="root" y={-120}>
      <B id="body">
        <B id="tail" x={-40}>
          <path d="M6 0 C-14 -10 -34 -34 -46 -28 C-40 -10 -40 10 -46 28 C-34 34 -14 10 6 0Z" fill={Fi.d} {...stroke(Fi.l)} />
          <path d="M-14 -6 L-34 -16 M-16 0 H-36 M-14 6 L-34 16" fill="none" {...stroke(Fi.l, 2.2)} opacity={0.5} />
        </B>
        <path d="M-18 -28 Q0 -54 26 -30Z" fill={Fi.d} {...stroke(Fi.l)} />
        <path d="M-10 28 Q-2 46 14 30Z" fill={Fi.d} {...stroke(Fi.l)} />
        <path d={blob([[-46, 0], [-26, -26], [6, -35], [36, -26], [52, -2], [38, 24], [6, 34], [-26, 26]])} fill={Fi.f} {...stroke(Fi.l)} />
        <path d={blob([[-20, 16], [10, 12], [40, 6], [34, 22], [6, 31], [-20, 24]])} fill={Fi.c} />
        <path d="M-22 -10 q8 8 0 16 M-8 -14 q8 10 0 20 M6 -14 q8 10 0 20" fill="none" {...stroke(Fi.l, 2.4)} opacity={0.45} />
        <Shine cx={-2} cy={-24} rx={18} ry={5} r={-4} />
        <circle cx={30} cy={-6} r={12} fill="#fff" {...stroke(Fi.l, 2.5)} />
        <Eyes dx={0} x={32} y={-6} r={8} one />
        <Blush dx={0} x={30} y={12} rx={5.5} />
        <path d="M51 2 q-4 6 -10 4" fill="none" {...stroke(Fi.l, 2.6)} />
        <Mouth x={50} y={2} w={5} h={5} line={Fi.l} />
        <B id="fin" x={4} y={10} r={30}>
          <path d="M0 -4 C-8 6 -20 16 -26 14 C-22 6 -20 -2 0 -4Z" fill={Fi.d} {...stroke(Fi.l, 3)} />
        </B>
      </B>
      {[1, 2, 3].map((i) => (
        <B key={i} id={`fx${i}`} x={62} y={-6}>
          <circle r={6} fill="#fff" fillOpacity={0.35} stroke="#fff" strokeWidth={2} />
        </B>
      ))}
    </B>
  )
}
