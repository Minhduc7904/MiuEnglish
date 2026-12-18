import type { Item } from '../types'

/* Action words, taught with talking flashcards: a flashcard video's sound plays hidden while the app shows its own
   animated scene for each card. Two videos by Maple Leaf Learning: "Learn Verbs 1" (the Action Words island, three
   groups = three levels) and "Learn Verbs 2" (thirty cards = three islands of ten words; nineteen of its words are
   the same as in the first video and keep their ids, eleven are new).
   `t` is when the card's picture comes in the first video (seconds); its word is said then, and again when the
   written word appears 2.7 s later. `{my}` in the -ing phrase becomes his / her. */
type Row = [key: string, en: string, ing: string, t?: number]
const ROWS: Row[] = [
  // ★
  ['swim', 'swim', 'swimming', 11.2],
  ['jump', 'jump', 'jumping', 16.84],
  ['walk', 'walk', 'walking', 22.32],
  ['run', 'run', 'running', 27.76],
  ['fly', 'fly', 'flying', 33.24],
  ['dance', 'dance', 'dancing', 38.64],
  ['sing', 'sing a song', 'singing a song', 44.12],
  ['ski', 'ski', 'skiing', 49.6],
  ['sleep', 'sleep', 'sleeping', 55.04],
  ['hug', 'hug', 'hugging', 60.48],
  // ★★
  ['bike', 'ride a bike', 'riding a bike', 65.92],
  ['catch', 'catch a ball', 'catching a ball', 71.36],
  ['climb', 'climb a tree', 'climbing a tree', 76.8],
  ['kite', 'fly a kite', 'flying a kite', 82.24],
  ['drive', 'drive a car', 'driving a car', 87.68],
  ['unicycle', 'ride a unicycle', 'riding a unicycle', 93.12],
  ['rollerblade', 'rollerblade', 'rollerblading', 98.6],
  // ★★★
  ['bath', 'take a bath', 'taking a bath', 104.08],
  ['tv', 'watch TV', 'watching TV', 109.56],
  ['read', 'read a book', 'reading a book', 115.04],
  ['clean', 'clean my room', 'cleaning {my} room', 120.52],
  ['brush', 'brush my teeth', 'brushing {my} teeth', 125.88],
  ['wash', 'wash my face', 'washing {my} face', 131.48],
  ['comb', 'comb my hair', 'combing {my} hair', 136.76],
  // new in "Learn Verbs 2"
  ['piano', 'play the piano', 'playing the piano'],
  ['guitar', 'play the guitar', 'playing the guitar'],
  ['baseball', 'play baseball', 'playing baseball'],
  ['golf', 'play golf', 'playing golf'],
  ['speak', 'speak English', 'speaking English'],
  ['draw', 'draw a picture', 'drawing a picture'],
  ['photo', 'take a picture', 'taking a picture'],
  ['jumprope', 'jump rope', 'jumping rope'],
  ['pizza', 'eat pizza', 'eating pizza'],
  ['milk', 'drink milk', 'drinking milk'],
  ['medicine', 'take medicine', 'taking medicine'],
]

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
export const VERB_ITEMS: Item[] = ROWS.map(([key, en, ing]) => {
  const id = `vb_${key}`
  return {
    id, topic: 'verbs', en, scene: 'playground',
    art: { k: 'verb', id: key },
    prompt: en,
    clip: { w: id, f: id },
    ing,
    more: { he: `ing_${id}_he`, she: `ing_${id}_she` },
    // the copy-me card: "Let's swim!"
    move: { en: `Let's ${en}!`, action: key, clip: `go_${id}` },
  }
})
export const verbIds = (from: number, to: number) => ROWS.slice(from, to).map((r) => `vb_${r[0]}`)
/** the -ing sentence spoken for he / she */
export const verbIng = (ing: string, he: 'he' | 'she') => `${cap(he)} is ${ing.replace('{my}', he === 'he' ? 'his' : 'her')}.`

/* The talking-flashcard decks: which part of which video a level plays (whole seconds, as the player takes them) and
   when each card's picture comes. Measured by scene detection on the video and by looking at the frames. */
export type Deck = { video: string; start: number; end: number; cards: [id: string, at: number][] }
const VERBS1 = '_yBjectyNmI'
const deck1 = (from: number, to: number, start: number, end: number): Deck => ({ video: VERBS1, start, end, cards: ROWS.slice(from, to).map((r) => [`vb_${r[0]}`, r[3]!]) })
/* "Learn Verbs 2" (the upload in the class playlist "FED Tháng 1"): thirty cards, one every 5.46 s */
const VERBS2 = 'HFNRMmG3tgY'
const V2: [key: string, at: number][] = [
  ['run', 11.36], ['walk', 16.84], ['jump', 22.32], ['fly', 27.76], ['dance', 33.24], ['swim', 38.6], ['ski', 44.12], ['hug', 49.56], ['rollerblade', 55.04], ['piano', 60.52],
  ['guitar', 65.92], ['baseball', 71.36], ['bike', 76.8], ['golf', 82.24], ['sing', 87.68], ['speak', 93.12], ['drive', 98.6], ['unicycle', 104.08], ['climb', 109.56], ['catch', 115.04],
  ['kite', 120.52], ['draw', 125.88], ['read', 131.48], ['bath', 136.76], ['tv', 142.32], ['photo', 147.8], ['jumprope', 153.24], ['pizza', 158.72], ['milk', 164.16], ['medicine', 169.56],
]
const deck2 = (from: number, to: number, start: number, end: number): Deck => ({ video: VERBS2, start, end, cards: V2.slice(from, to).map(([k, t]) => [`vb_${k}`, t]) })
/** the ten words of each "Learn Verbs 2" island */
export const verbs2Ids = (group: 0 | 1 | 2) => V2.slice(group * 10, group * 10 + 10).map(([k]) => `vb_${k}`)
/** by island id: every level of an island plays the same deck, except Action Words (one group per level) */
export const DECKS: Record<string, Deck> = {
  'verbs-1': deck1(0, 10, 8, 65),
  'verbs-2': deck1(10, 17, 65, 103),
  'verbs-3': deck1(17, 24, 103, 142),
  verbs2a: deck2(0, 10, 8, 65),
  verbs2b: deck2(10, 20, 65, 120),
  verbs2c: deck2(20, 30, 120, 175),
}
export const deckOf = (levelId: string): Deck | undefined => DECKS[levelId] ?? DECKS[levelId.replace(/-\d$/, '')]
/** the written word comes this long after the picture */
export const LABEL_AFTER = 2.72
