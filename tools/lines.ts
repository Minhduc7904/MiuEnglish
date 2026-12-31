/* Lists every voice clip the app needs and checks that the mp3 exists.
   npx tsx tools/lines.ts          → writes tools/lines.json (input of gen_audio.py)
   npx tsx tools/lines.ts --check  → exits 1 when a referenced clip is missing */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ITEMS } from '../src/content/islands'
import { ACTIONS, BEATS, BEATS_BIG, NUM } from '../src/content/topics/actions'
import { BODY, FEELINGS, ROBOT_PARTS, robotNeeds } from '../src/content/topics/body'
import { NUMBERS, THINGS } from '../src/content/topics/numbers'
import { ANIMALS, ANIMALS3, NOISE, article } from '../src/content/topics/animals'
import { COLORS, MIXES, WHAT_COLOR } from '../src/content/topics/colors'
import { COUNT_FOOD, FOOD } from '../src/content/topics/food'
import { HIDERS, PLACES, SHAPES, TOYS } from '../src/content/topics/toys'
import { CLOTHES, WEATHER } from '../src/content/topics/weather'
import { VERB_ITEMS, verbIng } from '../src/content/topics/verbs'
import { MANNERS } from '../src/content/topics/noodle'
import { BIG_ITEMS, BIG_LINES } from '../src/content/big'

type Line = { file: string; text: string; lang: 'en'; voice: 'teach' | 'foxy'; rate?: string }
const L: Line[] = []
const teach = (file: string, text: string, rate = '-15%') => L.push({ file, text, lang: 'en', voice: 'teach', rate })
const foxy = (file: string, text: string, rate = '-5%') => L.push({ file, text, lang: 'en', voice: 'foxy', rate })
/** Foxy tells how to play a game (short, slow, simple English) */
const how = (file: string, text: string) => foxy(`how_${file}`, text, '-10%')

for (const a of ACTIONS) {
  const key = a.id.slice(4)
  teach(a.id, a.en)
  foxy(`ss_${key}`, `Simon says: ${a.en.toLowerCase()}`)
  if (a.ing) { teach(`ing_${key}_he`, `He is ${a.ing}.`); teach(`ing_${key}_she`, `She is ${a.ing}.`) }
}
for (let n = 1; n <= 10; n++) teach(`num_${n}`, `${NUM[n][0].toUpperCase()}${NUM[n].slice(1)}!`, '-20%')
for (const b of [...BEATS, ...BEATS_BIG]) foxy(b.clip, b.en)
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
for (const x of NUMBERS) {
  const n = x.n!
  if (n > 10) teach(`num_${n}`, `${cap(x.en)}!`, '-20%')
  foxy(`show_${n}`, `Show me ${x.en}!`, '-10%')
  if (n <= 10) { foxy(`fingers_${n}`, `Show me ${x.en} ${n === 1 ? 'finger' : 'fingers'}!`, '-10%'); foxy(`pop_${n}`, `Pop number ${x.en}!`, '-10%') }
  if (n >= 3 && n <= 8) teach(`im_${n}`, `I'm ${x.en}.`)
}
for (const t of [...THINGS, 'eyes', 'ears', 'nose', 'hands', 'fingers']) foxy(`hm_${t}`, `How many ${t === 'nose' ? 'noses' : t}?`, '-10%')
foxy('q_more', 'Which has more?', '-10%')
foxy('q_fewer', 'Which has fewer?', '-10%')
foxy('q_howold', 'How old are you?', '-12%')
foxy('q_feel', 'How do you feel?', '-12%')
for (const b of BODY) {
  const part = b.id.slice(5)
  teach(`part_${part}`, `${cap(part)}.`, '-22%')
  teach(`s_part_${part}`, b.sentence!)
  foxy(`where_${part}`, b.prompt, '-10%')
  foxy(`touch_${part}`, b.move!.en, '-10%')
}
for (const f of FEELINGS) {
  teach(`w_${f.id}`, `${cap(f.en)}.`, '-22%')
  teach(`s_${f.id}`, f.sentence!)
}
for (const p of ROBOT_PARTS) foxy(`robot_${p}`, robotNeeds(p), '-8%')
foxy('e_robot', 'Hello! I am a robot!')
foxy('q_doing_he', 'What is he doing?', '-12%')
foxy('q_doing_she', 'What is she doing?', '-12%')
foxy('e_simon', "Let's play Simon says!")
foxy('e_nosimon', "Oops! Simon didn't say!")
foxy('e_listen', 'Good listening!')
foxy('e_dance', "Let's dance!")
foxy('e_count', 'Count with me!')
foxy('e_sing', "Let's sing!")
foxy('e_yes', 'Yes!')


