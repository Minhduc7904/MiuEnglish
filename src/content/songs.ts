/* Traditional children's songs (public domain). The tune is played by the music box,
   the words are chanted by Foxy, and the companion performs the actions on the beat. */
export type SongLine = {
  words: string[]
  clip: string
  /** melody: [midi note or null for a rest, length in beats] */
  notes: [number | null, number][]
  /** how many beats the words take (the rest is for the actions) */
  sing: number
  /** rig one-shots fired on these beats */
  hits?: { beat: number; action: string }[]
  /** what the companion does while the line is sung */
  during?: string
}
export type Song = { id: string; title: string; vi: string; bpm: number; lines: SongLine[] }

const G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, F5 = 77
const q = (...m: number[]): [number | null, number][] => m.map((x) => [x, 0.5])
const two = (a: string) => [{ beat: 6, action: a }, { beat: 7, action: a }]
const verse = (key: string, tail: string[], action: string): SongLine[] => {
  const words = ['If', "you're", 'happy', 'and', 'you', 'know', 'it,', ...tail]
  const clip = `song_happy_${key}`
  return [
    { words, clip, sing: 6, hits: two(action), notes: [...q(G4, G4, C5, C5, C5, C5, C5, C5, B4, C5), [D5, 1], [null, 2]] },
    { words, clip, sing: 6, hits: two(action), notes: [...q(G4, G4, D5, D5, D5, D5, D5, D5, C5, D5), [E5, 1], [null, 2]] },
    { words: ['If', "you're", 'happy', 'and', 'you', 'know', 'it,', 'then', 'your', 'face', 'will', 'surely', 'show', 'it!'], clip: 'song_happy_mid', sing: 8, during: 'wave', notes: [...q(E5, E5, F5, F5, F5, F5, A4, A4, F5, F5, E5, E5, E5, D5, C5, C5)] },
    { words, clip, sing: 6, hits: two(action), notes: [...q(E5, E5, D5, D5, D5, C5, B4, B4, A4, B4), [C5, 1], [null, 2]] },
  ]
}
export const SONGS: Record<string, Song> = {
  happy: {
    id: 'happy', title: "If You're Happy and You Know It", vi: 'Nếu bạn vui', bpm: 96,
    lines: [...verse('clap', ['clap', 'your', 'hands!'], 'clap'), ...verse('stomp', ['stomp', 'your', 'feet!'], 'stomp'), ...verse('nod', ['nod', 'your', 'head!'], 'nod')],
  },
}
