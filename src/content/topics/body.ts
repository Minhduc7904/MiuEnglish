import type { Item } from '../types'

/* Body parts and feelings. The companion really touches each part (arm IK) and shows each feeling. */
type Row = [part: string, plural?: 1]
const ROWS: Row[] = [
  // ★
  ['head'], ['hair'], ['eyes', 1], ['ears', 1], ['nose'], ['mouth'],
  // ★★
  ['face'], ['teeth', 1], ['neck'], ['shoulders', 1], ['arms', 1], ['hands', 1], ['fingers', 1], ['tummy'],
  // ★★★
  ['legs', 1], ['knees', 1], ['feet', 1], ['toes', 1],
]
export const BODY: Item[] = ROWS.map(([part, plural]) => ({
  id: `body_${part}`, topic: 'body', en: part, scene: 'playground',
  art: { k: 'part', part },
  sentence: plural ? `These are my ${part}.` : `This is my ${part}.`,
  prompt: plural ? `Where are your ${part}?` : `Where is your ${part}?`,
  clip: { w: `part_${part}`, s: `s_part_${part}`, f: `where_${part}` },
  move: { en: `Touch your ${part}!`, action: `touch:${part}`, clip: `touch_${part}` },
}))
export const bodyIds = (...parts: string[]) => parts.map((p) => `body_${p}`)

const MOODS = ['happy', 'sad', 'angry', 'scared', 'tired', 'hungry', 'surprised']
export const FEELINGS: Item[] = MOODS.map((m) => ({
  id: `feel_${m}`, topic: 'feelings', en: m, scene: 'playground',
  art: { k: 'kid', action: `feel:${m}` },
  sentence: `I'm ${m}!`,
  prompt: `I'm ${m}!`,
  clip: { w: `w_feel_${m}`, s: `s_feel_${m}`, f: `s_feel_${m}` },
}))
export const feelIds = MOODS.map((m) => `feel_${m}`)

/** the robot is built in this order; each piece names a body part */
export const ROBOT_PARTS = ['head', 'eyes', 'mouth', 'arms', 'hands', 'legs', 'feet']
export const robotNeeds = (p: string) => `The robot needs ${/s$|feet/.test(p) ? '' : 'a '}${p}!`
