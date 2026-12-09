/* Traditional children's songs (public domain). The app plays the tune itself (melody, bass, strummed chords,
   shaker) and lights the words up syllable by syllable, each exactly on its note. Nobody talks over the music. */
export type SongLine = {
  /** the words; a hyphen splits a word into sung syllables: one syllable per note of the melody */
  words: string[]
  /** melody: [midi note or null for a rest, length in beats] */
  notes: [number | null, number][]
  /** one chord per `bar` beats, counted from the first full bar of the line */
  chords: string[]
  /** rig one-shots fired on these beats */
  hits?: { beat: number; action: string }[]
  /** what the companion does while the line is sung */
  during?: string
  /** Five Little Monkeys: how many are on the bed, and whether one has just fallen off */
  count?: number
  fallen?: boolean
}
export type Song = {
  id: string; title: string; vi: string; bpm: number; lines: SongLine[]; cast?: 'monkeys'
  /** YouTube id of the real, sung version (official Super Simple Songs upload). Played when the device is online,
      because Miu needs to hear the words to sing along; the built-in tune is only the offline fallback. */
  video?: string
  /** beats per chord */
  bar: number
  /** every line starts this many beats before its first bar line ("If you're | happy…") */
  pickup?: number
  /** where the off-beat eighth falls inside the beat: 0.5 straight, about 0.6 a skipping lilt */
  swing?: number
}

const G3 = 55, B3 = 59, C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, F5 = 77
const q = (...m: number[]): [number | null, number][] => m.map((x) => [x, 0.5])
const two = (a: string) => [{ beat: 6, action: a }, { beat: 7, action: a }]
const HAPPY = ['If', "you're", 'hap-py', 'and', 'you', 'know', 'it,']
const verse = (tail: string[], action: string): SongLine[] => {
  const words = [...HAPPY, ...tail]
  return [
    { words, hits: two(action), chords: ['C', 'G'], notes: [...q(G4, G4, C5, C5, C5, C5, C5, C5, B4, C5), [D5, 1], [null, 2]] },
    { words, hits: two(action), chords: ['G', 'C'], notes: [...q(G4, G4, D5, D5, D5, D5, D5, D5, C5, D5), [E5, 1], [null, 2]] },
    { words: [...HAPPY, 'then', 'your', 'face', 'will', 'sure-ly', 'show', 'it!'], during: 'wave', chords: ['F', 'C'], notes: q(E5, E5, F5, F5, F5, F5, A4, A4, F5, F5, E5, E5, E5, D5, C5, C5) },
    { words, hits: two(action), chords: ['G', 'C'], notes: [...q(E5, E5, D5, D5, D5, C5, B4, B4, A4, B4), [C5, 1], [null, 2]] },
  ]
}
const NUMW = ['No', 'One', 'Two', 'Three', 'Four', 'Five']
/* the tune most children know: C E E G E | F F E E D | B D F D | E D C … */
const qn = (...m: number[]): [number | null, number][] => m.map((x) => [x, 1])
const monkeys = (n: number): SongLine[] => [
  { words: [NUMW[n], 'lit-tle', n === 1 ? 'mon-key' : 'mon-keys', 'jump-ing', 'on', 'the', 'bed,'], during: 'jump', count: n, chords: ['C', 'C', 'G', 'G'], notes: [[C4, 1], ...q(E4, E4), [G4, 1], [E4, 1], ...q(F4, F4, E4, E4), [D4, 2]] },
  { words: [n === 1 ? 'He' : 'One', 'fell', 'off', 'and', 'bumped', 'his', 'head.'], during: 'idle', count: n - 1, fallen: true, chords: ['G', 'G', 'C', 'C'], notes: [...qn(B3, D4, F4, D4, E4, D4), [C4, 2]] },
  { words: ['Ma-ma', 'called', 'the', 'doc-tor', 'and', 'the', 'doc-tor', 'said:'], during: 'talk', count: n - 1, fallen: true, chords: ['C', 'C', 'F', 'F'], notes: [...q(C4, C4, E4, E4, G4, G4, E4, E4), ...qn(F4, G4), [A4, 2]] },
  n === 1
    ? { words: ['Put', 'those', 'mon-keys', 'straight', 'to', 'bed!'], during: 'sleep', count: 5, chords: ['G', 'G', 'G', 'C'], notes: [...qn(G4, G4, G4, G4, E4, D4), [C4, 2]] }
    : { words: ['No', 'more', 'mon-keys', 'jump-ing', 'on', 'the', 'bed!'], during: 'shake', count: n - 1, fallen: true, chords: ['G', 'G', 'G', 'C'], notes: [...qn(G4, G4, G4, G4), ...q(G4, F4, E4, D4), [C4, 2]] },
]
/* "Head and shoulders, knees and toes" as it is sung to the tune of London Bridge */
const touch = (...parts: string[]) => parts.map((p, i) => ({ beat: i * 2, action: `touch:${p}` }))
const HS = ['Head', 'and', 'shoul-ders,', 'knees', 'and', 'toes,']
const HS_NOTES: [number | null, number][] = [[G4, 1.5], [A4, 0.5], [G4, 1], [F4, 1], [E4, 1], [F4, 1], [G4, 2]]
const hskt: SongLine[] = [
  { words: [...HS, 'knees', 'and', 'toes,', 'knees', 'and', 'toes.'], during: 'idle', chords: ['C', 'C', 'G', 'C'], hits: touch('head', 'shoulders', 'knees', 'toes', 'knees', 'toes', 'knees', 'toes'), notes: [...HS_NOTES, [D4, 1], [E4, 1], [F4, 2], [E4, 1], [F4, 1], [G4, 2]] },
  { words: [...HS, 'eyes,', 'ears,', 'mouth', 'and', 'nose.'], during: 'idle', chords: ['C', 'C', 'G', 'C'], hits: touch('head', 'shoulders', 'knees', 'toes', 'eyes', 'ears', 'mouth', 'nose'), notes: [...HS_NOTES, [D4, 2], [G4, 2], [E4, 1], [D4, 1], [C4, 2]] },
]
/* the dance tune (freeze dance): Skip to My Lou */
const LOU = ['Lou,', 'Lou,', 'skip', 'to', 'my', 'Lou.']
const skip: SongLine[] = [
  { words: LOU, chords: ['C', 'C'], notes: [[E4, 2], [C4, 2], [E4, 1], [E4, 0.5], [E4, 0.5], [G4, 2]] },
  { words: LOU, chords: ['G', 'G'], notes: [[D4, 2], [B3, 2], [D4, 1], [D4, 0.5], [D4, 0.5], [F4, 2]] },
  { words: LOU, chords: ['C', 'C'], notes: [[E4, 2], [C4, 2], [E4, 1], [E4, 0.5], [E4, 0.5], [G4, 2]] },
  { words: ['Skip', 'to', 'my', 'Lou,', 'my', 'dar-ling.'], chords: ['G', 'C'], notes: [[D4, 1], [E4, 0.5], [F4, 0.5], [E4, 1], [D4, 1], [C4, 2], [C4, 2]] },
]
/* "Walking, Walking", to the tune of Frère Jacques: Miu's favourite */
const twice = <T,>(x: T[]) => [...x, ...x]
const walking: SongLine[] = [
  { words: ['Walk-ing,', 'walk-ing,', 'walk-ing,', 'walk-ing,'], during: 'walk', chords: ['C', 'C'], notes: twice(qn(C4, D4, E4, C4)) },
  { words: ['hop,', 'hop,', 'hop,', 'hop,', 'hop,', 'hop,'], during: 'hop', chords: ['C', 'C'], notes: twice<[number | null, number]>([[E4, 1], [F4, 1], [G4, 2]]) },
  { words: ['run-ning,', 'run-ning,', 'run-ning,', 'run-ning,', 'run-ning,', 'run-ning,'], during: 'run', chords: ['C', 'C'], notes: twice([...q(G4, A4, G4, F4), ...qn(E4, C4)]) },
  { words: ['now', 'we', 'stop,', 'now', 'we', 'stop.'], during: 'freeze', chords: ['G', 'C'], notes: twice<[number | null, number]>([[C4, 1], [G3, 1], [C4, 2]]) },
]
export const SONGS: Record<string, Song> = {
  walking: { id: 'walking', title: 'Walking, Walking', vi: 'Đi bộ, đi bộ', bpm: 126, bar: 4, video: 'P-uznC3AmaE', lines: [...walking, ...walking] },
  monkeys: { id: 'monkeys', title: 'Five Little Monkeys', vi: 'Năm chú khỉ con', bpm: 120, bar: 2, cast: 'monkeys', video: 'ZhODBFQ2-bQ', lines: [5, 4, 3, 2, 1].flatMap(monkeys) },
  hskt: { id: 'hskt', title: 'Head, Shoulders, Knees and Toes', vi: 'Đầu, vai, gối, chân', bpm: 116, bar: 4, video: 'RuqvGiZi0qg', lines: [...hskt, ...hskt] },
  happy: {
    id: 'happy', title: "If You're Happy and You Know It", vi: 'Nếu bạn vui', bpm: 100, bar: 4, pickup: 1, swing: 0.6, video: 'l4WNrvVjiTw',
    lines: [...verse(['clap', 'your', 'hands!'], 'clap'), ...verse(['stomp', 'your', 'feet!'], 'stomp'), ...verse(['nod', 'your', 'head!'], 'nod')],
  },
  skip: { id: 'skip', title: 'Skip to My Lou', vi: 'Nhảy chân sáo', bpm: 138, bar: 4, lines: skip },
}

