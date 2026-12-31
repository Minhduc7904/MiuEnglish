import { ACTIONS } from './topics/actions'
import { ANIMALS, ANIMALS3 } from './topics/animals'
import { COLORS, colIds } from './topics/colors'
import { FOOD, foodIds } from './topics/food'
import { PLACES, SHAPES, TOYS, placeIds, shapeIds, toyIds } from './topics/toys'
import { CLOTHES, WEATHER, cloIds, wxIds } from './topics/weather'
import { BODY, FEELINGS, bodyIds, feelIds } from './topics/body'
import { NUMBERS, numIds } from './topics/numbers'
import { VERB_ITEMS, verbIds, verbs2Ids } from './topics/verbs'
import { MANNERS, sayIds } from './topics/noodle'
import { BIG_ISLANDS, BIG_ITEMS } from './big'
import type { Activity, ActivityType, Island, Item, Level } from './types'

export const ITEMS: Item[] = [...ACTIONS, ...NUMBERS, ...ANIMALS, ...BODY, ...FEELINGS, ...COLORS, ...FOOD, ...TOYS, ...SHAPES, ...PLACES, ...WEATHER, ...CLOTHES, ...VERB_ITEMS, ...MANNERS, ...BIG_ITEMS]
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]))
export const item = (id: string) => BY_ID.get(id)!
export const hasItem = (id: string) => BY_ID.has(id)

const A = (...k: string[]) => k.map((x) => `act_${x}`)
const lv = (island: string, stars: 1 | 2 | 3, newItems: string[], steps: Activity[], newGames: ActivityType[]): Level => ({ id: `${island}-${stars}`, stars, newItems, steps, newGames })

/* Miu does not enjoy the card-flipping game (`match`) nor the catching game (removed), so no level uses them; she likes `balloonPop` and number `find` (docs/miu.md). */
/* 3 stars = 3 levels. The first ten islands: each level brings new words and at least one new game.
   Islands added from 2026-12-18 on (Miu's rule): ONE fixed set of words for the whole island; its three levels practise
   the same words and differ only in their games (`same()`). A big topic becomes several small islands. */
/** an island of the new kind: the same words on all three levels, a different set of games on each */
const same = (island: string, words: string[], games: [Activity[], Activity[], Activity[]]): Level[] =>
  games.map((steps, k) => lv(island, (k + 1) as 1 | 2 | 3, words, steps, steps.map((x) => x.type)))
/* "Learn Verbs 2" (thirty flashcards): three islands of ten words, each learned with its part of the video */
const verbs2 = (island: string, group: 0 | 1 | 2) => same(island, verbs2Ids(group), [
  [{ type: 'flashcards' }, { type: 'find', n: 6 }, { type: 'balloonPop', n: 6 }],
  [{ type: 'peekaboo', n: 6 }, { type: 'copyMe', n: 4 }, { type: 'whatDoing', n: 6 }],
  [{ type: 'readPick', n: 6 }, { type: 'bingo' }, { type: 'quickfire', n: 10 }],
])
/* The video islands (2026-12-30, Miu: an island of more than ten words is too much): three to six words taken from one
   Noodle & Pals video, the same words on all three levels, and the video itself as the last step of the island.
   They come first on the map; the older islands stay open as they were (store.levelOpen). */
