// Works out WHEN the companion does WHAT during each sung song, from the captions of the official video:
//   node tools/song_cues.mjs        → writes src/content/songCues.ts
// Input: tools/captions/<videoId>.en.vtt (not in git: they are the publisher's lyrics). Fetch them with
//   yt-dlp --skip-download --write-subs --write-auto-subs --sub-langs en -o "tools/captions/%(id)s" <video url>
// Only the timings and the rig actions are written out, never the lyrics.
// A caption gives when a whole line is sung; a word inside it is placed by how far into the line it stands.
// Songs whose moves must land on the beat get their own rule below (hskt, monkeys).
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const DIR = 'tools/captions'
const LEAD = 0.18 // an arm needs a moment to get there: start a little early
const songsSrc = readFileSync('src/content/songs.ts', 'utf8')
const VIDEO = {}
for (const m of songsSrc.matchAll(/sung\('([a-z0-9]+)'.*?'([\w-]{11})'/g)) VIDEO[m[1]] = m[2]
for (const m of songsSrc.matchAll(/id: '(\w+)',[^\n]*?video: '([\w-]{11})'/g)) VIDEO[m[1]] = m[2]

const sec = (h, m, s) => +h * 3600 + +m * 60 + +s
function captions(video) {
  const f = `${DIR}/${video}.en.vtt`
  if (!existsSync(f)) return null
  const out = []
  for (const m of readFileSync(f, 'utf8').matchAll(/(\d+):(\d+):([\d.]+) --> (\d+):(\d+):([\d.]+)[^\n]*\n((?:.+\n?)+)/g)) {
    const text = m[7].replace(/<[^>]+>/g, ' ').replace(/[♪♫]/g, ' ').replace(/\s+/g, ' ').trim()
    if (!text || /^[([].*[)\]]$/.test(text)) continue // (playful music)
    out.push({ a: sec(m[1], m[2], m[3]), b: sec(m[4], m[5], m[6]), text })
  }
  return out
}

/* phrase → rig action; the first rule that matches at a position wins, so longer phrases come first */
const WORDS = [
  [/\bturn around\b/, 'turn'], [/\bsit down\b/, 'sit'], [/\bstand up\b/, 'stand'], [/\bwake up\b/, 'wake'], [/\b(go to sleep|sleep(ing|y)?|nap|good ?night)\b/, 'sleep'],
  [/\b(hands|reach|way) up\b|\bup high\b/, 'handsUp'], [/\b(hands )?down low\b|\bhands down\b/, 'handsDown'],
  [/\bclap\w*\b/, 'clap'], [/\bstomp\w*\b/, 'stomp'], [/\bjump\w*\b/, 'jump'], [/\bhop\w*\b/, 'hop'], [/\b(tiptoe\w*|walk\w*)\b/, 'walk'], [/\brun\w*\b/, 'run'],
  [/\bmarch\w*\b/, 'march'], [/\b(danc\w*|shake it)\b/, 'dance'], [/\bswim\w*\b/, 'swim'], [/\bfly\w*\b|\bflies\b/, 'fly'], [/\bstretch\w*\b/, 'stretch'], [/\bwiggl\w*\b/, 'wiggle'],
  [/\b(stop|freeze)\b/, 'freeze'], [/\b(hello|hi|bye|goodbye|see you|wave\w*)\b/, 'wave'], [/\b(yes|uh-huh|nod\w*)\b/, 'nod'], [/\b(no|shake\w*)\b/, 'shake'],
  [/\bround and round\b|\bspin\w*\b/, 'turn'],
  [/\bhappy\b/, 'feel:happy'], [/\bsad\b/, 'feel:sad'], [/\bangry\b/, 'feel:angry'], [/\bscared\b|\boh no\b/, 'feel:scared'], [/\bhungry\b/, 'feel:hungry'], [/\btired\b/, 'feel:tired'],
  ...['head', 'hair', 'eyes', 'ears', 'nose', 'mouth', 'face', 'teeth', 'neck', 'shoulders', 'arms', 'hands', 'fingers', 'tummy', 'legs', 'knees', 'feet', 'toes'].map((p) => [new RegExp(`\\b${p}\\b`), `touch:${p}`]),
  [/\bfinger\b/, 'touch:fingers'], [/\b(eye)\b/, 'touch:eyes'], [/\b(foot)\b/, 'touch:feet'], [/\b(hand)\b/, 'touch:hands'], [/\b(leg)\b/, 'touch:legs'], [/\b(arm)\b/, 'touch:arms'],
]
/** every keyword of a line with the time it is sung */
function wordsOf(line) {
  const t = line.text.toLowerCase(), hits = []
  let i = 0
  while (i < t.length) {
    let best = null
    for (const [re, action] of WORDS) {
      const m = new RegExp(re.source, 'y')
      m.lastIndex = i
      const r = (i === 0 || /\W/.test(t[i - 1])) && m.exec(t)
      if (r && (!best || r[0].length > best.len)) best = { len: r[0].length, action }
    }
    if (best) { hits.push({ t: line.a + (i / t.length) * (line.b - line.a), action: best.action }); i += best.len } else i++
  }
  // "clap your hands", "stomp your feet", "wave your hand": the hands and feet are busy, not being pointed at
  const busy = hits.some((h) => /^(clap|stomp|wave|shake|wiggle|handsUp|handsDown)$/.test(h.action))
  return busy ? hits.filter((h) => !/^touch:(hands|feet|fingers|arms|legs)$/.test(h.action)) : hits
}
/** the general rule: keywords by their place in the line; a line without any goes back to the song's own dance */
function generic(lines) {
  const cues = []
  let until = 0
  for (const l of lines) {
    const hits = wordsOf(l)
    if (until && l.a - until > 1.5) cues.push([until + 0.6, ''])
    if (!hits.length) { cues.push([l.a, '']); until = 0; continue }
    for (const h of hits) cues.push([h.t - LEAD, h.action])
    until = l.b
  }
  if (until) cues.push([until + 0.8, ''])
  return cues
}

/* Head, Shoulders, Knees and Toes: eight beats to a line. "Head(0) shoulders(1) knees(2) and toes(3), knees(4) and
   toes(6)"; the third line starts with a pick-up "And", so its beats are counted on from the line before:
   "eyes(0) and ears(2) and mouth(4) and nose(6)". */
function hskt(lines) {
  const cues = []
  const A = ['head', 'shoulders', 'knees', 'toes', 'knees', 'toes'], AB = [0, 1, 2, 3, 4, 6]
  const E = ['eyes', 'ears', 'mouth', 'nose'], EB = [0, 2, 4, 6]
  let beat = 0.6, prev = null
  lines.forEach((l, k) => {
    const isA = /head/i.test(l.text), next = lines[k + 1]
    if (isA) {
      if (next && /head/i.test(next.text) && next.a - l.a < 6) beat = (next.a - l.a) / 8
      A.forEach((p, i) => cues.push([l.a + AB[i] * beat - 0.3, `touch:${p}`]))
      if (!next || next.a - l.a > 9 * beat) cues.push([l.a + 7.6 * beat, '']) // the verse is over: dance until the next one
      prev = l
    } else if (/eyes/i.test(l.text)) {
      const t0 = prev && l.a - prev.a < 7 ? prev.a + 8 * beat : l.a + beat
      E.forEach((p, i) => cues.push([t0 + EB[i] * beat - 0.3, `touch:${p}`]))
      prev = { a: t0 }
    }
  })
  return cues
}
/* Five Little Monkeys: "bed:<how many on the bed>:<what they do>[:fallen]" */
function monkeys(lines) {
  const N = { five: 5, four: 4, three: 3, two: 2, one: 1 }
  const cues = []
  let n = 5
  for (const l of lines) {
    const first = l.text.toLowerCase().match(/^\W*(five|four|three|two|one)\b.*jumping/)
    if (first) { n = N[first[1]]; cues.push([l.a - 0.1, `bed:${n}:jump`]) }
    else if (/fell off/i.test(l.text)) cues.push([l.a + (l.b - l.a) * 0.3, `bed:${n - 1}:idle:fallen`])
    else if (/doctor/i.test(l.text)) cues.push([l.a, `bed:${n - 1}:talk:fallen`])
    else if (/no more/i.test(l.text)) { cues.push([l.a, `bed:${n - 1}:shake:fallen`]); cues.push([l.b + 0.6, `bed:${Math.max(n - 1, 0)}:idle`]) }
  }
  return cues
}
const SPECIAL = { hskt, monkeys }

/** tidy: in time order, nothing twice in a row, no cue cut off after less than 0.35 s */
function tidy(cues) {
  const s = cues.filter((c) => c[0] >= 0).sort((a, b) => a[0] - b[0])
  const out = []
  for (const c of s) {
    const last = out[out.length - 1]
    if (last && last[1] === c[1] && !c[1].startsWith('touch:')) continue
    if (last && c[0] - last[0] < 0.35) { if (c[1]) out[out.length - 1] = [last[0], c[1]]; continue }
    out.push([Math.round(c[0] * 100) / 100, c[1]])
  }
  while (out.length && !out[0][1]) out.shift()
  return out
}

/* what the companion's rig can really do (rig/animators.ts, bipedAnim): anything else would leave it standing still */
const CAN = /^(turn|sit|stand|wake|sleep|handsUp|handsDown|clap|stomp|jump|hop|walk|run|march|dance|swim|fly|stretch|wiggle|freeze|wave|nod|shake|feel:(happy|sad|angry|scared|hungry|tired)|touch:\w+|bed:\d:\w+(:fallen)?|)$/
/** songs without the companion on stage (ducks, frogs, the shark) have nobody to do the actions */
const NO_KID = new Set([...songsSrc.matchAll(/sung\('([a-z0-9]+)'[^\n]*kid: false/g)].map((m) => m[1]))
const all = {}, missing = []
for (const [id, video] of Object.entries(VIDEO)) {
  const lines = captions(video)
  if (!lines) { missing.push(id); continue }
  if (NO_KID.has(id)) continue
  const cues = tidy((SPECIAL[id] ?? generic)(lines))
  for (const c of cues) if (!CAN.test(c[1])) throw new Error(`${id}: the rig has no action "${c[1]}"`)
  if (cues.filter((c) => c[1]).length >= 3) all[id] = cues
}
const body = Object.entries(all).map(([id, c]) => `  ${/^[a-z]\w*$/.test(id) ? id : `'${id}'`}: [${c.map(([t, a]) => `[${t}, '${a}']`).join(', ')}],`).join('\n')
writeFileSync('src/content/songCues.ts', `/* GENERATED by tools/song_cues.mjs from the captions of each song's video. Do not edit by hand.
   [seconds into the video, rig action]: what the companion does from that moment on, so the dance follows the words
   being sung. '' = back to the song's own dance. Five Little Monkeys uses "bed:<monkeys on the bed>:<action>[:fallen]". */
export type Cue = [t: number, action: string]
export const SONG_CUES: Record<string, Cue[]> = {
${body}
}
`)
console.log(`${Object.keys(all).length} songs with cues → src/content/songCues.ts${missing.length ? ` · no captions: ${missing.join(' ')}` : ''}`)
for (const [id, c] of Object.entries(all)) console.log(id.padEnd(12), c.length, [...new Set(c.map((x) => x[1]).filter(Boolean))].slice(0, 9).join(' '))