/* ── islands added 2026-12: colours, food, more animals, toys and shapes, weather and clothes ── */
for (const a of ANIMALS.filter((x) => ANIMALS3.includes(x.id))) {
  teach(`w_${a.id}`, `${cap(a.en)}.`, '-22%')
  teach(`s_${a.id}`, a.sentence!)
  if (NOISE[a.id]) teach(`n_${a.id}`, NOISE[a.id], '-10%')
  foxy(`f_${a.id}`, a.prompt, '-10%')
  foxy(`y_${a.id}`, `Yes! It's ${article(a.id)} ${a.id}!`)
  foxy(`m_${a.id}`, a.move!.en, '-8%')
}
for (const a of ANIMALS) foxy(`isit_${a.id}`, `Is it ${article(a.id)} ${a.id}?`, '-10%')
foxy('home_farm', 'It lives on the farm.', '-10%')
foxy('home_jungle', 'It lives in the jungle.', '-10%')
foxy('home_water', 'It lives in the water.', '-10%')
const thing = (x: (typeof FOOD)[number]) => {
  teach(x.clip.w, `${cap(x.en)}.`, '-22%')
  teach(x.clip.s!, x.sentence!)
  if (x.clip.f !== x.clip.s) foxy(x.clip.f, x.prompt, '-10%')
}
for (const c of COLORS) {
  thing(c)
  foxy(c.more!.train, `Put the ${c.en} star on the train!`, '-10%')
  foxy(c.more!.paint, `Color it ${c.en}!`, '-10%')
}
for (const w of WHAT_COLOR) foxy(`wc_${w.what}`, `What color is the ${w.en}?`, '-10%')
for (const [a, b] of MIXES) foxy(`mix_${a}_${b}`, `What do ${a} and ${b} make?`, '-12%')
const countable = (x: { more?: Record<string, string> }) => /^an? /.test(x.more!.want)
for (const f of FOOD) {
  thing(f)
  foxy(f.more!.train, `Put the ${f.en} on the train!`, '-10%')
  foxy(f.more!.feed, `I want ${f.more!.want}, please!`, '-10%')
  foxy(f.more!.isit, f.en === 'grapes' ? 'Are these grapes?' : `Is it ${countable(f) ? f.more!.want : f.en}?`, '-10%')
  if (COUNT_FOOD.includes(f.id) && f.plural !== 'apples') foxy(`hm_${f.plural}`, `How many ${f.plural}?`, '-10%')
}
for (const t of TOYS) { thing(t); if (t.more!.train) foxy(t.more!.train, `Put the ${t.en} on the train!`, '-10%'); foxy(t.more!.isit, t.en === 'blocks' ? 'Are these blocks?' : `Is it a ${t.en}?`, '-10%') }
for (const s of SHAPES) { thing(s); foxy(s.more!.train, `Put the ${s.en} on the train!`, '-10%') }
for (const p of PLACES) { teach(p.clip.w, `${cap(p.en)}.`, '-22%'); teach(p.clip.s!, p.sentence!) }
for (const h of HIDERS) for (const p of PLACES) foxy(`put_${h}_${p.en}`, `Put the ${TOYS.find((t) => t.id === `toy_${h}`)!.en} ${p.en} the box!`, '-12%')
for (const w of WEATHER) thing(w)
for (const c of CLOTHES) { thing(c); foxy(c.more!.puton, `Put on your ${c.en}!`, '-10%') }
foxy('q_color', 'What color is it?', '-10%')
foxy('q_what', 'What is it?', '-10%')
foxy('q_weather', "What's the weather like?", '-12%')
foxy('q_odd', 'Which one is different?', '-10%')
foxy('q_wear', 'When do you wear it?', '-12%')
foxy('q_live', 'Where does it live?', '-12%')
foxy('q_where', 'Where is it?', '-12%')
foxy('e_yummy', 'Yummy!')
foxy('e_bingo', 'Bingo!')
foxy('e_yesitis', 'Yes, it is!')
foxy('e_noitisnt', "No, it isn't!")
foxy('e_peekaboo', 'Peekaboo!')
foxy('e_splash', 'Splash!')
foxy('e_spin', 'Spin the wheel!')
foxy('e_lookgood', 'You look great!')
foxy('e_fast', 'So fast!')
how('learn_thing', "Let's learn new words! Tap the picture to hear it. Then say it with me.")
how('peekaboo', "Peekaboo! Who is hiding? Listen, then tap the right friend.")
how('paint', "Let's paint! Listen for the color. Then tap the right paint pot.")
how('whatcolor', "What color is it? Look, then tap the right color.")
how('mixcolor', "Let's mix colors! What color do they make? Tap it.")
how('train', "The train is here! Listen, then drag the right thing onto the train.")
foxy('e_allaboard', 'All aboard! Choo choo!')
how('feed', "Your friend is hungry! Listen, then drag the right food to the mouth.")
how('sort_home', "Where do the animals live? Drag each animal to its home.")
how('sort_color', "Let's sort by color! Drag each thing to the right paint pot.")
how('sort_wear', "Is it for a hot day or a cold day? Drag it to the sun or to the snowflake.")
how('puzzle', "Oh no! The picture is in four pieces. Drag each piece to its place.")
how('shapes', "The box has a hole. Listen, then drag the right shape into the box.")
how('hideseek', "Listen to me. Drag the toy in the box, on the box, or under the box.")
how('wheel', "Tap the wheel to see the weather. Then tap the right answer.")
how('dressup', "Let's get dressed! Listen, then drag the clothes to your friend.")
how('dressup_weather', "Look at the weather. Then drag the right clothes to your friend.")
how('readpick', "Look at the picture. Then tap the right word. Tap the speaker to hear it.")
how('yesno', "I ask, you answer! Tap Yes, or tap No.")
how('bingo', "Let's play Bingo! Listen, then tap the picture. Fill one line to win!")
how('oddone', "One is different. Can you find it? Tap it!")
how('quickfire', "Quick, quick! Listen, and tap the right picture fast!")
how('howmany_food', "How many are there? Tap each one to count. Then tap the number.")
how('playroom', "This is the play corner! Pick a game you like.")
how('songroom', "This is the song corner! Pick a song. Sing and dance with us!")
how('need_net', "This song needs the internet. Ask Mom or Dad for help.")
how('try_again', "Not quite. Try again!")

