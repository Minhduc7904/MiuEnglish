import type { Item } from '../types'

/* Body actions (Total Physical Response). `action` is the rig action the companion really performs. */
type Row = [id: string, en: string, action: string, ing?: string]
const ROWS: Row[] = [
  // ★
  ['stand', 'Stand up!', 'stand', 'standing up'],
  ['sit', 'Sit down!', 'sit', 'sitting down'],
  ['jump', 'Jump!', 'jump', 'jumping'],
  ['clap', 'Clap your hands!', 'clap', 'clapping'],
  ['wave', 'Wave your hand!', 'wave', 'waving'],
  ['up', 'Hands up!', 'handsUp'],
  ['down', 'Hands down!', 'handsDown'],
  // ★★
  ['turn', 'Turn around!', 'turn', 'turning around'],
  ['toes', 'Touch your toes!', 'toes'],
  ['stomp', 'Stomp your feet!', 'stomp', 'stomping'],
  ['nod', 'Nod your head!', 'nod', 'nodding'],
  ['shake', 'Shake your head!', 'shake'],
  ['run', 'Run!', 'run', 'running'],
  ['walk', 'Walk!', 'walk', 'walking'],
  // ★★★
  ['hop', 'Hop on one foot!', 'hop', 'hopping'],
  ['dance', 'Dance!', 'dance', 'dancing'],
  ['stretch', 'Stretch!', 'stretch', 'stretching'],
  ['sleep', 'Go to sleep!', 'sleep', 'sleeping'],
  ['wake', 'Wake up!', 'wake'],
  ['march', 'March!', 'march', 'marching'],
  ['wiggle', 'Wiggle!', 'wiggle', 'wiggling'],
  ['freeze', 'Freeze!', 'freeze'],
]

export const ACTIONS: Item[] = ROWS.map(([key, en, action, ing]) => {
  const id = `act_${key}`
  return {
    id, topic: 'actions', en, scene: 'playground',
    art: { k: 'kid', action },
    prompt: en,
    clip: { w: id, f: id },
    move: { en, action, clip: id },
    ing,
  }
})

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
