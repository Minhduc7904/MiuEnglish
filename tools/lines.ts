/* Lists every voice clip the app needs and checks that the mp3 exists.
   npx tsx tools/lines.ts          → writes tools/lines.json (input of gen_audio.py)
   npx tsx tools/lines.ts --check  → exits 1 when a referenced clip is missing */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ITEMS } from '../src/content/islands'
import { SONGS } from '../src/content/songs'
import { ACTIONS, BEATS, NUM, VI_SAY } from '../src/content/topics/actions'

type Line = { file: string; text: string; lang: 'en' | 'vi'; voice: 'teach' | 'foxy'; rate?: string }
const L: Line[] = []
const teach = (file: string, text: string, rate = '-15%') => L.push({ file, text, lang: 'en', voice: 'teach', rate })
const foxy = (file: string, text: string, rate = '-5%') => L.push({ file, text, lang: 'en', voice: 'foxy', rate })
const vi = (file: string, text: string) => L.push({ file: `vi_${file}`, text, lang: 'vi', voice: 'foxy' })

for (const a of ACTIONS) {
  const key = a.id.slice(4)
  teach(a.id, a.en)
  foxy(`ss_${key}`, `Simon says: ${a.en.toLowerCase()}`)
  vi(a.id, VI_SAY[a.id])
  if (a.ing) { teach(`ing_${key}_he`, `He is ${a.ing}.`); teach(`ing_${key}_she`, `She is ${a.ing}.`) }
}
for (let n = 1; n <= 10; n++) teach(`num_${n}`, `${NUM[n][0].toUpperCase()}${NUM[n].slice(1)}!`, '-20%')
for (const b of BEATS) foxy(b.clip, b.en)
foxy('q_doing_he', 'What is he doing?', '-12%')
foxy('q_doing_she', 'What is she doing?', '-12%')
foxy('e_simon', "Let's play Simon says!")
foxy('e_nosimon', "Oops! Simon didn't say!")
foxy('e_listen', 'Good listening!')
foxy('e_dance', "Let's dance!")
foxy('e_count', 'Count with me!')
foxy('e_sing', "Let's sing!")
foxy('e_yes', 'Yes!')
const sung = new Set<string>()
for (const s of Object.values(SONGS)) for (const l of s.lines) if (!sung.has(l.clip)) { sung.add(l.clip); foxy(l.clip, l.words.join(' '), '+8%') }

vi('learn_act', 'Bé xem bạn nhỏ làm động tác, rồi nói theo nhé!')
vi('find_act', 'Nghe Foxy nói, rồi chạm vào bạn đang làm đúng nhé!')
vi('copy', 'Bé đứng dậy, xem bạn làm mẫu rồi làm theo nhé!')
vi('simon', 'Khi nghe Simon says thì bé làm theo. Không nghe Simon says thì bé đứng im nhé!')
vi('simon_no', 'Foxy chưa nói Simon says, nên mình đứng im nhé!')
vi('simon_yes', 'Có Simon says rồi, bé làm theo nào!')
vi('rhythm', 'Bé gõ vào trống đúng số lần Foxy nói nhé!')
vi('rhythm_no', 'Chưa đúng số lần rồi. Bé đếm lại nhé!')
vi('doing', 'Bạn nhỏ đang làm gì nhỉ? Bé chọn câu đúng nhé!')
vi('freeze', 'Nhạc bật thì bé nhảy. Nhạc tắt thì bé đứng im như tượng, rồi chạm vào bông tuyết nhé!')
vi('song', 'Mình cùng hát và làm động tác theo bạn nhỏ nào!')
vi('star', 'Bé vừa nhận thêm một ngôi sao của đảo rồi!')
vi('perfect', 'Bé không sai lần nào. Hoàn hảo!')
vi('island', 'Mỗi ngôi sao là một chặng khó hơn. Bé chọn một chặng để chơi nhé!')
vi('soon', 'Chỗ này sắp mở rồi. Bé chờ thêm một chút nhé!')
vi('lock_level', 'Bé chơi xong chặng trước để mở chặng này nhé!')

const AUDIO = 'public/audio'
if (process.argv.includes('--check')) {
  const need = new Set(L.map((l) => l.file))
  for (const i of ITEMS) for (const c of Object.values(i.clip)) if (c) need.add(c)
  for (const i of ITEMS) need.add(i.move.clip)
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.tsx?$/.test(e.name) ? [join(d, e.name)] : []))
  for (const f of walk('src')) {
    const src = readFileSync(f, 'utf8')
    for (const m of src.matchAll(/\bvi\('([a-z_]+)'\)/g)) need.add(`vi_${m[1]}`)
    for (const m of src.matchAll(/'((?:e|q)_[a-z_]+)'/g)) need.add(m[1])
  }
  const missing = [...need].filter((n) => !existsSync(join(AUDIO, `${n}.mp3`))).sort()
  console.log(missing.length ? `MISSING ${missing.length} clips:\n${missing.join(' ')}` : `audio ok: ${need.size} clips referenced, all present`)
  process.exit(missing.length ? 1 : 0)
}
writeFileSync('tools/lines.json', JSON.stringify(L, null, 1))
console.log(`${L.length} lines → tools/lines.json`)