how('learn_act', "Watch your friend move. Then say it too!")
how('find_act', "Listen to me. Then tap the friend who is doing it.")
how('copy', "Stand up! Watch your friend. Then do the same!")
how('simon', "Listen for Simon says. Then you do it. No Simon says? Then stay still!")
how('simon_no', "I did not say Simon says. So we stay still!")
how('simon_yes', "I said Simon says. So do it!")
how('rhythm', "Listen for the number. Then tap the drum that many times.")
how('rhythm_no', "Not quite. Count again!")
how('doing', "What is your friend doing? Tap the right answer.")
how('freeze', "Music on, you dance! Music off, you freeze! Then tap the snowflake.")
how('song', "Let's sing and move with our friend!")
how('learn_num', "Let's learn numbers! Tap each number to hear it. Then count the apples with me.")
how('learn_body', "Look at your friend! Listen, then do the same.")
how('find_num', "Listen for the number. Then tap it.")
how('fingers', "Tap the hands that show the right number of fingers.")
how('howmany', "How many are there? Tap each one to count. Then tap the number.")
how('howmany_body', "How many eyes? How many ears? Tap to count. Then tap the number.")
how('count_again', "Not quite. Count again, slowly.")
how('pop', "Listen for the number. Then pop the balloon with that number.")
how('pop_any', "Listen to me. Then pop the right balloon.")
how('dots', "Tap the numbers in order, from one to ten, to make a picture.")
how('dots_no', "Not that one. Find the next number!")
how('follow', "Help the frog cross the pond! Tap the lily pads in number order.")
how('more', "Count the two groups. Then tap the one I ask for.")
how('more_no', "Not quite. Find the group with more.")
how('fewer_no', "Not quite. Find the group with fewer.")
how('howold', "How old is your friend? Count the candles on the cake. Then tap the answer.")
how('where', "Listen to me. Then tap the right place on your friend.")
how('touch', "Listen, then touch your own body, just like your friend!")
how('feel', "How does your friend feel? Look at the face. Then tap the answer.")
how('build', "Let's build a robot! Listen. What does the robot need? Tap it.")
how('star', "You got a new star!")
how('perfect', "No mistakes. Perfect!")
how('island', "Each star is a level with new games. Pick one to play!")
how('soon', "This one is coming soon. Please wait a little!")
how('lock_level', "Finish the level before this one first!")

