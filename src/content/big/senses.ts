import { bodyIds } from '../topics/body'
import type { Island, Item } from '../types'
import { type Voice, foxy, howTo, part, teach, word } from './kit'

/* Five Senses (video "Five Senses"): what I do with my eyes, ears, nose, tongue and hands. */
const w = (id: string, en: string, prompt: string, sentence: string) => word('senses', `sense_${id}`, en, { prompt, sentence })
export const SENSES_ITEMS: Item[] = [
  w('see', 'see', 'See!', 'I see with my eyes.'), w('hear', 'hear', 'Hear!', 'I hear with my ears.'),
  w('smell', 'smell', 'Smell!', 'I smell with my nose.'), w('taste', 'taste', 'Taste!', 'I taste with my tongue.'),
  w('touch', 'touch', 'Touch!', 'I touch with my hands.'), w('tongue', 'tongue', 'Find the tongue!', 'This is my tongue.'),
  w('loud', 'loud', 'Find loud!', 'It is loud.'), w('quiet', 'quiet', 'Find quiet!', 'It is quiet.'),
]
const ids = (...k: string[]) => k.map((x) => `sense_${x}`)
/** what comes out of the mystery box, and the sense it goes to (clip sn_<sense>_<thing>) */
export const BOX_THINGS: [sense: string, thing: string, pic: string, text: string][] = [
  ['smell', 'flower', 'sn_flower', 'I smell a flower!'], ['see', 'flower', 'sn_flower', 'I see a flower!'],
  ['hear', 'bell', 'sn_bell', 'I hear a bell!'], ['see', 'bell', 'sn_bell', 'I see a bell!'],
  ['taste', 'icecream', 'food_icecream', 'I taste ice cream!'], ['see', 'icecream', 'food_icecream', 'I see ice cream!'],
  ['hear', 'drum', 'sn_drum', 'I hear a drum!'], ['see', 'rainbow', 'sn_rainbow', 'I see a rainbow!'], ['see', 'star', 'sn_star', 'I see a star!'],
  ['taste', 'cake', 'food_cake', 'I taste cake!'], ['smell', 'cake', 'food_cake', 'I smell cake!'], ['smell', 'sock', 'sn_sock', 'I smell a sock!'],
  ['taste', 'lemon', 'sn_lemon', 'I taste a lemon!'],
  ['touch', 'teddy', 'sn_teddy', 'I touch a teddy!'], ['touch', 'feather', 'sn_feather', 'I touch a feather!'],
]
const PARTS = ['eyes', 'ears', 'nose', 'tongue', 'hands']
export const SENSES_LINES: Voice[] = [
  howTo('mysterybox', 'A mystery box! Listen to me. Then drag the thing to the eyes, the ears, the nose or the tongue.'),
  howTo('mysterybox_hard', 'Now listen to one word. Then drag the thing to the right place.'),
  ...[...new Map(BOX_THINGS.map(([s, t, , text]) => [`sn_${s}_${t}`, text])).entries()].map(([f, text]) => teach(f, text, '-12%')),
  howTo('spyglass', 'It is dark! Move the magic glass and look. Find what I say!'),
  ...PARTS.map((p) => foxy(`sn_find_${p}`, `Find the ${p}!`, '-10%')),
  howTo('whatsound', 'Listen! Who makes that sound? Tap the right hiding place.'),
  foxy('q_loudquiet', 'Is it loud, or quiet?', '-12%'),
  howTo('tastetest', 'Your friend wants to taste. Listen! Then drag the food to the tongue.'),
  howTo('tastetest_use', 'Now listen, and tap the right place on your friend.'),
  ...PARTS.map((p) => foxy(`sn_use_${p}`, `Use your ${p}!`, '-10%')),
  foxy('sn_sour', 'Ooh! It is sour!'), foxy('sn_sweet', 'Mmm! It is sweet!'), foxy('sn_yum', 'Yum, yum!'),
]
export const senses: Island = {
  id: 'senses', title: 'Five Senses', tone: 'violet', host: { k: 'prop', id: 'sense_see' }, scene: 'meadow', music: 'body',
  levels: [
    part('senses', 1, ids('see', 'hear', 'smell', 'taste'), { find: 'senses', pop: 'balloon' },
      [{ type: 'learn' }, { type: 'find' }, { type: 'mysteryBox' }, { type: 'balloonPop', n: 4 }, { type: 'cinema', video: 'senses' }]),
    part('senses', 2, [...ids('touch'), ...bodyIds('eyes', 'ears', 'nose')], { find: 'explore', pop: 'bubble' },
      [{ type: 'learn' }, { type: 'spyglass', from: 'mix', n: 5 }, { type: 'mysteryBox', from: 'all', hard: true }, { type: 'find', from: 'mix', n: 6 }]),
    part('senses', 3, [...ids('tongue'), ...bodyIds('hands'), ...ids('loud', 'quiet')], { find: 'sound', pop: 'hotair' },
      [{ type: 'learn' }, { type: 'whatSound' }, { type: 'tasteTest' }, { type: 'readPick', from: 'all', n: 6 }, { type: 'balloonPop', from: 'all', n: 6 }]),
  ],
}