const MEET: Activity[] = [{ type: 'learn' }, { type: 'find' }, { type: 'balloonPop', n: 4 }]
const NOODLE: Island[] = [
  {
    id: 'fruit', title: 'Fruit Stand', tone: 'green', host: { k: 'prop', id: 'food_watermelon' }, scene: 'farm', music: 'food',
    levels: same('fruit', foodIds('apple', 'banana', 'grapes', 'watermelon'), [
      MEET,
      [{ type: 'peekaboo', n: 4 }, { type: 'shop', n: 4 }, { type: 'juice', n: 3 }],
      [{ type: 'juice', n: 3, hard: true }, { type: 'shop', n: 4, hard: true }, { type: 'cinema', video: 'fruit' }],
    ]),
  },
  {
    id: 'lunch', title: 'Lunch Time', tone: 'gold', host: { k: 'prop', id: 'food_pizza' }, scene: 'farm', music: 'food',
    levels: same('lunch', foodIds('rice', 'egg', 'cheese', 'pizza'), [
      MEET,
      [{ type: 'tongs', n: 2 }, { type: 'shop', n: 4 }, { type: 'waiter', n: 2 }],
      [{ type: 'readPick', n: 4 }, { type: 'shop', n: 4, hard: true }, { type: 'cinema', video: 'lunch' }],
    ]),
  },
  {
    id: 'here', title: 'Here You Are', tone: 'pink', host: { k: 'prop', id: 'gift' }, scene: 'playground', music: 'toys',
    levels: same('here', sayIds, [
      [{ type: 'learn' }, { type: 'find', n: 3 }, { type: 'givePresent', n: 2 }],
      [{ type: 'givePresent', n: 4 }, { type: 'balloonPop', n: 3 }, { type: 'peekaboo', n: 3 }],
      [{ type: 'givePresent', n: 4, hard: true }, { type: 'shop', n: 4 }, { type: 'cinema', video: 'here' }],
    ]),
  },
]
/** the first island of the older chain: it never waits for the video islands in front of it */
export const OLD_FIRST = 'move'
export const ISLANDS: Island[] = [
  ...NOODLE,
  ...BIG_ISLANDS,
  {
    id: 'move', title: 'Move Your Body', tone: 'coral', host: { k: 'kid', action: 'wave' }, scene: 'playground', music: 'move',
    levels: [
      lv('move', 1, A('stand', 'sit', 'jump', 'clap', 'wave', 'up', 'down'),
        [{ type: 'learn' }, { type: 'find', n: 5 }, { type: 'copyMe', n: 4 }], ['find', 'copyMe']),
      lv('move', 2, A('turn', 'toes', 'stomp', 'nod', 'shake', 'run', 'walk'),
        [{ type: 'learn' }, { type: 'simonSays' }, { type: 'rhythm' }, { type: 'find', from: 'mix', n: 6 }, { type: 'song', song: 'walking' }], ['simonSays', 'rhythm', 'song']),
      lv('move', 3, A('hop', 'dance', 'stretch', 'sleep', 'wake', 'march', 'wiggle', 'freeze'),
        [{ type: 'learn' }, { type: 'whatDoing', from: 'mix', n: 5 }, { type: 'freezeDance' }, { type: 'song', song: 'happy' }], ['whatDoing', 'freezeDance', 'song']),
    ],
  },
  {
    id: 'numbers', title: 'Numbers', tone: 'sky', host: { k: 'prop', id: 'blocks' }, scene: 'meadow', music: 'numbers',
    levels: [
      lv('numbers', 1, numIds(1, 5),
        [{ type: 'learn' }, { type: 'howMany', n: 5 }, { type: 'find', n: 5 }, { type: 'balloonPop', n: 5 }], ['howMany', 'find', 'balloonPop']),
      lv('numbers', 2, numIds(6, 10),
        [{ type: 'learn' }, { type: 'find', as: 'hands', from: 'mix', n: 5 }, { type: 'balloonPop', from: 'mix', n: 6 }, { type: 'connectDots' }, { type: 'song', song: 'monkeys' }], ['balloonPop', 'connectDots', 'song']),
      lv('numbers', 3, numIds(11, 20),
        [{ type: 'learn' }, { type: 'follow' }, { type: 'whichMore' }, { type: 'howOld' }, { type: 'rhythm' }], ['follow', 'whichMore', 'howOld']),
    ],
  },
  {
    id: 'animals', title: 'Animals', tone: 'green', host: { k: 'animal', id: 'cat' }, scene: 'farm', music: 'animals',
    levels: [
      lv('animals', 1, ['cat', 'dog', 'duck', 'cow', 'pig'], [{ type: 'learn' }, { type: 'find' }, { type: 'copyMe', n: 3 }, { type: 'balloonPop', n: 5 }], ['find', 'copyMe', 'balloonPop']),
      lv('animals', 2, ['bird', 'fish', 'frog', 'monkey', 'lion', 'elephant'], [{ type: 'learn' }, { type: 'find' }, { type: 'copyMe', n: 3 }, { type: 'peekaboo', n: 5 }, { type: 'balloonPop', from: 'mix', n: 6 }], ['peekaboo', 'balloonPop']),
      lv('animals', 3, ANIMALS3, [{ type: 'learn' }, { type: 'peekaboo', n: 6 }, { type: 'sort', set: 'home', n: 6 }, { type: 'puzzle', n: 3 }, { type: 'song', song: 'macdonald' }], ['sort', 'puzzle', 'song']),
    ],
  },
  {
    id: 'body', title: 'My Body', tone: 'pink', host: { k: 'kid', action: 'feel:happy' }, scene: 'playground', music: 'body',
    levels: [
      lv('body', 1, bodyIds('head', 'hair', 'eyes', 'ears', 'nose', 'mouth'),
        [{ type: 'learn' }, { type: 'whereIs' }, { type: 'copyMe', n: 4 }], ['whereIs', 'copyMe']),
      lv('body', 2, bodyIds('face', 'teeth', 'neck', 'shoulders', 'arms', 'hands', 'fingers', 'tummy'),
        [{ type: 'learn' }, { type: 'whereIs', from: 'mix', n: 6 }, { type: 'song', song: 'hskt' }, { type: 'howMany', set: 'body' }], ['song', 'howMany']),
      lv('body', 3, [...bodyIds('legs', 'knees', 'feet', 'toes'), ...feelIds],
        [{ type: 'learn' }, { type: 'howFeel', n: 6 }, { type: 'build' }, { type: 'whereIs', from: 'mix', n: 6 }], ['howFeel', 'build']),
    ],
  },
  {
    id: 'colors', title: 'Colors', tone: 'violet', host: { k: 'prop', id: 'rainbow' }, scene: 'meadow', music: 'colors',
    levels: [
      lv('colors', 1, colIds('red', 'blue', 'yellow', 'green'),
        [{ type: 'learn' }, { type: 'find' }, { type: 'balloonPop', n: 5 }, { type: 'paint', n: 4 }], ['find', 'balloonPop', 'paint']),
      lv('colors', 2, colIds('orange', 'purple', 'pink', 'brown'),
        [{ type: 'learn' }, { type: 'train', n: 4 }, { type: 'whatColor', n: 5 }, { type: 'balloonPop', from: 'mix', n: 6 }, { type: 'song', song: 'colors' }], ['train', 'whatColor', 'song']),
      lv('colors', 3, colIds('black', 'white', 'grey'),
        [{ type: 'learn' }, { type: 'mixColor' }, { type: 'sort', set: 'color', n: 6 }, { type: 'readPick', from: 'all', n: 5 }, { type: 'find', from: 'mix', n: 6 }], ['mixColor', 'sort', 'readPick']),
    ],
  },
  {
    id: 'food', title: 'Yummy Food', tone: 'gold', host: { k: 'prop', id: 'apple' }, scene: 'farm', music: 'food',
    levels: [
      lv('food', 1, foodIds('apple', 'banana', 'orange', 'grapes', 'carrot'),
        [{ type: 'learn' }, { type: 'feed', n: 5 }, { type: 'howMany', set: 'food', n: 4 }, { type: 'balloonPop', n: 5 }], ['feed', 'howMany', 'balloonPop']),
      lv('food', 2, foodIds('bread', 'egg', 'milk', 'juice', 'rice', 'watermelon'),
        [{ type: 'learn' }, { type: 'train', n: 4 }, { type: 'find', from: 'mix', n: 6 }, { type: 'feed', from: 'mix', n: 6 }, { type: 'song', song: 'food' }], ['train', 'song']),
      lv('food', 3, foodIds('cake', 'icecream', 'pizza'),
        [{ type: 'learn' }, { type: 'bingo', from: 'all' }, { type: 'readPick', from: 'all', n: 5 }, { type: 'balloonPop', from: 'mix', n: 6 }], ['bingo', 'readPick']),
    ],
  },
  {
    id: 'toys', title: 'Toys & Shapes', tone: 'teal', host: { k: 'prop', id: 'ball' }, scene: 'playground', music: 'toys',
    levels: [
      lv('toys', 1, toyIds('ball', 'doll', 'teddy', 'car', 'kite'),
        [{ type: 'learn' }, { type: 'find' }, { type: 'peekaboo', n: 5 }, { type: 'balloonPop', n: 5 }], ['find', 'peekaboo', 'balloonPop']),
      lv('toys', 2, shapeIds,
        [{ type: 'learn' }, { type: 'shapeSorter', n: 6 }, { type: 'train', n: 4 }, { type: 'find', from: 'mix', n: 6 }, { type: 'song', song: 'shapes' }], ['shapeSorter', 'train', 'song']),
      lv('toys', 3, [...toyIds('train', 'robot', 'blocks', 'puzzle', 'balloon'), ...placeIds],
        [{ type: 'learn' }, { type: 'hideSeek', n: 6 }, { type: 'puzzle', n: 3 }, { type: 'readPick', from: 'all', n: 5 }], ['hideSeek', 'puzzle', 'readPick']),
    ],
  },
  {
    id: 'weather', title: 'Weather & Clothes', tone: 'sky', host: { k: 'prop', id: 'suncloud' }, scene: 'meadow', music: 'weather',
    levels: [
      lv('weather', 1, wxIds('sunny', 'rainy', 'windy', 'snowy'),
        [{ type: 'learn' }, { type: 'weatherWheel', n: 4 }, { type: 'find' }, { type: 'song', song: 'weather' }], ['weatherWheel', 'find', 'song']),
      lv('weather', 2, cloIds('hat', 'coat', 'tshirt', 'shorts', 'shoes', 'socks'),
        [{ type: 'learn' }, { type: 'dressUp', n: 6 }, { type: 'balloonPop', n: 5 }, { type: 'find', from: 'mix', n: 6 }], ['dressUp', 'balloonPop']),
      lv('weather', 3, [...cloIds('dress', 'boots', 'umbrella', 'scarf'), ...wxIds('cloudy', 'hot', 'cold')],
        [{ type: 'learn' }, { type: 'dressUp', set: 'weather', n: 5 }, { type: 'sort', set: 'wear', n: 6 }, { type: 'readPick', from: 'all', n: 5 }, { type: 'song', song: 'rain' }], ['dressUp', 'sort', 'readPick']),
    ],
  },
  {
    // learned with talking flashcards: the video's sound, the app's own animated scenes
    id: 'verbs', title: 'Action Words', tone: 'lemon', host: { k: 'verb', id: 'bike' }, scene: 'playground', music: 'verbs',
    levels: [
      lv('verbs', 1, verbIds(0, 10),
        [{ type: 'flashcards' }, { type: 'find', n: 6 }, { type: 'copyMe', n: 4 }, { type: 'balloonPop', n: 6 }], ['flashcards', 'find', 'copyMe', 'balloonPop']),
      lv('verbs', 2, verbIds(10, 17),
        [{ type: 'flashcards' }, { type: 'peekaboo', n: 5 }, { type: 'whatDoing', from: 'mix', n: 5 }, { type: 'balloonPop', from: 'mix', n: 6 }], ['peekaboo', 'whatDoing']),
      lv('verbs', 3, verbIds(17, 24),
        [{ type: 'flashcards' }, { type: 'readPick', from: 'all', n: 5 }, { type: 'bingo', from: 'all' }, { type: 'find', from: 'mix', n: 6 }], ['readPick', 'bingo']),
    ],
  },
  { id: 'verbs2a', title: 'Run & Play', tone: 'coral', host: { k: 'verb', id: 'piano' }, scene: 'playground', music: 'verbs', levels: verbs2('verbs2a', 0) },
  { id: 'verbs2b', title: 'Play & Ride', tone: 'teal', host: { k: 'verb', id: 'guitar' }, scene: 'playground', music: 'verbs', levels: verbs2('verbs2b', 1) },
  { id: 'verbs2c', title: 'My Day', tone: 'pink', host: { k: 'verb', id: 'pizza' }, scene: 'playground', music: 'verbs', levels: verbs2('verbs2c', 2) },
  {
    id: 'review', title: 'Treasure Review', tone: 'violet', host: { k: 'prop', id: 'chest' }, scene: 'meadow', music: 'review',
    levels: [
      lv('review', 1, [], [{ type: 'find', from: 'mix', n: 6 }, { type: 'balloonPop', from: 'mix', n: 6 }], ['find', 'balloonPop']),
      lv('review', 2, [], [{ type: 'bingo' }, { type: 'oddOne', n: 5 }, { type: 'balloonPop', from: 'mix', n: 6 }], ['bingo', 'oddOne']),
      lv('review', 3, [], [{ type: 'quickfire' }, { type: 'yesNo', n: 6 }, { type: 'readPick', n: 5 }], ['quickfire', 'yesNo', 'readPick']),
    ],
  },
]

