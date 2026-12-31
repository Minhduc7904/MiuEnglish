import { FOOD, foodIds } from '../topics/food'
import type { Island, Item } from '../types'
import { type Voice, foxy, howTo, part, teach } from './kit'

/* Market Day: the supermarket (video "Our Shopping List"), the orchard (video "10 Apples On My Head"), the vegetable stand. */
export const MARKET_ITEMS: Item[] = [] // all its words are food (topics/food.ts)
export const MARKET_WORDS = ['milk', 'bread', 'butter', 'jam', 'orange', 'peach', 'lemon', 'strawberry', 'carrot', 'tomato', 'corn', 'potato']
/** the ones that can be counted on the fruit scale ("Three lemons!" = num_3 + mk_pl_lemon) */
export const MARKET_COUNT = ['orange', 'peach', 'lemon', 'strawberry', 'carrot', 'tomato', 'potato']
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
const food = (x: string) => FOOD.find((f) => f.id === `food_${x}`)!
export const MARKET_LINES: Voice[] = [
  howTo('shoplist', "Let's go shopping! Push the cart to the shelves. Listen, then put the right thing in the cart."),
  howTo('checkout', 'You are the cashier! Drag each thing over the scanner. Beep!'),
  howTo('checkout_bag', 'Now listen to your friend. Put the right thing in the bag.'),
  howTo('scale', 'Listen! How many? Which fruit? Put them on the scale.'),
  howTo('scale_many', 'Too many! Tap one to take it off.'),
  howTo('stack', "Listen! Then put the right thing on your friend's head."),
  howTo('garden', 'This is your garden! Put a seed in each hole.'),
  howTo('garden_water', 'Now hold the watering can. Water, water, water!'),
  howTo('garden_pull', 'Wow, they grew! Listen, then pull up the right one.'),
  foxy('mk_whoa', 'Whoa! They all fall down!'),
  foxy('mk_alldone', 'We got everything. Great shopping!'),
  ...MARKET_WORDS.flatMap((x) => [
    foxy(`mk_get_${x}`, `${cap(food(x).en)}, please!`, '-10%'),
    foxy(`mk_check_${x}`, `${cap(food(x).en)}, check!`, '-8%'),
    foxy(`mk_head_${x}`, `Put the ${food(x).en} on my head!`, '-10%'),
  ]),
  ...MARKET_COUNT.map((x) => teach(`mk_pl_${x}`, `${cap(food(x).plural!)}!`, '-18%')),
]
/** the island's own line about a word (mk_get_, mk_check_, mk_head_); a word from elsewhere is just named */
export const mkClip = (kind: 'get' | 'check' | 'head', o: Item) => (MARKET_WORDS.includes(o.id.slice(5)) && o.id.startsWith('food_') ? `mk_${kind}_${o.id.slice(5)}` : o.clip.w)
export const market: Island = {
  id: 'market', title: 'Market Day', tone: 'teal', host: { k: 'prop', id: 'food_bread' }, scene: 'farm', music: 'food',
  levels: [
    part('market', 1, foodIds('milk', 'bread', 'butter', 'jam'), { find: 'market', pop: 'hotair' },
      [{ type: 'learn' }, { type: 'find' }, { type: 'shopList' }, { type: 'checkout' }, { type: 'cinema', video: 'market1' }]),
    part('market', 2, foodIds('orange', 'peach', 'lemon', 'strawberry'), { find: 'orchard', pop: 'bubble' },
      [{ type: 'learn' }, { type: 'balloonPop', n: 4 }, { type: 'stackHead', from: 'mix' }, { type: 'scale' }, { type: 'cinema', video: 'market2' }]),
    part('market', 3, foodIds('carrot', 'tomato', 'corn', 'potato'), { find: 'veg', pop: 'balloon' },
      [{ type: 'learn' }, { type: 'garden' }, { type: 'shop', from: 'all', n: 4, hard: true }, { type: 'readPick', from: 'all', n: 6 }, { type: 'balloonPop', from: 'all', n: 6 }]),
  ],
}
