import type { Item } from '../types'

/* Food. ★ apple banana orange grapes carrot · ★★ bread egg milk juice rice watermelon · ★★★ cake ice cream pizza */
type Row = [id: string, en: string, plural: string, want: string, color?: string]
const ROWS: Row[] = [
  ['apple', 'apple', 'apples', 'an apple', 'red'], ['banana', 'banana', 'bananas', 'a banana', 'yellow'], ['orange', 'orange', 'oranges', 'an orange', 'orange'],
  ['grapes', 'grapes', 'grapes', 'some grapes', 'purple'], ['carrot', 'carrot', 'carrots', 'a carrot', 'orange'],
  ['bread', 'bread', 'bread', 'some bread', 'brown'], ['egg', 'egg', 'eggs', 'an egg', 'white'], ['milk', 'milk', 'milk', 'some milk', 'white'],
  ['juice', 'juice', 'juice', 'some juice', 'orange'], ['rice', 'rice', 'rice', 'some rice', 'white'], ['watermelon', 'watermelon', 'watermelons', 'some watermelon', 'green'],
  ['cake', 'cake', 'cakes', 'some cake', 'pink'], ['icecream', 'ice cream', 'ice creams', 'some ice cream', 'pink'], ['pizza', 'pizza', 'pizzas', 'some pizza', 'yellow'],
  // Lunch Time island (the video "Are You Hungry? Part 2")
  ['cheese', 'cheese', 'cheese', 'some cheese', 'yellow'],
  // Market Day island
  ['butter', 'butter', 'butter', 'some butter', 'yellow'], ['jam', 'jam', 'jam', 'some jam', 'red'],
  ['peach', 'peach', 'peaches', 'a peach', 'orange'], ['lemon', 'lemon', 'lemons', 'a lemon', 'yellow'], ['strawberry', 'strawberry', 'strawberries', 'a strawberry', 'red'],
  ['tomato', 'tomato', 'tomatoes', 'a tomato', 'red'], ['corn', 'corn', 'corn', 'some corn', 'yellow'], ['potato', 'potato', 'potatoes', 'a potato', 'brown'],
  // Sweet Bakery island
  ['cookie', 'cookie', 'cookies', 'a cookie', 'brown'], ['chocolate', 'chocolate', 'chocolate', 'some chocolate', 'brown'], ['candy', 'candy', 'candy', 'some candy', 'pink'], ['lollipop', 'lollipop', 'lollipops', 'a lollipop', 'red'],
  ['donut', 'donut', 'donuts', 'a donut', 'pink'], ['cupcake', 'cupcake', 'cupcakes', 'a cupcake', 'pink'], ['pie', 'pie', 'pies', 'some pie', 'brown'],
]
export const FOOD: Item[] = ROWS.map(([id, en, plural, want, color]) => ({
  id: `food_${id}`, topic: 'food', en, scene: 'farm', plural, color: color && `col_${color}`,
  art: { k: 'prop', id: `food_${id}` },
  sentence: `I like ${/^an? /.test(want) || id === 'grapes' ? plural : en}.`,
  prompt: `Find the ${en}!`,
  clip: { w: `w_food_${id}`, s: `s_food_${id}`, f: `f_food_${id}` },
  more: { train: `train_food_${id}`, feed: `feed_${id}`, isit: `isit_food_${id}`, want },
}))
export const foodIds = (...f: string[]) => f.map((x) => `food_${x}`)
/** food that can be counted in "How many…?" (clip hm_<plural>) */
export const COUNT_FOOD = ['food_apple', 'food_banana', 'food_orange', 'food_carrot']
