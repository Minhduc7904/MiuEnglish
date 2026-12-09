import type { AnimalId } from '../characters'

export type WordId = Exclude<AnimalId, 'fox'>
export const VI: Record<WordId, string> = {
  cat: 'con mèo', dog: 'con chó', duck: 'con vịt', cow: 'con bò', pig: 'con heo', bird: 'con chim',
  fish: 'con cá', frog: 'con ếch', monkey: 'con khỉ', lion: 'sư tử', elephant: 'con voi',
}
export const ALL_WORDS = Object.keys(VI) as WordId[]

export const article = (w: string) => (/^[aeiou]/.test(w) ? 'an' : 'a')
export const sentence = (w: string) => `This is ${article(w)} ${w}.`

/** Total Physical Response prompts: the child copies the animal's real movement. */
export const MOVES: Record<WordId, { en: string; vi: string }> = {
  cat: { en: 'Walk like a cat!', vi: 'Đi nhẹ nhàng như mèo nào!' },
  dog: { en: 'Run like a dog!', vi: 'Chạy thật nhanh như cún nào!' },
  duck: { en: 'Waddle like a duck!', vi: 'Đi lạch bạch như vịt nào!' },
  cow: { en: 'Walk like a cow!', vi: 'Đi chậm rãi như bò nào!' },
  pig: { en: 'Run like a pig!', vi: 'Chạy lon ton như heo con nào!' },
  bird: { en: 'Fly like a bird!', vi: 'Vẫy tay bay như chim nào!' },
  fish: { en: 'Swim like a fish!', vi: 'Bơi như cá nào!' },
  frog: { en: 'Jump like a frog!', vi: 'Nhảy như ếch nào!' },
  monkey: { en: 'Jump like a monkey!', vi: 'Nhảy nhót như khỉ nào!' },
  lion: { en: 'Roar like a lion!', vi: 'Gầm thật to như sư tử nào!' },
  elephant: { en: 'Stomp like an elephant!', vi: 'Dậm chân như voi nào!' },
}

export type LessonId = 'pets' | 'wild'
export type Lesson = { id: LessonId; title: string; vi: string; words: WordId[]; host: WordId; tone: string }
export const LESSONS: Lesson[] = [
  { id: 'pets', title: 'Pets & Farm', vi: 'Thú cưng và nông trại', words: ['cat', 'dog', 'duck', 'cow', 'pig'], host: 'cat', tone: 'green' },
  { id: 'wild', title: 'Wild Friends', vi: 'Những người bạn hoang dã', words: ['bird', 'fish', 'frog', 'monkey', 'lion', 'elephant'], host: 'lion', tone: 'gold' },
]
export const COMING = [
  { id: 'food', title: 'Yummy Food', icon: 'apple' },
  { id: 'colors', title: 'Colors', icon: 'rainbow' },
  { id: 'toys', title: 'My Toys', icon: 'ball' },
] as const
