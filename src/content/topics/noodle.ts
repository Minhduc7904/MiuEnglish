import type { Item } from '../types'

/* The small islands made from the Noodle & Pals videos (2026-12-30): each island takes its few words from one video
   and ends by showing that video. The food words live in topics/food.ts; here are the polite words of
   "Here You Are, Thank You" and the list of the films. */
const SAY: [id: string, en: string][] = [['here', 'Here you are.'], ['thanks', 'Thank you.'], ['welcome', "You're welcome."]]
export const MANNERS: Item[] = SAY.map(([id, en]) => ({
  id: `say_${id}`, topic: 'manners', en, scene: 'playground',
  art: { k: 'prop', id: `say_${id}` },
  prompt: en.replace('.', '!'),
  clip: { w: `w_say_${id}`, f: `f_say_${id}` },
}))
export const sayIds = SAY.map(([id]) => `say_${id}`)

/** the films, served from public/video/<file>.mp4 with <file>.jpg as the still picture */
export const FILMS: Record<string, { file: string; title: string }> = {
  fruit: { file: 'fruit', title: 'Are You Hungry?' },
  lunch: { file: 'lunch', title: 'Are You Hungry? Part 2' },
  here: { file: 'here', title: 'Here You Are, Thank You' },
  market1: { file: 'market1', title: 'Our Shopping List' },
  market2: { file: 'market2', title: '10 Apples On My Head' },
  bakery1: { file: 'bakery1', title: 'Give Me Something Good To Eat' },
  bakery2: { file: 'bakery2', title: 'Pat-A-Cake' },
  clean: { file: 'clean', title: 'The Hand Washing Song' },
  senses: { file: 'senses', title: 'Five Senses' },
  jobs: { file: 'jobs', title: 'Who Took The Cookie?' },
}

/** what the shop sells when the level has no food words of its own: the food of the Fruit Stand and Lunch Time islands */
export const SHOP_FOOD = ['food_apple', 'food_banana', 'food_grapes', 'food_watermelon', 'food_rice', 'food_egg', 'food_cheese', 'food_pizza']
