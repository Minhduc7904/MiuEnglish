import { foodIds } from '../topics/food'
import type { Island, Item } from '../types'
import { type Voice, foxy, howTo, part, teach, word } from './kit'

/* Sweet Bakery: the candy shop (video "Give Me Something Good To Eat"), the cake shop (video "Pat-A-Cake"), in the kitchen. */
export const BAKERY_ITEMS: Item[] = [
  word('kitchen', 'cook_mix', 'mix', { prompt: 'Mix!', sentence: 'Mix it up.' }),
  word('kitchen', 'cook_roll', 'roll', { prompt: 'Roll!', sentence: 'Roll it.' }),
  word('kitchen', 'cook_pat', 'pat', { prompt: 'Pat!', sentence: 'Pat it.' }),
  word('kitchen', 'cook_bake', 'bake', { prompt: 'Bake!', sentence: 'Bake the cake.' }),
]
/** what goes on top in the "decorate" game */
export type Topping = { art: string; put: string; w: string; en: string; a: string }
const top = (art: string, name: string, a: string, w = `w_food_${name}`): Topping => ({ art, put: `bk_put_${name}`, w, en: name, a })
export const TOPPINGS: Topping[] = [
  top('food_cookie', 'cookie', 'a cookie'), top('food_candy', 'candy', 'a candy'), top('food_chocolate', 'chocolate', 'some chocolate'), top('food_lollipop', 'lollipop', 'a lollipop'),
  top('bk_strawberry', 'strawberry', 'a strawberry'), top('bk_cherry', 'cherry', 'a cherry', 'bk_w_cherry'), top('bk_candle', 'candle', 'a candle', 'bk_w_candle'),
]
export const BAKERY_LINES: Voice[] = [
  howTo('flashlight', 'It is dark in here! Move the light with your finger. Listen, then find the sweet.'),
  howTo('claw', 'This is the candy claw! Listen to me. Move the claw, then press the big button.'),
  howTo('decorate', "Let's decorate! Listen, and pick the right one."),
  howTo('bakeCake', "Let's bake a cake! Listen to me. Then pick the right thing."),
  howTo('bk_mix', 'Stir, stir, stir! Round and round.'),
  howTo('bk_roll', 'Roll it! Left and right.'),
  howTo('bk_pat', 'Pat, pat, pat! Tap the dough.'),
  howTo('bk_bake', 'Now put it in the oven!'),
  ...TOPPINGS.map((t) => foxy(t.put, `Put ${t.a} on top!`, '-10%')),
  teach('bk_w_cherry', 'Cherry.', '-22%'), teach('bk_w_candle', 'Candle.', '-22%'),
  foxy('bk_cream', 'Now squeeze the cream! Press and hold.', '-10%'),
  foxy('bk_got', 'You got it!'),
  teach('bk_ding', 'Ding! The cake is ready!', '-10%'),
  teach('bk_pretty', 'Wow! It looks yummy!', '-10%'),
]
export const bakery: Island = {
  id: 'bakery', title: 'Sweet Bakery', tone: 'pink', host: { k: 'prop', id: 'food_cupcake' }, scene: 'playground', music: 'food',
  levels: [
    part('bakery', 1, foodIds('cookie', 'chocolate', 'candy', 'lollipop'), { find: 'candy', pop: 'gift' },
      [{ type: 'learn' }, { type: 'find' }, { type: 'flashlight' }, { type: 'claw' }, { type: 'cinema', video: 'bakery1' }]),
    part('bakery', 2, foodIds('cake', 'donut', 'cupcake', 'pie'), { find: 'cakeshop', pop: 'hotair' },
      [{ type: 'learn' }, { type: 'balloonPop', n: 4 }, { type: 'decorate' }, { type: 'shop', from: 'mix', n: 4, hard: true }, { type: 'cinema', video: 'bakery2' }]),
    part('bakery', 3, ['cook_mix', 'cook_roll', 'cook_pat', 'cook_bake'], { find: 'kitchen', pop: 'bubble' },
      [{ type: 'learn' }, { type: 'find' }, { type: 'bakeCake' }, { type: 'waiter', from: 'all', n: 2 }, { type: 'readPick', from: 'all', n: 6 }]),
  ],
}
