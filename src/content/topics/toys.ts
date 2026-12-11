import type { Item } from '../types'

/* Toys and shapes. ★ ball doll teddy bear car kite · ★★ six shapes · ★★★ train robot blocks puzzle balloon + in / on / under */
type Row = [id: string, en: string, vi: string, plural: string, color?: string]
const TOY_ROWS: Row[] = [
  ['ball', 'ball', 'quả bóng', 'balls', 'red'], ['doll', 'doll', 'búp bê', 'dolls', 'pink'], ['teddy', 'teddy bear', 'gấu bông', 'teddy bears', 'brown'], ['car', 'car', 'ô tô', 'cars', 'blue'], ['kite', 'kite', 'con diều', 'kites', 'yellow'],
  ['train', 'train', 'tàu hỏa', 'trains', 'green'], ['robot', 'robot', 'rô-bốt', 'robots', 'grey'], ['blocks', 'blocks', 'khối xếp hình', 'blocks'], ['puzzle', 'puzzle', 'bộ xếp hình', 'puzzles'], ['balloon', 'balloon', 'bóng bay', 'balloons', 'red'],
]
export const TOYS: Item[] = TOY_ROWS.map(([id, en, vi, plural, color]) => ({
  id: `toy_${id}`, topic: 'toys', en, vi, scene: 'playground', plural, color: color && `col_${color}`,
  art: { k: 'prop', id: `toy_${id}` },
  sentence: id === 'blocks' ? 'These are my blocks.' : `This is my ${en}.`,
  prompt: `Find the ${en}!`,
  clip: { w: `w_toy_${id}`, s: `s_toy_${id}`, f: `f_toy_${id}`, vi: `vi_toy_${id}` },
  more: { isit: `isit_toy_${id}` },
}))
const SHAPE_ROWS: [string, string][] = [['circle', 'hình tròn'], ['square', 'hình vuông'], ['triangle', 'hình tam giác'], ['rectangle', 'hình chữ nhật'], ['star', 'ngôi sao'], ['heart', 'trái tim']]
export const SHAPES: Item[] = SHAPE_ROWS.map(([id, vi]) => ({
  id: `shape_${id}`, topic: 'shapes', en: id, vi, scene: 'playground', plural: `${id}s`,
  art: { k: 'prop', id: `shape_${id}` },
  sentence: `It's a ${id}.`,
  prompt: `Find the ${id}!`,
  clip: { w: `w_shape_${id}`, s: `s_shape_${id}`, f: `f_shape_${id}`, vi: `vi_shape_${id}` },
  more: { catch: `catch_shape_${id}` },
}))
/** in / on / under: the ball and the box. The hide-and-seek game says put_<toy>_<place> ("Put the ball in the box!"). */
const PLACE_ROWS: [string, string][] = [['in', 'ở trong'], ['on', 'ở trên'], ['under', 'ở dưới']]
export const PLACES: Item[] = PLACE_ROWS.map(([id, vi]) => ({
  id: `place_${id}`, topic: 'places', en: id, vi, scene: 'playground',
  art: { k: 'prop', id: `place_${id}` },
  sentence: `The ball is ${id} the box.`,
  prompt: `Put the ball ${id} the box!`,
  clip: { w: `w_place_${id}`, s: `s_place_${id}`, f: `put_ball_${id}`, vi: `vi_place_${id}` },
}))
/** toys that hide in, on and under the box */
export const HIDERS = ['ball', 'teddy', 'car']
export const toyIds = (...t: string[]) => t.map((x) => `toy_${x}`)
export const shapeIds = SHAPE_ROWS.map(([s]) => `shape_${s}`)
export const placeIds = PLACE_ROWS.map(([p]) => `place_${p}`)
