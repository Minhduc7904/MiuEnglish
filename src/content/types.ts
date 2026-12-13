import type { AnimalId, SceneId } from '../characters'

/* Content engine: every lesson is built from data, so new topics need no new screens. */
export type TopicId = 'animals' | 'actions' | 'numbers' | 'body' | 'feelings' | 'colors' | 'food' | 'toys' | 'shapes' | 'places' | 'weather' | 'clothes' | 'verbs'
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
  vi: string
  art: ArtRef
  scene: SceneId
  /** model sentence, e.g. "This is a cat." */
  sentence?: string
  /** listening prompt, e.g. "Find the cat!" */
  prompt: string
  /** pre-recorded clips: word, sentence, noise, find prompt, praise, Vietnamese meaning */
  clip: { w: string; s?: string; n?: string; f: string; y?: string; vi: string }
  /** Total Physical Response: the movement the child copies */
  move?: { en: string; vi: string; action: string; clip: string }
  /** numbers: the value */
  n?: number
  /** "-ing" phrase for "What is he doing?" */
  ing?: string
  photo?: boolean
  /** plural used in "Catch the apples!" and "How many…?" */
  plural?: string
  /** colours: the paint itself; things: the id of the colour they are sorted under (col_red) */
  color?: string
  /** animals: where it lives (sort game) */
  home?: 'farm' | 'jungle' | 'water'
  /** clothes: the weather they are worn in (sort and dress-up games) */
  wear?: 'hot' | 'cold'
  /** action words: when the card comes in the talking-flashcard video (s) */
  at?: number
  /** more clips by role: catch, feed, paint, puton, isit… */
  more?: Record<string, string>
}

export type ActivityType =
  | 'learn' | 'find' | 'copyMe' | 'match' | 'simonSays' | 'rhythm' | 'whatDoing' | 'freezeDance' | 'song'
  | 'howMany' | 'balloonPop' | 'connectDots' | 'follow' | 'whichMore' | 'howOld' | 'whereIs' | 'howFeel' | 'build'
  | 'peekaboo' | 'paint' | 'whatColor' | 'mixColor' | 'catch' | 'feed' | 'sort' | 'puzzle' | 'shapeSorter' | 'hideSeek'
  | 'weatherWheel' | 'dressUp' | 'readPick' | 'yesNo' | 'bingo' | 'oddOne' | 'quickfire' | 'flashcards'
export type Activity = {
  type: ActivityType
  /** new = this level's words, mix = new words + a few from earlier levels (spiral review), all = every word of the island so far */
  from?: 'new' | 'mix' | 'all'
  n?: number
  song?: string
  /** find: show the options as hands holding up fingers */
  as?: 'hands'
  /** howMany: count body parts or food instead of things · sort: by home, colour or weather · dressUp: by weather */
  set?: 'body' | 'food' | 'home' | 'color' | 'wear' | 'weather'
}
export type Level = {
  id: string
  stars: 1 | 2 | 3
  newItems: string[]
  steps: Activity[]
  /** games that appear for the first time on this level */
  newGames: ActivityType[]
  soon?: boolean
}
export type ThemeId = 'map' | 'move' | 'numbers' | 'animals' | 'body' | 'colors' | 'food' | 'toys' | 'weather' | 'verbs' | 'review'
export type Island = {
  id: string
  title: string
  vi: string
  tone: string
  host: ArtRef
  scene: SceneId
  music: ThemeId
  levels: Level[]
  /** whole island not built yet */
  soon?: boolean
}

export const GAME: Record<ActivityType, { vi: string; icon: string }> = {
  learn: { vi: 'Làm quen', icon: 'eye' },
  find: { vi: 'Nghe và tìm', icon: 'ear' },
  copyMe: { vi: 'Làm theo', icon: 'run' },
  match: { vi: 'Ghép thẻ', icon: 'cards' },
  simonSays: { vi: 'Simon says', icon: 'hand' },
  rhythm: { vi: 'Đếm nhịp', icon: 'drum' },
  whatDoing: { vi: 'Đang làm gì?', icon: 'ask' },
  freezeDance: { vi: 'Nhảy rồi đứng im', icon: 'snow' },
  song: { vi: 'Hát cùng nhau', icon: 'note' },
  howMany: { vi: 'Đếm xem', icon: 'count' },
  balloonPop: { vi: 'Bắn bóng bay', icon: 'balloon' },
  connectDots: { vi: 'Nối điểm', icon: 'dots' },
  follow: { vi: 'Đường số', icon: 'path' },
  whichMore: { vi: 'Nhiều hay ít', icon: 'scale' },
  howOld: { vi: 'Mấy tuổi?', icon: 'cake' },
  whereIs: { vi: 'Ở đâu nhỉ?', icon: 'pin' },
  howFeel: { vi: 'Cảm xúc', icon: 'smile' },
  build: { vi: 'Lắp rô-bốt', icon: 'robot' },
  peekaboo: { vi: 'Ú òa', icon: 'peek' },
  paint: { vi: 'Tô màu', icon: 'brush' },
  whatColor: { vi: 'Màu gì nhỉ?', icon: 'drop' },
  mixColor: { vi: 'Pha màu', icon: 'mix' },
  catch: { vi: 'Hứng đồ', icon: 'basket' },
  feed: { vi: 'Cho ăn', icon: 'spoon' },
  sort: { vi: 'Phân loại', icon: 'sort' },
  puzzle: { vi: 'Ghép hình', icon: 'puzzle' },
  shapeSorter: { vi: 'Thả hình', icon: 'shapes' },
  hideSeek: { vi: 'Trong, trên, dưới', icon: 'box' },
  weatherWheel: { vi: 'Vòng thời tiết', icon: 'sun' },
  dressUp: { vi: 'Mặc đồ', icon: 'shirt' },
  readPick: { vi: 'Đọc chữ', icon: 'abc' },
  yesNo: { vi: 'Yes hay No', icon: 'yesno' },
  bingo: { vi: 'Bingo', icon: 'grid' },
  oddOne: { vi: 'Bạn nào khác?', icon: 'odd' },
  quickfire: { vi: 'Thật nhanh', icon: 'bolt' },
  flashcards: { vi: 'Thẻ biết nói', icon: 'cards' },
}
