import type { Item } from '../types'

/* Numbers 1–20. ★ 1–5 · ★★ 6–10 · ★★★ 11–20 */
export const NUM_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
export const NUM_VI = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai', 'mười ba', 'mười bốn', 'mười lăm', 'mười sáu', 'mười bảy', 'mười tám', 'mười chín', 'hai mươi']

export const NUMBERS: Item[] = NUM_EN.slice(1).map((en, i) => {
  const n = i + 1
  return {
    id: `num_${n}`, topic: 'numbers', en, vi: `số ${NUM_VI[n]}`, scene: 'meadow', n,
    art: { k: 'number', n },
    prompt: `Show me ${en}!`,
    clip: { w: `num_${n}`, f: `show_${n}`, vi: `vi_num_${n}` },
  }
})
export const numIds = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `num_${a + i}`)

/** things to count: [plural used in the clip name, singular] */
export const THINGS = ['apples', 'stars', 'balls', 'balloons', 'ducks', 'cats'] as const
export type ThingId = (typeof THINGS)[number]
