import type { Item } from '../types'

/* Weather and clothes. ★ sunny rainy windy snowy · ★★ hat coat T-shirt shorts shoes socks · ★★★ dress boots umbrella scarf + cloudy hot cold */
const WX_ROWS = ['sunny', 'rainy', 'windy', 'snowy', 'cloudy', 'hot', 'cold']
export const WEATHER: Item[] = WX_ROWS.map((id) => ({
  id: `wx_${id}`, topic: 'weather', en: id, scene: 'meadow',
  art: { k: 'prop', id: `wx_${id}` },
  sentence: `It's ${id}!`,
  prompt: `It's ${id}!`,
  clip: { w: `w_wx_${id}`, s: `s_wx_${id}`, f: `s_wx_${id}` },
}))
type Row = [id: string, en: string, wear: 'hot' | 'cold', plural?: 1]
const CLO_ROWS: Row[] = [
  ['hat', 'hat', 'hot'], ['coat', 'coat', 'cold'], ['tshirt', 'T-shirt', 'hot'], ['shorts', 'shorts', 'hot', 1], ['shoes', 'shoes', 'hot', 1], ['socks', 'socks', 'cold', 1],
  ['dress', 'dress', 'hot'], ['boots', 'boots', 'cold', 1], ['umbrella', 'umbrella', 'cold'], ['scarf', 'scarf', 'cold'],
]
export const CLOTHES: Item[] = CLO_ROWS.map(([id, en, wear, plural]) => ({
  id: `clo_${id}`, topic: 'clothes', en, scene: 'playground', wear,
  art: { k: 'prop', id: `clo_${id}` },
  sentence: plural ? `These are my ${en}.` : `This is my ${en}.`,
  prompt: `Find the ${en}!`,
  clip: { w: `w_clo_${id}`, s: `s_clo_${id}`, f: `f_clo_${id}` },
  more: { puton: `puton_${id}` },
}))
export const wxIds = (...w: string[]) => w.map((x) => `wx_${x}`)
export const cloIds = (...c: string[]) => c.map((x) => `clo_${x}`)
/** dress-up by weather: "It's cold. Put on your coat!" = clip s_wx_<weather> then puton_<clothes> */
export const WEAR_FOR: Record<string, string[]> = {
  wx_sunny: ['clo_hat', 'clo_tshirt', 'clo_shorts', 'clo_dress'], wx_hot: ['clo_hat', 'clo_shorts', 'clo_dress', 'clo_tshirt'],
  wx_rainy: ['clo_umbrella', 'clo_boots'], wx_cold: ['clo_coat', 'clo_scarf', 'clo_socks'], wx_snowy: ['clo_scarf', 'clo_boots', 'clo_coat'], wx_windy: ['clo_coat', 'clo_scarf'],
}
