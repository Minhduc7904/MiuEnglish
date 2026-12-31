import type { AnimalId, SceneId } from '../characters'

/* Content engine: every lesson is built from data, so new topics need no new screens. */
export type TopicId = 'animals' | 'actions' | 'numbers' | 'body' | 'feelings' | 'colors' | 'food' | 'toys' | 'shapes' | 'places' | 'weather' | 'clothes' | 'verbs' | 'manners' | 'kitchen' | 'clean' | 'senses' | 'jobs' | 'vehicles'
export type ArtRef =
  | { k: 'animal'; id: AnimalId }
  /** the child's companion (boy or girl, chosen by parents) performing a rig action */
  | { k: 'kid'; action: string }
  /** a clay thing from characters/things (food, toy, shape, paint splat…), optionally tinted */
  | { k: 'prop'; id: string; color?: string }
  | { k: 'number'; n: number }
  /** hands showing n fingers */
  | { k: 'hands'; n: number }
  /** the companion touching one of its body parts */
  | { k: 'part'; part: string }
  /** an action word: the companion in its own little animated scene (characters/verbs) */
  | { k: 'verb'; id: string }

export type Item = {
  id: string
  topic: TopicId
  /** the word or command as shown on screen */
  en: string
  art: ArtRef
  scene: SceneId
  /** model sentence, e.g. "This is a cat." */
  sentence?: string
  /** listening prompt, e.g. "Find the cat!" */
  prompt: string
  /** pre-recorded clips: word, sentence, noise, find prompt, praise */
  clip: { w: string; s?: string; n?: string; f: string; y?: string }
  /** Total Physical Response: the movement the child copies */
  move?: { en: string; action: string; clip: string }
  /** numbers: the value */
  n?: number
  /** "-ing" phrase for "What is he doing?" */
  ing?: string
  photo?: boolean
  /** plural used in "How many…?" */
  plural?: string
  /** colours: the paint itself; things: the id of the colour they are sorted under (col_red) */
  color?: string
  /** animals: where it lives (sort game) */
  home?: 'farm' | 'jungle' | 'water'
  /** clothes: the weather they are worn in (sort and dress-up games) */
  wear?: 'hot' | 'cold'
  /** more clips by role: train, feed, paint, puton, isit… */
  more?: Record<string, string>
}

export type ActivityType =
  | 'learn' | 'find' | 'copyMe' | 'match' | 'simonSays' | 'rhythm' | 'whatDoing' | 'freezeDance' | 'song'
  | 'howMany' | 'balloonPop' | 'connectDots' | 'follow' | 'whichMore' | 'howOld' | 'whereIs' | 'howFeel' | 'build'
  | 'peekaboo' | 'paint' | 'whatColor' | 'mixColor' | 'train' | 'feed' | 'sort' | 'puzzle' | 'shapeSorter' | 'hideSeek'
  | 'weatherWheel' | 'dressUp' | 'readPick' | 'yesNo' | 'bingo' | 'oddOne' | 'quickfire' | 'flashcards'
  | 'shop' | 'waiter' | 'givePresent' | 'cinema' | 'tongs' | 'juice'
  /* the big islands (content/big): one file per game in activities/big */
  | 'shopList' | 'checkout' | 'scale' | 'stackHead' | 'garden' | 'flashlight' | 'claw' | 'bakeCake' | 'decorate' | 'germs' | 'blowBubbles' | 'foggyMirror' | 'petBath' | 'morning' | 'mysteryBox' | 'spyglass' | 'whatSound' | 'tasteTest' | 'cookieDetective' | 'uniform' | 'whoHelps' | 'driveTo'
export type Activity = {
  type: ActivityType
  /** new = this level's words, mix = new words + a few from earlier levels (spiral review), all = every word of the island so far */
  from?: 'new' | 'mix' | 'all'
  n?: number
  song?: string
  /** find: show the options as hands holding up fingers */
  as?: 'hands'
  /** howMany: count body parts or food instead of things · sort: by home, colour or weather · dressUp: by weather */
  /** cinema: which film (content/topics/noodle FILMS) */
  video?: string
  /** shop: every customer wants two things (the order is only heard; its picture shows after a wrong try) · juice: two fruits in one glass · givePresent: the child also picks "Here you are" */
  hard?: boolean
  set?: 'body' | 'food' | 'home' | 'color' | 'wear' | 'weather'
}
export type Level = {
  id: string
  stars: 1 | 2 | 3
  newItems: string[]
  steps: Activity[]
  /** big islands: the look of find (`.find.skin-<find>`, `.sky-card.sky-<find>`) and what floats in the balloon game on this part */
  skin?: { find: string; pop: 'balloon' | 'bubble' | 'hotair' | 'gift' }
  /** games that appear for the first time on this level */
  newGames: ActivityType[]
  soon?: boolean
}
export type ThemeId = 'map' | 'move' | 'numbers' | 'animals' | 'body' | 'colors' | 'food' | 'toys' | 'weather' | 'verbs' | 'review'
export type Island = {
  id: string
  title: string
  tone: string
  host: ArtRef
  scene: SceneId
  music: ThemeId
  levels: Level[]
  /** whole island not built yet */
  soon?: boolean
}

