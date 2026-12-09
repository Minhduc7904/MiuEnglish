import { ACTIONS } from './topics/actions'
import { ANIMALS } from './topics/animals'
import { BODY, FEELINGS, bodyIds, feelIds } from './topics/body'
import { NUMBERS, numIds } from './topics/numbers'
import type { Activity, ActivityType, Island, Item, Level } from './types'

export const ITEMS: Item[] = [...ACTIONS, ...NUMBERS, ...ANIMALS, ...BODY, ...FEELINGS]
const BY_ID = new Map(ITEMS.map((i) => [i.id, i]))
export const item = (id: string) => BY_ID.get(id)!
export const hasItem = (id: string) => BY_ID.has(id)

const A = (...k: string[]) => k.map((x) => `act_${x}`)
const lv = (island: string, stars: 1 | 2 | 3, newItems: string[], steps: Activity[], newGames: ActivityType[]): Level => ({ id: `${island}-${stars}`, stars, newItems, steps, newGames })
const soon = (island: string): Level[] => ([1, 2, 3] as const).map((s) => ({ id: `${island}-${s}`, stars: s, newItems: [], steps: [], newGames: [], soon: true }))

/* Miu does not enjoy the card-flipping game (`match`), so no level uses it; she likes `balloonPop` and number `find` (docs/miu.md). */
/* 3 stars = 3 difficulty levels. Each level brings new words and at least one new game. */
export const ISLANDS: Island[] = [
  {
    id: 'move', title: 'Move Your Body', vi: 'Vận động cơ thể', tone: 'coral', host: { k: 'kid', action: 'wave' }, scene: 'playground', music: 'move',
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
    id: 'numbers', title: 'Numbers', vi: 'Số đếm', tone: 'sky', host: { k: 'prop', id: 'blocks' }, scene: 'meadow', music: 'numbers',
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
    id: 'animals', title: 'Animals', vi: 'Các bạn thú', tone: 'green', host: { k: 'animal', id: 'cat' }, scene: 'farm', music: 'animals',
    levels: [
      lv('animals', 1, ['cat', 'dog', 'duck', 'cow', 'pig'], [{ type: 'learn' }, { type: 'find' }, { type: 'copyMe', n: 3 }, { type: 'balloonPop', n: 5 }], ['find', 'copyMe', 'balloonPop']),
      lv('animals', 2, ['bird', 'fish', 'frog', 'monkey', 'lion', 'elephant'], [{ type: 'learn' }, { type: 'find' }, { type: 'copyMe', n: 3 }, { type: 'balloonPop', from: 'mix', n: 6 }], ['find', 'balloonPop']),
      { id: 'animals-3', stars: 3, newItems: [], steps: [], newGames: [], soon: true },
    ],
  },
  {
    id: 'body', title: 'My Body', vi: 'Cơ thể và cảm xúc', tone: 'pink', host: { k: 'kid', action: 'feel:happy' }, scene: 'playground', music: 'body',
    levels: [
      lv('body', 1, bodyIds('head', 'hair', 'eyes', 'ears', 'nose', 'mouth'),
        [{ type: 'learn' }, { type: 'whereIs' }, { type: 'copyMe', n: 4 }], ['whereIs', 'copyMe']),
      lv('body', 2, bodyIds('face', 'teeth', 'neck', 'shoulders', 'arms', 'hands', 'fingers', 'tummy'),
        [{ type: 'learn' }, { type: 'whereIs', from: 'mix', n: 6 }, { type: 'song', song: 'hskt' }, { type: 'howMany', set: 'body' }], ['song', 'howMany']),
      lv('body', 3, [...bodyIds('legs', 'knees', 'feet', 'toes'), ...feelIds],
        [{ type: 'learn' }, { type: 'howFeel', n: 6 }, { type: 'build' }, { type: 'whereIs', from: 'mix', n: 6 }], ['howFeel', 'build']),
    ],
  },
  { id: 'colors', title: 'Colors', vi: 'Màu sắc', tone: 'violet', host: { k: 'prop', id: 'rainbow' }, scene: 'meadow', music: 'colors', levels: soon('colors'), soon: true },
  { id: 'food', title: 'Yummy Food', vi: 'Đồ ăn ngon', tone: 'gold', host: { k: 'prop', id: 'apple' }, scene: 'farm', music: 'food', levels: soon('food'), soon: true },
  { id: 'toys', title: 'Toys & Shapes', vi: 'Đồ chơi và hình khối', tone: 'teal', host: { k: 'prop', id: 'ball' }, scene: 'meadow', music: 'toys', levels: soon('toys'), soon: true },
  { id: 'weather', title: 'Weather & Clothes', vi: 'Thời tiết và quần áo', tone: 'sky', host: { k: 'prop', id: 'suncloud' }, scene: 'meadow', music: 'weather', levels: soon('weather'), soon: true },
  {
    id: 'review', title: 'Treasure Review', vi: 'Ôn tập kho báu', tone: 'violet', host: { k: 'prop', id: 'chest' }, scene: 'meadow', music: 'review',
    levels: [
      lv('review', 1, [], [{ type: 'find', from: 'mix', n: 6 }, { type: 'balloonPop', from: 'mix', n: 6 }], ['find', 'balloonPop']),
      { id: 'review-2', stars: 2, newItems: [], steps: [], newGames: [], soon: true },
      { id: 'review-3', stars: 3, newItems: [], steps: [], newGames: [], soon: true },
    ],
  },
]

export const LEVELS: Level[] = ISLANDS.flatMap((i) => i.levels)
export const islandOf = (levelId: string) => ISLANDS.find((i) => i.levels.some((l) => l.id === levelId))!
export const level = (id: string) => LEVELS.find((l) => l.id === id)!
/** words of this island taught on earlier levels */
export const earlier = (l: Level) => islandOf(l.id).levels.filter((x) => x.stars < l.stars).flatMap((x) => x.newItems)
/** every word that can currently be learned */
export const TEACHABLE = ISLANDS.flatMap((i) => i.levels.flatMap((l) => l.newItems.map((id) => ({ island: i, id }))))
