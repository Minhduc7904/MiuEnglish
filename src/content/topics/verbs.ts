import type { Item } from '../types'

/* Action words, taught with talking flashcards. The three groups follow the "Learn Verbs 1" flashcard video
   (Maple Leaf Learning): its sound plays hidden while the app shows its own animated scene for each card.
   `t` is when the card's picture comes in the video (seconds); its word is said then, and again when the
   written word appears 2.7 s later. `{my}` in the -ing phrase becomes his / her. */
type Row = [key: string, en: string, vi: string, ing: string, t: number, go?: string]
const ROWS: Row[] = [
  // ★
  ['swim', 'swim', 'bơi', 'swimming', 11.2, 'Bơi nào!'],
  ['jump', 'jump', 'nhảy', 'jumping', 16.84, 'Nhảy lên nào!'],
  ['walk', 'walk', 'đi bộ', 'walking', 22.32, 'Đi bộ tại chỗ nào!'],
  ['run', 'run', 'chạy', 'running', 27.76, 'Chạy tại chỗ nào!'],
  ['fly', 'fly', 'bay', 'flying', 33.24, 'Dang tay bay nào!'],
  ['dance', 'dance', 'nhảy múa', 'dancing', 38.64, 'Nhảy múa nào!'],
  ['sing', 'sing a song', 'hát một bài', 'singing a song', 44.12, 'Hát thật to nào!'],
  ['ski', 'ski', 'trượt tuyết', 'skiing', 49.6, 'Trượt tuyết nào!'],
  ['sleep', 'sleep', 'ngủ', 'sleeping', 55.04, 'Nhắm mắt ngủ nào!'],
  ['hug', 'hug', 'ôm', 'hugging', 60.48, 'Ôm thật chặt nào!'],
  // ★★
  ['bike', 'ride a bike', 'đạp xe đạp', 'riding a bike', 65.92],
  ['catch', 'catch a ball', 'bắt bóng', 'catching a ball', 71.36],
  ['climb', 'climb a tree', 'trèo cây', 'climbing a tree', 76.8],
  ['kite', 'fly a kite', 'thả diều', 'flying a kite', 82.24],
  ['drive', 'drive a car', 'lái ô tô', 'driving a car', 87.68],
  ['unicycle', 'ride a unicycle', 'đạp xe một bánh', 'riding a unicycle', 93.12],
  ['rollerblade', 'rollerblade', 'trượt patin', 'rollerblading', 98.6],
  // ★★★
  ['bath', 'take a bath', 'tắm', 'taking a bath', 104.08],
  ['tv', 'watch TV', 'xem ti vi', 'watching TV', 109.56],
  ['read', 'read a book', 'đọc sách', 'reading a book', 115.04],
  ['clean', 'clean my room', 'dọn phòng', 'cleaning {my} room', 120.52],
  ['brush', 'brush my teeth', 'đánh răng', 'brushing {my} teeth', 125.88],
  ['wash', 'wash my face', 'rửa mặt', 'washing {my} face', 131.48],
  ['comb', 'comb my hair', 'chải tóc', 'combing {my} hair', 136.76],
]

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
export const VERB_ITEMS: Item[] = ROWS.map(([key, en, vi, ing, t, go]) => {
  const id = `vb_${key}`
  return {
    id, topic: 'verbs', en, vi, scene: 'playground',
    art: { k: 'verb', id: key },
    prompt: en,
    clip: { w: id, f: id, vi: `vi_${id}` },
    ing,
    at: t,
    more: { he: `ing_${id}_he`, she: `ing_${id}_she` },
    ...(go ? { move: { en: `Let's ${en}!`, vi: go, action: key, clip: `go_${id}` } } : {}),
  }
})
export const verbIds = (from: number, to: number) => ROWS.slice(from, to).map((r) => `vb_${r[0]}`)
/** "Let's swim!" for the copy-me cards (exported for the voice script) */
export const VERB_GO = ROWS.filter((r) => r[5]).map((r) => [`go_vb_${r[0]}`, `Let's ${r[1]}!`])
/** the -ing sentence spoken for he / she */
export const verbIng = (ing: string, he: 'he' | 'she') => `${cap(he)} is ${ing.replace('{my}', he === 'he' ? 'his' : 'her')}.`

/* The talking-flashcard video: one segment per level (whole seconds, as the player takes them). */
export const FLASH_VIDEO = '_yBjectyNmI'
export const FLASH_SEG: Record<string, { start: number; end: number }> = {
  'verbs-1': { start: 8, end: 65 },
  'verbs-2': { start: 65, end: 103 },
  'verbs-3': { start: 103, end: 142 },
}
/** the written word comes this long after the picture */
export const LABEL_AFTER = 2.72