export const LEVELS: Level[] = ISLANDS.flatMap((i) => i.levels)
export const islandOf = (levelId: string) => ISLANDS.find((i) => i.levels.some((l) => l.id === levelId))!
export const level = (id: string) => LEVELS.find((l) => l.id === id)!
/** words of this island taught on earlier levels (an island of the new kind has none: every level has all its words) */
export const earlier = (l: Level) => [...new Set(islandOf(l.id).levels.filter((x) => x.stars < l.stars).flatMap((x) => x.newItems))].filter((id) => !l.newItems.includes(id))
/** every word that can currently be learned, once each, under the first island that teaches it */
export const TEACHABLE = (() => {
  const seen = new Set<string>()
  return ISLANDS.flatMap((i) => i.levels.flatMap((l) => l.newItems.filter((id) => !seen.has(id) && seen.add(id)).map((id) => ({ island: i, id }))))
})()
/** the island's words, once each, with the level that first brings them */
export const wordsOf = (i: Island) => {
  const seen = new Set<string>()
  return i.levels.flatMap((l) => l.newItems.filter((id) => !seen.has(id) && seen.add(id)).map((id) => ({ id, stars: l.stars })))
}
/** true for a level that practises the island's words again with other games (the islands with one fixed set of words) */
export const sameWords = (l: Level) => l.stars > 1 && earlier(l).length === 0 && l.newItems.length > 0 && islandOf(l.id).levels[0].newItems.length === l.newItems.length