/** the sung syllables of a line, in order; `word` is the index of the word each one belongs to */
export const syllables = (line: SongLine) => line.words.flatMap((w, word) => w.split('-').map((text) => ({ text, word })))
const beatsOf = (line: SongLine) => line.notes.reduce((s, n) => s + n[1], 0)

export type LineMap = { start: number; end: number; beat0: number; beats: number; syl: number[]; hits: { t: number; action: string }[] }
/** Where everything falls in time (seconds from the start of the song): the one clock the music, the words and the actions share. */
export function layout(song: Song) {
  const spb = 60 / song.bpm, sw = song.swing ?? 0.5
  const sec = (beat: number) => {
    const whole = Math.floor(beat + 1e-6), x = beat - whole
    return (whole + (x < 0.5 ? x * 2 * sw : sw + (x - 0.5) * 2 * (1 - sw))) * spb
  }
  let b = 0
  const lines: LineMap[] = song.lines.map((line) => {
    const beat0 = b, syl: number[] = []
    for (const [m, len] of line.notes) { if (m !== null) syl.push(sec(b)); b += len }
    if (syl.length !== syllables(line).length) throw new Error(`${song.id}: "${line.words.join(' ')}" has ${syllables(line).length} syllables for ${syl.length} notes`)
    return { start: sec(beat0), end: sec(b), beat0, beats: beatsOf(line), syl, hits: (line.hits ?? []).map((h) => ({ t: sec(beat0 + h.beat), action: h.action })) }
  })
  return { lines, total: sec(b), beats: b, sec }
}