export const GAME: Record<ActivityType, { name: string; icon: string }> = {
  learn: { name: 'Meet the words', icon: 'eye' },
  find: { name: 'Listen and find', icon: 'ear' },
  copyMe: { name: 'Copy me', icon: 'run' },
  match: { name: 'Match the cards', icon: 'cards' },
  simonSays: { name: 'Simon says', icon: 'hand' },
  rhythm: { name: 'Drum and count', icon: 'drum' },
  whatDoing: { name: 'What are they doing?', icon: 'ask' },
  freezeDance: { name: 'Freeze dance', icon: 'snow' },
  song: { name: 'Sing along', icon: 'note' },
  howMany: { name: 'How many?', icon: 'count' },
  balloonPop: { name: 'Pop the balloons', icon: 'balloon' },
  connectDots: { name: 'Dot to dot', icon: 'dots' },
  follow: { name: 'Number path', icon: 'path' },
  whichMore: { name: 'More or fewer', icon: 'scale' },
  howOld: { name: 'How old?', icon: 'cake' },
  whereIs: { name: 'Where is it?', icon: 'pin' },
  howFeel: { name: 'Feelings', icon: 'smile' },
  build: { name: 'Build a robot', icon: 'robot' },
  peekaboo: { name: 'Peekaboo', icon: 'peek' },
  paint: { name: 'Paint it', icon: 'brush' },
  whatColor: { name: 'What color?', icon: 'drop' },
  mixColor: { name: 'Mix colors', icon: 'mix' },
  train: { name: 'Load the train', icon: 'train' },
  feed: { name: 'Feed me', icon: 'spoon' },
  sort: { name: 'Sort it', icon: 'sort' },
  puzzle: { name: 'Puzzle', icon: 'puzzle' },
  shapeSorter: { name: 'Shape box', icon: 'shapes' },
  hideSeek: { name: 'In, on, under', icon: 'box' },
  weatherWheel: { name: 'Weather wheel', icon: 'sun' },
  dressUp: { name: 'Dress up', icon: 'shirt' },
  readPick: { name: 'Read and pick', icon: 'abc' },
  yesNo: { name: 'Yes or no', icon: 'yesno' },
  bingo: { name: 'Bingo', icon: 'grid' },
  oddOne: { name: 'Odd one out', icon: 'odd' },
  quickfire: { name: 'Quick quick', icon: 'bolt' },
  flashcards: { name: 'Talking cards', icon: 'cards' },
  shop: { name: 'My shop', icon: 'shop' },
  waiter: { name: 'Little waiter', icon: 'tray' },
  tongs: { name: 'Fill the plate', icon: 'tongs' },
  juice: { name: 'Juice bar', icon: 'cup' },
  shopList: { name: 'Shopping list', icon: 'sparkle' },
  checkout: { name: 'Checkout', icon: 'sparkle' },
  scale: { name: 'Fruit scale', icon: 'sparkle' },
  stackHead: { name: 'Fruit tower', icon: 'sparkle' },
  garden: { name: 'My garden', icon: 'sparkle' },
  flashlight: { name: 'Find the candy', icon: 'sparkle' },
  claw: { name: 'Candy claw', icon: 'sparkle' },
  bakeCake: { name: 'Bake a cake', icon: 'sparkle' },
  decorate: { name: 'Decorate', icon: 'sparkle' },
  germs: { name: 'Wash the germs', icon: 'sparkle' },
  blowBubbles: { name: 'Blow bubbles', icon: 'sparkle' },
  foggyMirror: { name: 'Foggy mirror', icon: 'sparkle' },
  petBath: { name: 'Pet bath', icon: 'sparkle' },
  morning: { name: 'Good morning', icon: 'sparkle' },
  mysteryBox: { name: 'Mystery box', icon: 'sparkle' },
  spyglass: { name: 'Spyglass', icon: 'sparkle' },
  whatSound: { name: 'What is that sound?', icon: 'sparkle' },
  tasteTest: { name: 'Taste it', icon: 'sparkle' },
  cookieDetective: { name: 'Cookie detective', icon: 'sparkle' },
  uniform: { name: 'Dress for work', icon: 'sparkle' },
  whoHelps: { name: 'Who can help?', icon: 'sparkle' },
  driveTo: { name: 'Drive there', icon: 'sparkle' },
  givePresent: { name: 'Presents', icon: 'gift' },
  cinema: { name: 'Movie time', icon: 'film' },
}
