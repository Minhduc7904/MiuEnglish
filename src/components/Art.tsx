import { Animal, type AnimalId } from '../characters'
import { Hands, NumberTile } from '../characters/props'
import { ThingSvg } from '../characters/things'
import { KidFigure, zoomOf } from './KidFigure'
import { VerbArt, VerbStage } from '../characters/verbs'
import type { ArtRef, Item } from '../content/types'
import { useStore } from '../lib/store'
import { Stage } from '../scenes/Stage'

/** A moment of each body action that reads well as a still picture. */
const POSTER: Record<string, number> = {
  sit: 1.7, stand: 1.75, jump: 0.72, clap: 0.42, wave: 0.5, handsUp: 1.2, handsDown: 1.6, turn: 1.25, toes: 1.6, stomp: 0.28,
  nod: 0.33, shake: 0.5, run: 0.1, walk: 0.2, hop: 0.4, dance: 0.22, stretch: 1.6, sleep: 3, wake: 1.9, march: 0.15, wiggle: 0.09, freeze: 1,
}
export const useKid = (): AnimalId => useStore().kid

/** Who is drawn for this item, and which rig action shows its meaning. */
export function useActor(art: ArtRef): { id: AnimalId; action?: string } {
  const kid = useKid()
  if (art.k === 'animal') return { id: art.id }
  if (art.k === 'kid') return { id: kid, action: art.action }
  if (art.k === 'part') return { id: kid, action: `touch:${art.part}` }
  if (art.k === 'verb') return { id: kid }
  return { id: 'fox' }
}

type Props = { art: ArtRef; action?: string; actionKey?: number; still?: boolean; className?: string }
/** Small picture of an item: a rigged character, alive unless `still`. */
export function Art({ art, action, actionKey, still, className }: Props) {
  const a = useActor(art)
  const act = action ?? a.action ?? 'idle'
  if (art.k === 'verb') return <VerbArt id={art.id} kid={a.id === 'boy' ? 'boy' : 'girl'} still={still} className={className} />
  if (art.k === 'number') return <svg viewBox="-62 -62 124 124" className={className} aria-hidden><NumberTile n={art.n} /></svg>
  if (art.k === 'prop') return <ThingSvg id={art.id} color={art.color} className={className} />
  if (art.k === 'hands') return <svg viewBox="-80 -76 160 136" className={className} aria-hidden><Hands n={art.n} /></svg>
  // a body part: the companion with that part ringed; a feeling: a close-up of the face
  if (art.k === 'part') return <KidFigure className={className} glow={art.part} zoom={zoomOf(art.part)} action={art.part === 'teeth' ? 'show:teeth' : 'idle'} still={still ? 0.5 : undefined} />
  if (art.k === 'kid' && act.startsWith('feel:')) return <KidFigure className={className} action={act} zoom={act === 'feel:hungry' ? '-58 -202 146 138' : '-66 -192 132 128'} still={still ? 0.5 : undefined} />
  return <Animal id={a.id} action={act} actionKey={actionKey} still={still ? POSTER[act] ?? 0.5 : undefined} className={className} />
}

/** The item on its own habitat stage. */
export function ItemStage({ item, action, actionKey, onTap, k, className = 'stage', custom }: { item: Item; action?: string; actionKey?: number; onTap?: () => void; k?: number; className?: string; custom?: React.ReactNode }) {
  const a = useActor(item.art)
  // an action word plays its own scene; 'idle' holds it on its poster moment
  if (item.art.k === 'verb') return <VerbStage id={item.art.id} kid={a.id === 'boy' ? 'boy' : 'girl'} playing={(action ?? 'go') !== 'idle'} actionKey={actionKey} onTap={onTap} label={item.en} className={className} />
  return <Stage animal={a.id} scene={item.scene} action={action ?? a.action ?? 'idle'} actionKey={actionKey} onTap={onTap} k={k} label={item.en} className={className} custom={custom} />
}
