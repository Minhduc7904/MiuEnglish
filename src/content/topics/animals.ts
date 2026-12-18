import type { AnimalId, SceneId } from '../../characters'
import type { Item } from '../types'

export const article = (w: string) => (/^[aeiou]/.test(w) ? 'an' : 'a')

type Row = [id: AnimalId, scene: SceneId, action: string, moveEn: string]
const ROWS: Row[] = [
  ['cat', 'meadow', 'walk', 'Walk like a cat!'],
  ['dog', 'meadow', 'run', 'Run like a dog!'],
  ['duck', 'pond', 'walk', 'Waddle like a duck!'],
  ['cow', 'farm', 'walk', 'Walk like a cow!'],
  ['pig', 'farm', 'run', 'Run like a pig!'],
  ['bird', 'meadow', 'fly', 'Fly like a bird!'],
  ['fish', 'sea', 'swim', 'Swim like a fish!'],
  ['frog', 'pond', 'jump', 'Jump like a frog!'],
  ['monkey', 'jungle', 'jump', 'Jump like a monkey!'],
  ['lion', 'savanna', 'roar', 'Roar like a lion!'],
  ['elephant', 'savanna', 'stomp', 'Stomp like an elephant!'],
]
/* ★★★ (no photo yet). The noise is what the animal "says" when tapped; rabbit and giraffe stay quiet. */
const ROWS3: [...Row, noise?: string][] = [
  ['rabbit', 'meadow', 'jump', 'Hop like a rabbit!'],
  ['horse', 'farm', 'run', 'Gallop like a horse!', 'Neigh!'],
  ['sheep', 'farm', 'walk', 'Walk like a sheep!', 'Baa! Baa!'],
  ['chicken', 'farm', 'walk', 'Walk like a chicken!', 'Cluck, cluck!'],
  ['tiger', 'jungle', 'roar', 'Roar like a tiger!', 'Roar!'],
  ['bear', 'jungle', 'walk', 'Walk like a bear!', 'Grr!'],
  ['mouse', 'meadow', 'run', 'Run like a mouse!', 'Squeak, squeak!'],
  ['giraffe', 'savanna', 'walk', 'Walk tall like a giraffe!'],
]
export const NOISE: Record<string, string> = Object.fromEntries(ROWS3.filter((r) => r[4]).map((r) => [r[0], r[4]!]))
/** where each animal lives, for the sorting game (clip home_<place>); animals that live with people are left out */
const HOME: Record<string, 'farm' | 'jungle' | 'water'> = {
  cow: 'farm', pig: 'farm', horse: 'farm', sheep: 'farm', chicken: 'farm',
  monkey: 'jungle', lion: 'jungle', tiger: 'jungle', elephant: 'jungle', bear: 'jungle',
  fish: 'water', frog: 'water', duck: 'water',
}

/** Ids stay the bare animal names so progress saved by earlier versions keeps working. */
export const ANIMALS: Item[] = [...ROWS.map((r) => [...r, 'old'] as const), ...ROWS3].map(([id, scene, action, en, noise]) => ({
  id, topic: 'animals', en: id, scene, home: HOME[id], plural: id === 'fish' || id === 'sheep' ? id : id === 'mouse' ? 'mice' : `${id}s`,
  art: { k: 'animal', id },
  sentence: `This is ${article(id)} ${id}.`,
  prompt: `Find the ${id}!`,
  clip: { w: `w_${id}`, s: `s_${id}`, n: noise ? `n_${id}` : undefined, f: `f_${id}`, y: `y_${id}` },
  move: { en, action, clip: `m_${id}` },
  photo: noise === 'old',
  more: { isit: `isit_${id}` },
}))
export const ANIMALS3 = ROWS3.map((r) => r[0])
