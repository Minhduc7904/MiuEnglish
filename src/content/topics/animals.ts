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

/** Ids stay the bare animal names so progress saved by earlier versions keeps working. */
export const ANIMALS: Item[] = ROWS.map(([id, vi, scene, action, en, mvi]) => ({
  id, topic: 'animals', en: id, vi, scene,
  art: { k: 'animal', id },
  sentence: `This is ${article(id)} ${id}.`,
  prompt: `Find the ${id}!`,
  clip: { w: `w_${id}`, s: `s_${id}`, n: `n_${id}`, f: `f_${id}`, y: `y_${id}`, vi: `vi_${id}` },
  move: { en, vi: mvi, action, clip: `m_${id}` },
  photo: true,
}))
