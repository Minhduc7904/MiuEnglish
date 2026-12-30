import { CHARS } from '../characters'
import type { ArtRef } from '../content/types'
import { Rig } from '../rig/Rig'
import { useActor, useKid } from './Art'
import { VerbFigure } from '../characters/verbs'
import { Thing } from '../characters/things'

/* A little clay island with its host on top. Used on the map and on the island screen. */
export const TONES: Record<string, [top: string, side: string, sand: string]> = {
  green: ['#7ddc6a', '#4fb54b', '#ffe9a8'],
  gold: ['#f6d06a', '#dba640', '#ffe9a8'],
  violet: ['#b9a2ff', '#8a6cff', '#ffe9a8'],
  coral: ['#ffa98f', '#f0705a', '#ffe9a8'],
  sky: ['#8fd6ff', '#4aa8ee', '#ffe9a8'],
  pink: ['#ffb1d0', '#f277a8', '#ffe9a8'],
  teal: ['#7fe0cf', '#35b3a2', '#ffe9a8'],
  lemon: ['#ffe66d', '#f2bf2f', '#fff3c4'],
  mist: ['#cfe0ee', '#a9c0d4', '#e9eff5'],
}
const PROPS: Record<string, React.ReactNode> = {
  chest: (
    <g transform="translate(100 92)">
      <rect x={-34} y={-30} width={68} height={40} rx={6} fill="#b9743a" stroke="#7a4520" strokeWidth={4} />
      <path d="M-34 -30 q0 -28 34 -28 q34 0 34 28z" fill="#d18a48" stroke="#7a4520" strokeWidth={4} />
      <rect x={-8} y={-38} width={16} height={22} rx={4} fill="#ffd34d" stroke="#7a4520" strokeWidth={3.5} />
      <path d="M-34 -8 h68" stroke="#7a4520" strokeWidth={4} />
    </g>
  ),
  apple: (
    <g transform="translate(100 84)">
      <path d="M0 -24 q-30 -14 -32 14 q0 30 22 32 q10 -4 10 -4 q0 0 10 4 q22 -2 22 -32 q-2 -28 -32 -14z" fill="#ff6b5e" stroke="#c23b32" strokeWidth={4} />
      <path d="M0 -24 q0 -14 8 -18" stroke="#7a4520" strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M6 -36 q14 -8 20 4 q-14 6 -20 -4z" fill="#5fc86a" />
    </g>
  ),
  rainbow: (
    <g transform="translate(100 102)" fill="none" strokeWidth={10}>
      <path d="M-44 0 a44 44 0 0 1 88 0" stroke="#ff6b6b" />
      <path d="M-34 0 a34 34 0 0 1 68 0" stroke="#ffc83a" />
      <path d="M-24 0 a24 24 0 0 1 48 0" stroke="#3ccf7e" />
      <path d="M-14 0 a14 14 0 0 1 28 0" stroke="#3b9eff" />
    </g>
  ),
  ball: (
    <g transform="translate(100 78)">
      <circle r={30} fill="#fff" stroke="#3b6fd9" strokeWidth={4} />
      <path d="M-30 0 a30 30 0 0 1 30 -30 q-10 30 -30 30z" fill="#ff6b6b" />
      <path d="M30 0 a30 30 0 0 1 -30 30 q10 -30 30 -30z" fill="#ffc83a" />
      <path d="M0 -30 a30 30 0 0 1 30 30 q-30 -10 -30 -30z" fill="#3b9eff" />
      <circle r={30} fill="none" stroke="#3b6fd9" strokeWidth={4} />
    </g>
  ),
  blocks: (
    <g transform="translate(100 100)" fontFamily="'Baloo 2', sans-serif" fontWeight={800} fontSize={26} textAnchor="middle">
      <rect x={-44} y={-34} width={40} height={40} rx={8} fill="#ff6b6b" stroke="#c23b32" strokeWidth={4} /><text x={-24} y={-5} fill="#fff">1</text>
      <rect x={4} y={-34} width={40} height={40} rx={8} fill="#3b9eff" stroke="#1f5fbd" strokeWidth={4} /><text x={24} y={-5} fill="#fff">2</text>
      <rect x={-20} y={-76} width={40} height={40} rx={8} fill="#ffc83a" stroke="#d18a00" strokeWidth={4} /><text x={0} y={-47} fill="#fff">3</text>
    </g>
  ),
  hand: (
    <g transform="translate(100 96)">
      <path d="M-24 -6 v-34 a7 7 0 0 1 14 0 v-14 a7 7 0 0 1 14 0 v-2 a7 7 0 0 1 14 0 v10 a7 7 0 0 1 14 0 v36 q0 26 -30 26 q-18 0 -28 -16 l-14 -22 a7 7 0 0 1 12 -8z" fill="#ffd3ad" stroke="#c17a4a" strokeWidth={4} strokeLinejoin="round" />
      <path d="M-4 -6 q10 -6 20 0" stroke="#c17a4a" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  ),
  suncloud: (
    <g transform="translate(100 78)">
      <circle cx={14} cy={-14} r={26} fill="#ffd34d" stroke="#e0960c" strokeWidth={4} />
      <g fill="#fff" stroke="#9db8d6" strokeWidth={4}>
        <path d="M-42 22 a16 16 0 0 1 6 -31 a22 22 0 0 1 40 -4 a17 17 0 0 1 20 35z" strokeLinejoin="round" />
      </g>
    </g>
  ),
}

export function IslandArt({ tone, host, locked, className = 'island-art' }: { tone: string; host: ArtRef; locked?: boolean; className?: string }) {
  const [top, side, sand] = TONES[locked ? 'mist' : tone] ?? TONES.green
  const actor = useActor(host)
  const kid = useKid()
  const d = host.k === 'prop' || host.k === 'verb' ? null : CHARS[actor.id]
  return (
    <svg viewBox="0 0 200 170" className={className} aria-hidden style={{ overflow: 'visible' }}>
      <ellipse cx={100} cy={142} rx={96} ry={20} fill="#fff" opacity={0.35} />
      <ellipse cx={100} cy={136} rx={88} ry={20} fill={sand} />
      <path d="M22 122 q78 34 156 0 v-12 q-78 -44 -156 0z" fill={side} />
      <ellipse cx={100} cy={110} rx={78} ry={24} fill={top} />
      <ellipse cx={74} cy={103} rx={30} ry={7} fill="#fff" opacity={0.22} />
      <g opacity={locked ? 0.5 : 1} style={locked ? { filter: 'grayscale(0.85)' } : undefined}>
        {host.k === 'prop' && (PROPS[host.id] ?? <g transform="translate(100 82) scale(0.8)"><Thing id={host.id} /></g>)}
        {host.k === 'verb' && <g transform="translate(100 118) scale(0.62)"><VerbFigure id={host.id} kid={kid === 'boy' ? 'boy' : 'girl'} playing={!locked} /></g>}
        {d && (
          <g transform="translate(100 118) scale(0.62)">
            <Rig animator={d.animate} action={locked ? 'idle' : actor.action ?? 'idle'}>
              <d.Art />
            </Rig>
          </g>
        )}
      </g>
      {locked && (
        <g fill="#fff" opacity={0.92}>
          <ellipse cx={52} cy={70} rx={40} ry={15} /><circle cx={38} cy={60} r={16} /><circle cx={62} cy={54} r={20} />
          <ellipse cx={150} cy={96} rx={34} ry={13} /><circle cx={140} cy={86} r={14} /><circle cx={160} cy={84} r={12} />
        </g>
      )}
    </svg>
  )
}
