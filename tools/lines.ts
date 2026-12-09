/* Lists every voice clip the app needs and checks that the mp3 exists.
   npx tsx tools/lines.ts          → writes tools/lines.json (input of gen_audio.py)
   npx tsx tools/lines.ts --check  → exits 1 when a referenced clip is missing */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ITEMS } from '../src/content/islands'
import { ACTIONS, BEATS, BEATS_BIG, NUM, VI_SAY } from '../src/content/topics/actions'
import { BODY, FEELINGS, ROBOT_PARTS, robotNeeds } from '../src/content/topics/body'
import { NUMBERS, NUM_VI, THINGS } from '../src/content/topics/numbers'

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
for (const b of [...BEATS, ...BEATS_BIG]) foxy(b.clip, b.en)
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
for (const x of NUMBERS) {
  const n = x.n!
  if (n > 10) teach(`num_${n}`, `${cap(x.en)}!`, '-20%')
  foxy(`show_${n}`, `Show me ${x.en}!`, '-10%')
  if (n <= 10) { foxy(`fingers_${n}`, `Show me ${x.en} ${n === 1 ? 'finger' : 'fingers'}!`, '-10%'); foxy(`pop_${n}`, `Pop number ${x.en}!`, '-10%') }
  if (n >= 3 && n <= 8) teach(`im_${n}`, `I'm ${x.en}.`)
  vi(`num_${n}`, `Số ${NUM_VI[n]}.`)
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
  vi(`part_${part}`, `${cap(b.vi)}.`)
}
for (const f of FEELINGS) {
  teach(`w_${f.id}`, `${cap(f.en)}.`, '-22%')
  teach(`s_${f.id}`, f.sentence!)
  vi(f.id, `${cap(f.vi)}.`)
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
vi('learn_num', 'Mình cùng học số nhé! Bé chạm vào từng số để nghe, rồi đếm táo cùng Foxy.')
vi('learn_body', 'Mình cùng xem bạn nhỏ nhé! Bé nghe rồi làm theo bạn nào.')
vi('find_num', 'Bé nghe Foxy đọc số rồi chạm vào ô số đúng nhé!')
vi('fingers', 'Bé chạm vào bàn tay giơ đúng số ngón nhé!')
vi('howmany', 'Có bao nhiêu nhỉ? Bé chạm vào từng hình để đếm, rồi chọn số đúng nhé!')
vi('howmany_body', 'Bạn nhỏ có mấy mắt, mấy tai nhỉ? Bé chạm để đếm rồi chọn số đúng nhé!')
vi('count_again', 'Chưa đúng rồi. Bé đếm lại thật chậm nhé!')
vi('pop', 'Bé nghe Foxy đọc số rồi chạm vào quả bóng bay có số đó nhé!')
vi('pop_any', 'Bé nghe Foxy nói rồi chạm vào đúng quả bóng bay nhé!')
vi('dots', 'Bé chạm vào các số theo thứ tự từ một đến mười để nối thành hình nhé!')
vi('dots_no', 'Chưa đúng thứ tự rồi. Bé tìm số tiếp theo nhé!')
vi('follow', 'Bé giúp bạn ếch nhảy qua ao nhé! Chạm vào lá sen theo đúng thứ tự các số.')
vi('more', 'Bé đếm hai nhóm rồi chạm vào nhóm Foxy hỏi nhé!')
vi('more_no', 'Chưa đúng. Bé tìm nhóm nhiều hơn nhé!')
vi('fewer_no', 'Chưa đúng. Bé tìm nhóm ít hơn nhé!')
vi('howold', 'Bạn ấy mấy tuổi nhỉ? Bé đếm số nến trên bánh rồi chọn câu trả lời nhé!')
vi('where', 'Bé nghe Foxy hỏi rồi chạm vào đúng chỗ trên bạn nhỏ nhé!')
vi('touch', 'Bé nghe rồi chạm vào đúng chỗ trên người mình giống bạn nhỏ nhé!')
vi('feel', 'Bạn nhỏ đang thấy thế nào nhỉ? Bé nhìn khuôn mặt bạn rồi chọn câu đúng nhé!')
vi('build', 'Mình cùng lắp rô bốt nhé! Bé nghe xem rô bốt cần gì rồi chọn đúng bộ phận.')
vi('star', 'Bé vừa nhận thêm một ngôi sao của đảo rồi!')
vi('perfect', 'Bé không sai lần nào. Hoàn hảo!')
vi('island', 'Mỗi ngôi sao là một chặng khó hơn. Bé chọn một chặng để chơi nhé!')
vi('soon', 'Chỗ này sắp mở rồi. Bé chờ thêm một chút nhé!')
vi('lock_level', 'Bé chơi xong chặng trước để mở chặng này nhé!')

const AUDIO = 'audio-src'
if (process.argv.includes('--check')) {
  const need = new Set(L.map((l) => l.file))
  for (const i of ITEMS) for (const c of Object.values(i.clip)) if (c) need.add(c)
  for (const i of ITEMS) if (i.move) need.add(i.move.clip)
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
