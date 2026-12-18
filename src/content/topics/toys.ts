import type { Item } from '../types'

/* Toys and shapes. ★ ball doll teddy bear car kite · ★★ six shapes · ★★★ train robot blocks puzzle balloon + in / on / under */
type Row = [id: string, en: string, plural: string, color?: string]
const TOY_ROWS: Row[] = [
  ['ball', 'ball', 'balls', 'red'], ['doll', 'doll', 'dolls', 'pink'], ['teddy', 'teddy bear', 'teddy bears', 'brown'], ['car', 'car', 'cars', 'blue'], ['kite', 'kite', 'kites', 'yellow'],
  ['train', 'train', 'trains', 'green'], ['robot', 'robot', 'robots', 'grey'], ['blocks', 'blocks', 'blocks'], ['puzzle', 'puzzle', 'puzzles'], ['balloon', 'balloon', 'balloons', 'red'],
]
export const TOYS: Item[] = TOY_ROWS.map(([id, en, plural, color]) => ({
  id: `toy_${id}`, topic: 'toys', en, scene: 'playground', plural, color: color && `col_${color}`,
  art: { k: 'prop', id: `toy_${id}` },
  sentence: id === 'blocks' ? 'These are my blocks.' : `This is my ${en}.`,
  prompt: `Find the ${en}!`,
  clip: { w: `w_toy_${id}`, s: `s_toy_${id}`, f: `f_toy_${id}` },
  more: { isit: `isit_toy_${id}`, ...(id === 'train' ? {} : { train: `train_toy_${id}` }) },
}))
const SHAPE_ROWS = ['circle', 'square', 'triangle', 'rectangle', 'star', 'heart']
export const SHAPES: Item[] = SHAPE_ROWS.map((id) => ({
  id: `shape_${id}`, topic: 'shapes', en: id, scene: 'playground', plural: `${id}s`,
  art: { k: 'prop', id: `shape_${id}` },
  sentence: `It's a ${id}.`,
  prompt: `Find the ${id}!`,
  clip: { w: `w_shape_${id}`, s: `s_shape_${id}`, f: `f_shape_${id}` },
  more: { train: `train_shape_${id}` },
}))
/** in / on / under: the ball and the box. The hide-and-seek game says put_<toy>_<place> ("Put the ball in the box!"). */
const PLACE_ROWS = ['in', 'on', 'under']
export const PLACES: Item[] = PLACE_ROWS.map((id) => ({
  id: `place_${id}`, topic: 'places', en: id, scene: 'playground',
  art: { k: 'prop', id: `place_${id}` },
  sentence: `The ball is ${id} the box.`,
  prompt: `Put the ball ${id} the box!`,
  clip: { w: `w_place_${id}`, s: `s_place_${id}`, f: `put_ball_${id}` },
}))
/** toys that hide in, on and under the box */
export const HIDERS = ['ball', 'teddy', 'car']
export const toyIds = (...t: string[]) => t.map((x) => `toy_${x}`)
export const shapeIds = SHAPE_ROWS.map((s) => `shape_${s}`)
export const placeIds = PLACE_ROWS.map((p) => `place_${p}`)
