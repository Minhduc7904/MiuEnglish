import type { Item } from '../types'

/* Colours. ★ red blue yellow green · ★★ orange purple pink brown · ★★★ black white grey */
type Row = [id: string, vi: string, hex: string]
const ROWS: Row[] = [
  ['red', 'màu đỏ', '#ff5a52'], ['blue', 'màu xanh dương', '#3b9eff'], ['yellow', 'màu vàng', '#ffd23a'], ['green', 'màu xanh lá', '#3ccf7e'],
  ['orange', 'màu cam', '#ff9a3c'], ['purple', 'màu tím', '#9b6bff'], ['pink', 'màu hồng', '#ff8fc0'], ['brown', 'màu nâu', '#a8672f'],
  ['black', 'màu đen', '#3a3346'], ['white', 'màu trắng', '#ffffff'], ['grey', 'màu xám', '#9aa5b8'],
]
export const COLORS: Item[] = ROWS.map(([c, vi, hex]) => ({
  id: `col_${c}`, topic: 'colors', en: c, vi, scene: 'meadow', color: hex, plural: `${c} stars`,
  art: { k: 'prop', id: 'splat', color: hex },
  sentence: `It's ${c}.`,
  prompt: `Show me ${c}!`,
  clip: { w: `w_col_${c}`, s: `s_col_${c}`, f: `f_col_${c}`, vi: `vi_col_${c}` },
  more: { catch: `catch_col_${c}`, paint: `paint_${c}` },
}))
export const colIds = (...c: string[]) => c.map((x) => `col_${x}`)
export const hexOf = (id: string) => COLORS.find((c) => c.id === id)?.color ?? '#ccc'
/** a darker shade of a colour for its clay outline */
export const edgeOf = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  const f = (v: number) => Math.round(v * 0.66).toString(16).padStart(2, '0')
  return `#${f(n >> 16)}${f((n >> 8) & 255)}${f(n & 255)}`
}

/** "What color is the frog?" → its colour. Clip: wc_<what>. Animals are drawn by the rig, things by characters/things. */
export const WHAT_COLOR: { what: string; en: string; art: Item['art']; color: string }[] = [
  { what: 'frog', en: 'frog', art: { k: 'animal', id: 'frog' }, color: 'col_green' },
  { what: 'duck', en: 'duck', art: { k: 'animal', id: 'duck' }, color: 'col_yellow' },
  { what: 'pig', en: 'pig', art: { k: 'animal', id: 'pig' }, color: 'col_pink' },
  { what: 'cat', en: 'cat', art: { k: 'animal', id: 'cat' }, color: 'col_orange' },
  { what: 'elephant', en: 'elephant', art: { k: 'animal', id: 'elephant' }, color: 'col_grey' },
  { what: 'apple', en: 'apple', art: { k: 'prop', id: 'food_apple' }, color: 'col_red' },
  { what: 'banana', en: 'banana', art: { k: 'prop', id: 'food_banana' }, color: 'col_yellow' },
  { what: 'grapes', en: 'grapes', art: { k: 'prop', id: 'food_grapes' }, color: 'col_purple' },
  { what: 'carrot', en: 'carrot', art: { k: 'prop', id: 'food_carrot' }, color: 'col_orange' },
  { what: 'sky', en: 'sky', art: { k: 'prop', id: 'sky' }, color: 'col_blue' },
  { what: 'bear', en: 'teddy bear', art: { k: 'prop', id: 'toy_teddy' }, color: 'col_brown' },
]
/** two paints make a third. Clip: mix_<a>_<b> ("Red and yellow make…?") */
export const MIXES: [a: string, b: string, makes: string][] = [
  ['red', 'yellow', 'orange'], ['red', 'blue', 'purple'], ['blue', 'yellow', 'green'], ['red', 'white', 'pink'], ['black', 'white', 'grey'],
]
