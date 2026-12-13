// Packs the voice clips in audio-src/ into a few binary files (public/audio/<group>-<hash>.mp3, clips back to back, itself a playable mp3) and writes
// src/lib/audioIndex.json = where each clip sits inside its pack. One file per clip would mean 500+ files to
// host and precache; five packs load faster and stay under hosting limits.   node tools/pack_audio.mjs
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'

const SRC = 'audio-src', OUT = 'public/audio'
const ANIMALS = 'cat|dog|duck|cow|pig|bird|fish|frog|monkey|lion|elephant|rabbit|horse|sheep|chicken|tiger|bear|mouse|giraffe'
const GROUPS = [
  ['verbs', /^((vi_)?vb_|go_vb_|ing_vb_)/],
  ['move', /^(act_|ss_|ing_|x_|vi_act_|song_happy)/],
  ['numbers', /^(num_|show_|fingers_|pop_|im_|hm_|vi_num_|song_monkeys)/],
  ['body', /^(part_|s_part_|where_|touch_|vi_part_|[ws]_feel_|vi_feel_|robot_|song_hskt)/],
  ['animals', new RegExp(`^((w|s|n|f|y|m|vi|isit)_(${ANIMALS})|home_.*)$`)],
  ['colors', /^((w|s|f|vi|catch)_col_|paint_|wc_|mix_)/],
  ['food', /^((w|s|f|vi|catch|isit)_food_|feed_|hm_(bananas|oranges|carrots))/],
  ['toys', /^((w|s|f|vi|catch|isit)_(toy|shape|place)_|put_)/],
  ['weather', /^((w|s|f|vi)_(wx|clo)_|puton_)/],
  ['core', /./],
]
const names = readdirSync(SRC).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort()
const packs = GROUPS.map(([g]) => ({ g, parts: [], size: 0 }))
const clips = {}
for (const n of names) {
  const k = GROUPS.findIndex(([, re]) => re.test(n))
  const buf = readFileSync(`${SRC}/${n}.mp3`)
  clips[n] = [k, packs[k].size, buf.length]
  packs[k].parts.push(buf); packs[k].size += buf.length
}
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true })
const files = packs.map((p) => {
  const all = Buffer.concat(p.parts)
  const file = `${p.g}-${createHash('sha256').update(all).digest('hex').slice(0, 8)}.mp3`
  writeFileSync(`${OUT}/${file}`, all)
  return file
})
writeFileSync('src/lib/audioIndex.json', JSON.stringify({ packs: files, clips }))
console.log(`${names.length} clips → ${files.map((f, i) => `${f} ${(packs[i].size / 1e6).toFixed(1)}MB`).join(', ')}`)
