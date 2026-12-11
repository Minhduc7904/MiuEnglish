import type { Item } from '../types'

/* Food. ★ apple banana orange grapes carrot · ★★ bread egg milk juice rice watermelon · ★★★ cake ice cream pizza */
type Row = [id: string, en: string, vi: string, plural: string, want: string, color?: string]
const ROWS: Row[] = [
  ['apple', 'apple', 'quả táo', 'apples', 'an apple', 'red'], ['banana', 'banana', 'quả chuối', 'bananas', 'a banana', 'yellow'], ['orange', 'orange', 'quả cam', 'oranges', 'an orange', 'orange'],
  ['grapes', 'grapes', 'chùm nho', 'grapes', 'some grapes', 'purple'], ['carrot', 'carrot', 'củ cà rốt', 'carrots', 'a carrot', 'orange'],
  ['bread', 'bread', 'bánh mì', 'bread', 'some bread', 'brown'], ['egg', 'egg', 'quả trứng', 'eggs', 'an egg', 'white'], ['milk', 'milk', 'sữa', 'milk', 'some milk', 'white'],
  ['juice', 'juice', 'nước ép', 'juice', 'some juice', 'orange'], ['rice', 'rice', 'cơm', 'rice', 'some rice', 'white'], ['watermelon', 'watermelon', 'dưa hấu', 'watermelons', 'some watermelon', 'green'],
  ['cake', 'cake', 'bánh kem', 'cakes', 'some cake', 'pink'], ['icecream', 'ice cream', 'kem', 'ice creams', 'some ice cream', 'pink'], ['pizza', 'pizza', 'bánh pizza', 'pizzas', 'some pizza', 'yellow'],
]
export const FOOD: Item[] = ROWS.map(([id, en, vi, plural, want, color]) => ({
  id: `food_${id}`, topic: 'food', en, vi, scene: 'farm', plural, color: color && `col_${color}`,
  art: { k: 'prop', id: `food_${id}` },
  sentence: `I like ${/^an? /.test(want) || id === 'grapes' ? plural : en}.`,
  prompt: `Find the ${en}!`,
  clip: { w: `w_food_${id}`, s: `s_food_${id}`, f: `f_food_${id}`, vi: `vi_food_${id}` },
  more: { catch: `catch_food_${id}`, feed: `feed_${id}`, isit: `isit_food_${id}`, want },
}))
export const foodIds = (...f: string[]) => f.map((x) => `food_${x}`)
/** food that can be counted in "How many…?" (clip hm_<plural>) */
export const COUNT_FOOD = ['food_apple', 'food_banana', 'food_orange', 'food_carrot']
