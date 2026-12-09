import type { Item } from '../types'

/* Body parts and feelings. The companion really touches each part (arm IK) and shows each feeling. */
type Row = [part: string, vi: string, plural?: 1]
const ROWS: Row[] = [
  // ★
  ['head', 'cái đầu'], ['hair', 'tóc'], ['eyes', 'đôi mắt', 1], ['ears', 'đôi tai', 1], ['nose', 'cái mũi'], ['mouth', 'cái miệng'],
  // ★★
  ['face', 'khuôn mặt'], ['teeth', 'hàm răng', 1], ['neck', 'cái cổ'], ['shoulders', 'đôi vai', 1], ['arms', 'cánh tay', 1], ['hands', 'bàn tay', 1], ['fingers', 'ngón tay', 1], ['tummy', 'cái bụng'],
  // ★★★
  ['legs', 'đôi chân', 1], ['knees', 'đầu gối', 1], ['feet', 'bàn chân', 1], ['toes', 'ngón chân', 1],
]
export const BODY: Item[] = ROWS.map(([part, vi, plural]) => ({
  id: `body_${part}`, topic: 'body', en: part, vi, scene: 'playground',
  art: { k: 'part', part },
  sentence: plural ? `These are my ${part}.` : `This is my ${part}.`,
  prompt: plural ? `Where are your ${part}?` : `Where is your ${part}?`,
  clip: { w: `part_${part}`, s: `s_part_${part}`, f: `where_${part}`, vi: `vi_part_${part}` },
  move: { en: `Touch your ${part}!`, vi: `Chạm vào ${vi} của bé nào!`, action: `touch:${part}`, clip: `touch_${part}` },
}))
export const bodyIds = (...parts: string[]) => parts.map((p) => `body_${p}`)

const MOODS: [string, string][] = [['happy', 'vui vẻ'], ['sad', 'buồn'], ['angry', 'tức giận'], ['scared', 'sợ hãi'], ['tired', 'mệt'], ['hungry', 'đói bụng'], ['surprised', 'ngạc nhiên']]
export const FEELINGS: Item[] = MOODS.map(([m, vi]) => ({
  id: `feel_${m}`, topic: 'feelings', en: m, vi, scene: 'playground',
  art: { k: 'kid', action: `feel:${m}` },
  sentence: `I'm ${m}!`,
  prompt: `I'm ${m}!`,
  clip: { w: `w_feel_${m}`, s: `s_feel_${m}`, f: `s_feel_${m}`, vi: `vi_feel_${m}` },
}))
export const feelIds = MOODS.map((m) => `feel_${m[0]}`)

/** the robot is built in this order; each piece names a body part */
export const ROBOT_PARTS = ['head', 'eyes', 'mouth', 'arms', 'hands', 'legs', 'feet']
export const robotNeeds = (p: string) => `The robot needs ${/s$|feet/.test(p) ? '' : 'a '}${p}!`
