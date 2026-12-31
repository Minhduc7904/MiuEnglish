import type { Island, Item } from '../types'
import { type Voice, foxy, howTo, part, word } from './kit'

/* Clean Hands: washing hands (video "The Hand Washing Song"), drying, getting ready in the morning. */
const w = (id: string, en: string, prompt: string, sentence: string) => word('clean', `clean_${id}`, en, { prompt, sentence })
export const CLEAN_ITEMS: Item[] = [
  w('wash', 'wash', 'Wash your hands!', 'Wash your hands.'), w('wet', 'wet', 'Wet your hands!', 'My hands are wet.'),
  w('soap', 'soap', 'Find the soap!', 'This is soap.'), w('scrub', 'scrub', 'Scrub your hands!', 'Scrub, scrub, scrub.'),
  w('rinse', 'rinse', 'Rinse your hands!', 'Rinse your hands.'), w('dry', 'dry', 'Dry your hands!', 'My hands are dry.'),
  w('towel', 'towel', 'Find the towel!', 'This is a towel.'), w('bubbles', 'bubbles', 'Find the bubbles!', 'I see bubbles.'),
  w('toothbrush', 'toothbrush', 'Find the toothbrush!', 'This is a toothbrush.'), w('toothpaste', 'toothpaste', 'Find the toothpaste!', 'This is toothpaste.'),
  w('comb', 'comb', 'Find the comb!', 'This is a comb.'), w('mirror', 'mirror', 'Find the mirror!', 'This is a mirror.'),
]
const ids = (...k: string[]) => k.map((x) => `clean_${x}`)
/** what the friend at the mirror asks for in the morning game */
export const MORNING_ASKS = ['toothpaste', 'toothbrush', 'comb', 'mirror', 'towel', 'soap']
export const CLEAN_LINES: Voice[] = [
  howTo('germs', 'Oh no, germs! Listen to me. Tap the right picture. Then wash the hands!'),
  foxy('cl_do_tap', 'Turn on the water!'),
  foxy('cl_do_pump', 'Press the soap!'),
  foxy('cl_do_rub', 'Now rub the hands! Scrub, scrub, scrub!'),
  foxy('cl_clean', 'Nice and clean!'),
  howTo('blow', "Let's blow bubbles! Press and hold the wand. Then let go!"),
  howTo('blow_pop', 'Now listen! Pop the right bubble.'),
  howTo('foggy', 'The mirror is foggy! Rub it with your finger. What is hiding?'),
  howTo('foggy_pick', 'Now tap the right word.'),
  howTo('petbath', 'Your friend is muddy! Listen to me. Then pick the right thing.'),
  howTo('petbath_do', 'Now rub your friend with it!'),
  foxy('cl_do_hold', 'Press and hold for water!'),
  howTo('morning', 'Good morning! Listen to your friend. Then give your friend the right thing.'),
  howTo('morning_do', 'Now help your friend! Rub with your finger.'),
  foxy('cl_do_squeeze', 'Press and hold to squeeze!'),
  ...MORNING_ASKS.map((w) => foxy(`cl_ask_${w}`, `${w[0].toUpperCase()}${w.slice(1)}, please!`, '-10%')),
]
export const clean: Island = {
  id: 'clean', title: 'Clean Hands', tone: 'sky', host: { k: 'prop', id: 'clean_soap' }, scene: 'playground', music: 'body',
  levels: [
    part('clean', 1, ids('wash', 'wet', 'soap', 'scrub'), { find: 'sink', pop: 'bubble' },
      [{ type: 'learn' }, { type: 'find' }, { type: 'germs' }, { type: 'balloonPop', n: 4 }, { type: 'cinema', video: 'clean' }]),
    part('clean', 2, ids('rinse', 'dry', 'towel', 'bubbles'), { find: 'bath', pop: 'bubble' },
      [{ type: 'learn' }, { type: 'blowBubbles' }, { type: 'petBath', from: 'mix' }, { type: 'find', from: 'mix', n: 6 }]),
    part('clean', 3, ids('toothbrush', 'toothpaste', 'comb', 'mirror'), { find: 'morning', pop: 'balloon' },
      [{ type: 'learn' }, { type: 'foggyMirror', from: 'all' }, { type: 'morning' }, { type: 'readPick', from: 'all', n: 6 }, { type: 'balloonPop', from: 'all', n: 6 }]),
  ],
}
