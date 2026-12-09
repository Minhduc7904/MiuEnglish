import type { Item } from '../types'

/* Body actions (Total Physical Response). `action` is the rig action the companion really performs. */
type Row = [id: string, en: string, vi: string, viSay: string, action: string, ing?: string]
const ROWS: Row[] = [
  // ★
  ['stand', 'Stand up!', 'đứng lên', 'Đứng lên nào!', 'stand', 'standing up'],
  ['sit', 'Sit down!', 'ngồi xuống', 'Ngồi xuống nào!', 'sit', 'sitting down'],
  ['jump', 'Jump!', 'nhảy lên', 'Nhảy lên thật cao nào!', 'jump', 'jumping'],
  ['clap', 'Clap your hands!', 'vỗ tay', 'Vỗ tay nào!', 'clap', 'clapping'],
  ['wave', 'Wave your hand!', 'vẫy tay', 'Vẫy tay chào nào!', 'wave', 'waving'],
  ['up', 'Hands up!', 'giơ tay lên', 'Giơ hai tay lên cao nào!', 'handsUp'],
  ['down', 'Hands down!', 'bỏ tay xuống', 'Bỏ hai tay xuống nào!', 'handsDown'],
  // ★★
  ['turn', 'Turn around!', 'xoay một vòng', 'Xoay một vòng nào!', 'turn', 'turning around'],
  ['toes', 'Touch your toes!', 'chạm ngón chân', 'Cúi xuống chạm ngón chân nào!', 'toes'],
  ['stomp', 'Stomp your feet!', 'dậm chân', 'Dậm chân thật mạnh nào!', 'stomp', 'stomping'],
  ['nod', 'Nod your head!', 'gật đầu', 'Gật đầu nào!', 'nod', 'nodding'],
  ['shake', 'Shake your head!', 'lắc đầu', 'Lắc đầu nào!', 'shake'],
  ['run', 'Run!', 'chạy', 'Chạy tại chỗ thật nhanh nào!', 'run', 'running'],
  ['walk', 'Walk!', 'đi bộ', 'Đi bộ tại chỗ nào!', 'walk', 'walking'],
  // ★★★
  ['hop', 'Hop on one foot!', 'nhảy lò cò', 'Nhảy lò cò một chân nào!', 'hop', 'hopping'],
  ['dance', 'Dance!', 'nhảy múa', 'Nhảy múa thật vui nào!', 'dance', 'dancing'],
  ['stretch', 'Stretch!', 'vươn vai', 'Vươn vai thật cao nào!', 'stretch', 'stretching'],
  ['sleep', 'Go to sleep!', 'đi ngủ', 'Nhắm mắt ngủ nào!', 'sleep', 'sleeping'],
  ['wake', 'Wake up!', 'thức dậy', 'Thức dậy thôi nào!', 'wake'],
  ['march', 'March!', 'đi đều', 'Đi đều bước nào!', 'march', 'marching'],
  ['wiggle', 'Wiggle!', 'lắc lư', 'Lắc lư cả người nào!', 'wiggle', 'wiggling'],
  ['freeze', 'Freeze!', 'đứng im', 'Đứng im như tượng nào!', 'freeze'],
]

export const ACTIONS: Item[] = ROWS.map(([key, en, vi, viSay, action, ing]) => {
  const id = `act_${key}`
  return {
    id, topic: 'actions', en, vi, scene: 'playground',
    art: { k: 'kid', action },
    prompt: en,
    clip: { w: id, f: id, vi: `vi_${id}` },
    move: { en, vi: viSay, action, clip: id },
    ing,
  }
})
export const VI_SAY: Record<string, string> = Object.fromEntries(ROWS.map((r) => [`act_${r[0]}`, r[3]]))

/** "Clap three times!" rounds for the rhythm game: [action item, rig one-shot, how many, text] */
export const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
export type Beat = { clip: string; action: string; n: number; en: string }
const beat = (key: string, action: string, phrase: string, n: number): Beat => ({ clip: `x_${key}_${n}`, action, n, en: `${phrase} ${NUM[n]} times!` })
export const BEATS: Beat[] = [
  beat('clap', 'clap', 'Clap', 2), beat('clap', 'clap', 'Clap', 3), beat('clap', 'clap', 'Clap', 4), beat('clap', 'clap', 'Clap', 5),
  beat('stomp', 'stomp', 'Stomp', 2), beat('stomp', 'stomp', 'Stomp', 3), beat('stomp', 'stomp', 'Stomp', 4),
  beat('jump', 'jump', 'Jump', 2), beat('jump', 'jump', 'Jump', 3),
  beat('nod', 'nod', 'Nod', 2), beat('nod', 'nod', 'Nod', 3),
]
/** bigger counts for the Numbers island */
export const BEATS_BIG: Beat[] = [beat('clap', 'clap', 'Clap', 6), beat('clap', 'clap', 'Clap', 8), beat('clap', 'clap', 'Clap', 10), beat('stomp', 'stomp', 'Stomp', 6), beat('stomp', 'stomp', 'Stomp', 7), beat('jump', 'jump', 'Jump', 6), beat('nod', 'nod', 'Nod', 9)]
