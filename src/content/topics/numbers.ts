import type { Item } from '../types'

/* Numbers 1–20. ★ 1–5 · ★★ 6–10 · ★★★ 11–20 */
export const NUM_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']

export const NUMBERS: Item[] = NUM_EN.slice(1).map((en, i) => {
  const n = i + 1
  return {
    id: `num_${n}`, topic: 'numbers', en, scene: 'meadow', n,
    art: { k: 'number', n },
    prompt: `Show me ${en}!`,
    clip: { w: `num_${n}`, f: `show_${n}` },
  }
})
export const numIds = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `num_${a + i}`)

/** things to count: [plural used in the clip name, singular] */
export const THINGS = ['apples', 'stars', 'balls', 'balloons', 'ducks', 'cats'] as const
export type ThingId = (typeof THINGS)[number]
