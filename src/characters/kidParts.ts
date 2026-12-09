import { bipedGeo } from './Biped'
import { girl } from './Kid'

/* Where each body part is on the companion (boy and girl share one skeleton), in rig units. */
const g = bipedGeo(girl)
const H = g.headY
export type Spot = { cx: number; cy: number; rx: number; ry: number }
const pair = (x: number, cy: number, rx: number, ry: number): Spot[] => [{ cx: -x, cy, rx, ry }, { cx: x, cy, rx, ry }]
const one = (cy: number, rx: number, ry: number): Spot[] => [{ cx: 0, cy, rx, ry }]
const mouth = one(H + 21, 13, 8), hands = pair(g.sx + 12.8, g.sy + 39.3, 11, 11), feet = pair(g.hx, -4, 13, 8)

/** Touch areas, listed from the smallest (checked first) to the largest. */
export const SPOTS: [part: string, spots: Spot[]][] = [
  ['eyes', pair(15, H + 4, 11, 11)], ['nose', one(H + 12, 7.5, 6.5)], ['mouth', mouth], ['teeth', mouth], ['ears', pair(38.5, H + 5, 9, 11)],
  ['hair', one(H - 27, 36, 14)], ['knees', pair(g.hx, g.hipY + 15, 9, 7)], ['feet', feet], ['toes', feet], ['hands', hands], ['fingers', hands],
  ['shoulders', pair(g.sx, g.sy - 3, 9, 8)], ['neck', one(g.top - 3, 11, 6)], ['tummy', one(g.cy + 6, 15, 13)],
  ['arms', pair(g.sx + 7, g.sy + 18, 9, 15)], ['legs', pair(g.hx, g.hipY + 15, 9, 16)], ['face', one(H + 8, 30, 24)], ['head', one(H, 40, 38)],
]
export const spotsOf = (part: string) => SPOTS.find((s) => s[0] === part)?.[1] ?? []
/** "head" is right when the child taps the eyes, etc. */
const INSIDE: Record<string, string[]> = {
  head: ['hair', 'face', 'eyes', 'ears', 'nose', 'mouth', 'teeth'], face: ['eyes', 'nose', 'mouth', 'teeth'], mouth: ['teeth'], teeth: ['mouth'],
  hands: ['fingers'], fingers: ['hands'], feet: ['toes'], toes: ['feet'], legs: ['knees'], arms: ['hands', 'fingers'],
}
export const accepts = (target: string, tapped: string) => target === tapped || !!INSIDE[target]?.includes(tapped)
/** which part is under a point */
export function partAt(x: number, y: number, prefer?: string, pad = 2) {
  const hit = (s: Spot) => ((x - s.cx) / (s.rx + pad)) ** 2 + ((y - s.cy) / (s.ry + pad)) ** 2 <= 1
  if (prefer && spotsOf(prefer).some(hit)) return prefer
  return SPOTS.find(([, spots]) => spots.some(hit))?.[0]
}

/** Where the hands go for "Touch your …!": [x, y, 1 = one hand · 2 = both · 3 = arms crossed, how far to bend down] */
export const TOUCH: Record<string, number[]> = {
  head: [45, H - 15, 2], hair: [43, H - 20, 1], face: [26, H + 13, 2], eyes: [16, H + 7, 2], ears: [39, H + 6, 2], nose: [3, H + 12, 1], mouth: [4, H + 22, 1], teeth: [6, H + 25, 1],
  neck: [7, g.top - 1, 1], shoulders: [g.sx - 2, g.sy - 4, 2], arms: [g.sx + 6, g.sy + 16, 3], hands: [7, g.sy + 22, 2], fingers: [30, g.sy - 12, 2], tummy: [8, g.cy + 6, 2],
  legs: [g.hx + 2, g.hipY + 8, 2, 0.2], knees: [g.hx + 1, g.hipY + 15, 2, 0.4], feet: [g.hx + 2, -7, 2, 0.82], toes: [g.hx + 2, -7, 2, 0.82],
}
export const KID_BOX = '-72 -196 144 208'
