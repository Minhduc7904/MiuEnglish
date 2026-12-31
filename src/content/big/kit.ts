import type { SceneId } from '../../characters'
import type { Activity, ArtRef, Item, Level, TopicId } from '../types'

/* The big islands (2026-12-31, Miu: four words are too easy, an island may have twelve words or more if it comes in
   parts): twelve words in three parts. Each part (= one star) brings four new words, has its own look and its own
   games, and mixes in the words of the parts before it (`from: 'mix' | 'all'`). Each island lives in its own file. */
export type Voice = { file: string; text: string; voice: 'teach' | 'foxy'; rate?: string }
const PLAIN = ['learn', 'find', 'balloonPop', 'cinema', 'readPick', 'peekaboo']
export const part = (island: string, stars: 1 | 2 | 3, words: string[], skin: NonNullable<Level['skin']>, steps: Activity[]): Level =>
  ({ id: `${island}-${stars}`, stars, newItems: words, steps, newGames: [...new Set(steps.map((s) => s.type).filter((t) => !PLAIN.includes(t)))], skin })

type Opt = { sentence?: string; prompt?: string; scene?: SceneId; art?: ArtRef; more?: Record<string, string>; ing?: string }
/** a word that is not food (food words go in topics/food.ts): its picture is the thing with the same id, its clips are w_<id>, s_<id>, f_<id> */
export const word = (topic: TopicId, id: string, en: string, o: Opt = {}): Item => ({
  id, topic, en, scene: o.scene ?? 'playground', art: o.art ?? { k: 'prop', id },
  sentence: o.sentence, prompt: o.prompt ?? `Find the ${en}!`,
  clip: { w: `w_${id}`, s: o.sentence ? `s_${id}` : undefined, f: `f_${id}` },
  more: o.more, ing: o.ing,
})
/** Foxy's how-to-play line (clip how_<name>) */
export const howTo = (name: string, text: string): Voice => ({ file: `how_${name}`, text, voice: 'foxy', rate: '-10%' })
export const foxy = (file: string, text: string, rate = '-8%'): Voice => ({ file, text, voice: 'foxy', rate })
export const teach = (file: string, text: string, rate = '-15%'): Voice => ({ file, text, voice: 'teach', rate })
