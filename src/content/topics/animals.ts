import type { AnimalId, SceneId } from '../../characters'
import type { Item } from '../types'

export const article = (w: string) => (/^[aeiou]/.test(w) ? 'an' : 'a')

type Row = [id: AnimalId, vi: string, scene: SceneId, action: string, moveEn: string, moveVi: string]
const ROWS: Row[] = [
  ['cat', 'con mèo', 'meadow', 'walk', 'Walk like a cat!', 'Đi nhẹ nhàng như mèo nào!'],
  ['dog', 'con chó', 'meadow', 'run', 'Run like a dog!', 'Chạy thật nhanh như cún nào!'],
  ['duck', 'con vịt', 'pond', 'walk', 'Waddle like a duck!', 'Đi lạch bạch như vịt nào!'],
  ['cow', 'con bò', 'farm', 'walk', 'Walk like a cow!', 'Đi chậm rãi như bò nào!'],
  ['pig', 'con heo', 'farm', 'run', 'Run like a pig!', 'Chạy lon ton như heo con nào!'],
  ['bird', 'con chim', 'meadow', 'fly', 'Fly like a bird!', 'Vẫy tay bay như chim nào!'],
  ['fish', 'con cá', 'sea', 'swim', 'Swim like a fish!', 'Bơi như cá nào!'],
  ['frog', 'con ếch', 'pond', 'jump', 'Jump like a frog!', 'Nhảy như ếch nào!'],
  ['monkey', 'con khỉ', 'jungle', 'jump', 'Jump like a monkey!', 'Nhảy nhót như khỉ nào!'],
  ['lion', 'sư tử', 'savanna', 'roar', 'Roar like a lion!', 'Gầm thật to như sư tử nào!'],
  ['elephant', 'con voi', 'savanna', 'stomp', 'Stomp like an elephant!', 'Dậm chân như voi nào!'],
]
/* ★★★ (no photo yet). The noise is what the animal "says" when tapped; rabbit and giraffe stay quiet. */
const ROWS3: [...Row, noise?: string][] = [
  ['rabbit', 'con thỏ', 'meadow', 'jump', 'Hop like a rabbit!', 'Nhảy như thỏ nào!'],
  ['horse', 'con ngựa', 'farm', 'run', 'Gallop like a horse!', 'Phi nhanh như ngựa nào!', 'Neigh!'],
  ['sheep', 'con cừu', 'farm', 'walk', 'Walk like a sheep!', 'Đi thong thả như cừu nào!', 'Baa! Baa!'],
  ['chicken', 'con gà', 'farm', 'walk', 'Walk like a chicken!', 'Đi như gà con nào!', 'Cluck, cluck!'],
  ['tiger', 'con hổ', 'jungle', 'roar', 'Roar like a tiger!', 'Gầm thật to như hổ nào!', 'Roar!'],
  ['bear', 'con gấu', 'jungle', 'walk', 'Walk like a bear!', 'Đi lặc lè như gấu nào!', 'Grr!'],
  ['mouse', 'con chuột', 'meadow', 'run', 'Run like a mouse!', 'Chạy thật nhanh như chuột nào!', 'Squeak, squeak!'],
  ['giraffe', 'hươu cao cổ', 'savanna', 'walk', 'Walk tall like a giraffe!', 'Đi thật cao như hươu cao cổ nào!'],
]
export const NOISE: Record<string, string> = Object.fromEntries(ROWS3.filter((r) => r[6]).map((r) => [r[0], r[6]!]))
/** where each animal lives, for the sorting game (clip home_<place>); animals that live with people are left out */
const HOME: Record<string, 'farm' | 'jungle' | 'water'> = {
  cow: 'farm', pig: 'farm', horse: 'farm', sheep: 'farm', chicken: 'farm',
  monkey: 'jungle', lion: 'jungle', tiger: 'jungle', elephant: 'jungle', bear: 'jungle',
  fish: 'water', frog: 'water', duck: 'water',
}

/** Ids stay the bare animal names so progress saved by earlier versions keeps working. */
export const ANIMALS: Item[] = [...ROWS.map((r) => [...r, 'old'] as const), ...ROWS3].map(([id, vi, scene, action, en, mvi, noise]) => ({
  id, topic: 'animals', en: id, vi, scene, home: HOME[id], plural: id === 'fish' || id === 'sheep' ? id : id === 'mouse' ? 'mice' : `${id}s`,
  art: { k: 'animal', id },
  sentence: `This is ${article(id)} ${id}.`,
  prompt: `Find the ${id}!`,
  clip: { w: `w_${id}`, s: `s_${id}`, n: noise ? `n_${id}` : undefined, f: `f_${id}`, y: `y_${id}`, vi: `vi_${id}` },
  move: { en, vi: mvi, action, clip: `m_${id}` },
  photo: noise === 'old',
  more: { isit: `isit_${id}` },
}))
export const ANIMALS3 = ROWS3.map((r) => r[0])