/* ── action words (talking flashcards), 2026-12-13 ── */
for (const v of VERB_ITEMS) {
  teach(v.clip.w, `${v.en[0].toUpperCase()}${v.en.slice(1)}.`, '-20%')
  teach(v.more!.he, verbIng(v.ing!, 'he'))
  teach(v.more!.she, verbIng(v.ing!, 'she'))
  foxy(v.move!.clip, v.move!.en, '-8%')
}
how('flash', "Let's watch the talking cards! Listen, then say it out loud.")
how('flash_done', "Great job! Now let's play with these words.")
/* ── video islands (Noodle & Pals), 2026-12-30: the shop, the little waiter, presents, movie time ── */
for (const m of MANNERS) {
  teach(m.clip.w, m.en.replace('.', '!'), '-18%')
  foxy(m.clip.f, `Find: ${m.en.replace('.', '!')}`, '-10%')
}
/* ── big islands (content/big), 2026-12-31: their words that are not food, and the lines of their games ── */
for (const b of BIG_ITEMS) {
  teach(b.clip.w, `${cap(b.en)}.`, '-22%')
  if (b.clip.s) teach(b.clip.s, b.sentence!)
  foxy(b.clip.f, b.prompt, '-10%')
}
for (const l of BIG_LINES) L.push({ ...l, lang: 'en' })
// the friends (customers, guests) talk with Foxy's voice
foxy('pal_hello', 'Hello!')
foxy('pal_and', 'And...', '-8%')
teach('juice_done', 'Here is your juice!', '-10%')
how('tongs', 'You work at the buffet! Listen to your friend. Then put the food on the plate with the tongs.')
how('juice', 'This is your juice bar! Listen to your friend. Then put the fruit in the blender.')
how('juice_go', 'Now press the big button!')
how('pop_bubble', 'Listen to me. Then pop the right bubble.')
how('pop_gift', 'Listen to me. Then tap the right present.')
foxy('pal_no', 'No, thank you.', '-8%')
foxy('pal_yum', 'Yum, yum! Thank you!', '-8%')
foxy('pal_here', 'Here you are!', '-10%')
foxy('pal_thanks', 'Thank you!', '-10%')
foxy('pal_welcome', "You're welcome!", '-10%')
foxy('shop_new', 'Wow! Something new for your shop!')
foxy('present_give', 'Give the present to your friend!', '-10%')
foxy('q_say', 'What do you say?', '-12%')
foxy('e_full', "I'm full!", '-8%')
foxy('e_movie', 'That was fun!')
how('shop', "This is your shop! Listen to your friend. Then give your friend the right food.")
how('shop_pay', "Your friend pays with coins. Put the coins in the jar!")
how('waiter', "Three hungry friends! Listen. Who wants what?")
how('waiter_serve', "Now drag each dish to the friend who wants it. Tap a friend to hear again.")
how('present', "Let's give presents! Listen to the friends. Then tap what you say.")
how('cinema', "Movie time! Tap the big button and sing along!")
/* said all over the app (these had Vietnamese clips made before this file listed them) */
how('title', "Let's learn English together!")
how('pick', 'Pick an island to play!')
how('locked', 'This island is locked. First, get a star on the island before this one!')
how('wrong', 'Oops! Try again!')
how('sticker', 'You got new stickers!')
how('learn', 'Tap the animal to hear it. Then say its name with me!')
how('learn_all', 'You saw them all! Now tap Play.')
how('find', 'Listen to me. Then tap the right picture.')
how('review', "Let's play with the old words too! Listen, then tap the right picture.")
how('go', 'Stand up! Watch, then move like that too!')
how('move_done', 'Great moving! Now tap Done.')
how('memory', 'Flip two cards. Find the picture and its word.')
how('mem_ok', "It's a match!")
how('mem_wrong', 'Not a match. Try again!')
how('album', 'These are your stickers! Tap one to hear it.')
how('album_empty', 'No stickers yet. Play a level to get some!')

const AUDIO = 'audio-src'
if (process.argv.includes('--check')) {
  const need = new Set(L.map((l) => l.file))
  for (const i of ITEMS) for (const c of Object.values(i.clip)) if (c) need.add(c)
  for (const i of ITEMS) if (i.move) need.add(i.move.clip)
  for (const i of ITEMS) for (const c of Object.values(i.more ?? {})) if (/^[a-z]+_[a-z0-9_]+$/.test(c)) need.add(c)
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.tsx?$/.test(e.name) ? [join(d, e.name)] : []))
  for (const f of walk('src')) {
    const src = readFileSync(f, 'utf8')
    for (const m of src.matchAll(/\bhow\('([a-z_]+)'\)/g)) need.add(`how_${m[1]}`)
    for (const m of src.matchAll(/'((?:e|q)_[a-z_]+)'/g)) need.add(m[1])
  }
  const missing = [...need].filter((n) => !existsSync(join(AUDIO, `${n}.mp3`))).sort()
  console.log(missing.length ? `MISSING ${missing.length} clips:\n${missing.join(' ')}` : `audio ok: ${need.size} clips referenced, all present`)
  process.exit(missing.length ? 1 : 0)
}
writeFileSync('tools/lines.json', JSON.stringify(L, null, 1))
console.log(`${L.length} lines → tools/lines.json`)
