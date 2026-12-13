import { type Song, layout } from '../content/songs'
import type { ThemeId } from '../content/types'
import { audioCtx } from './ac'
import { getState, subscribeStore } from './store'

/* Gentle background music, composed on the fly with WebAudio (no files, no licences).
   Each island has its own instrument, key and tempo. The tune is a slow pentatonic melody
   over I–vi–IV–V with soft bass; it ducks under every voice clip. */

type Voice = 'marimba' | 'xylo' | 'pluck' | 'celesta' | 'steel' | 'box' | 'bell' | 'pad' | 'soft' | 'lead'
type VoiceDef = { type: OscillatorType; parts: [mult: number, gain: number, decay: number][]; decay: number; attack?: number; sustain?: boolean }
const VOICES: Record<Voice, VoiceDef> = {
  marimba: { type: 'sine', parts: [[1, 1, 1], [4, 0.22, 0.12], [9.2, 0.05, 0.05]], decay: 0.75 },
  xylo: { type: 'sine', parts: [[1, 1, 1], [3, 0.26, 0.2], [6.2, 0.06, 0.08]], decay: 0.5 },
  pluck: { type: 'triangle', parts: [[1, 1, 1], [2, 0.3, 0.4], [3, 0.1, 0.2]], decay: 0.9 },
  celesta: { type: 'sine', parts: [[1, 1, 1], [2, 0.36, 0.7], [5.4, 0.07, 0.15]], decay: 1.5 },
  steel: { type: 'sine', parts: [[1, 1, 1], [2, 0.5, 0.6], [3, 0.14, 0.3]], decay: 1.1 },
  box: { type: 'triangle', parts: [[1, 0.9, 1], [2, 0.3, 0.6], [6.3, 0.05, 0.1]], decay: 1.7 },
  bell: { type: 'sine', parts: [[1, 1, 1], [2.76, 0.3, 0.5], [5.4, 0.12, 0.25]], decay: 2.3 },
  pad: { type: 'sine', parts: [[1, 0.8, 1], [1.006, 0.6, 1], [2, 0.12, 1]], decay: 1.4, attack: 0.5, sustain: true },
  soft: { type: 'sine', parts: [[1, 1, 1], [2, 0.12, 0.5]], decay: 1.2, attack: 0.02 },
  lead: { type: 'triangle', parts: [[1, 1, 1], [2, 0.22, 1], [3, 0.07, 1]], decay: 0.16, attack: 0.02, sustain: true }, // a whistle that holds each note for its full length
}
type Theme = { bpm: number; root: number; voice: Voice; seed: number; oct?: number; waves?: boolean; pad?: boolean }
const THEMES: Record<ThemeId, Theme> = {
  map: { bpm: 68, root: 60, voice: 'bell', seed: 11, waves: true, pad: true },
  move: { bpm: 96, root: 62, voice: 'marimba', seed: 23 },
  numbers: { bpm: 88, root: 65, voice: 'xylo', seed: 31, oct: 12 },
  animals: { bpm: 84, root: 60, voice: 'marimba', seed: 47 },
  body: { bpm: 84, root: 67, voice: 'pluck', seed: 59 },
  colors: { bpm: 76, root: 64, voice: 'celesta', seed: 67, oct: 12 },
  food: { bpm: 86, root: 60, voice: 'steel', seed: 71 },
  toys: { bpm: 78, root: 65, voice: 'box', seed: 83, oct: 12 },
  weather: { bpm: 70, root: 62, voice: 'bell', seed: 97, pad: true },
  verbs: { bpm: 92, root: 64, voice: 'marimba', seed: 113 },
  review: { bpm: 80, root: 67, voice: 'celesta', seed: 101 },
}

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)
type Bus = { master: GainNode; duck: GainNode; lead: GainNode; sfx: GainNode; echo: GainNode }
let bus: Bus | null = null
function getBus(): Bus | null {
  const ac = audioCtx()
  if (!ac) return null
  if (bus) return bus
  const master = ac.createGain(), duck = ac.createGain(), lead = ac.createGain(), sfx = ac.createGain(), echo = ac.createGain()
  const delay = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter()
  delay.delayTime.value = 0.34; fb.gain.value = 0.3; echo.gain.value = 0.24
  lp.type = 'lowpass'; lp.frequency.value = 2400
  echo.connect(delay).connect(lp).connect(fb).connect(delay)
  lp.connect(duck)
  duck.connect(master); lead.connect(master)
  master.connect(ac.destination)
  sfx.gain.value = 0.9
  sfx.connect(ac.destination)
  master.gain.value = 0
  bus = { master, duck, lead, sfx, echo }
  return bus
}

/** One struck note. `out` is a bus; returns nothing, everything is scheduled on the audio clock. */
function strike(v: Voice, midi: number, t: number, vel: number, out: AudioNode, len = 0, wet?: AudioNode) {
  const ac = audioCtx()
  if (!ac) return
  const d = VOICES[v]
  const f = hz(midi)
  const g = ac.createGain()
  g.connect(out)
  if (wet) g.connect(wet)
  const a = d.attack ?? 0.005
  const end = d.sustain ? t + len + d.decay : t + d.decay * (midi < 60 ? 1.3 : 1)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vel, t + a)
  if (d.sustain) g.gain.setValueAtTime(vel, t + Math.max(a, len))
  g.gain.exponentialRampToValueAtTime(0.0001, end)
  for (const [mult, gain, dec] of d.parts) {
    const o = ac.createOscillator(), pg = ac.createGain()
    o.type = mult === 1 ? d.type : 'sine'
    o.frequency.value = f * mult
    pg.gain.setValueAtTime(gain, t)
    if (dec < 1) pg.gain.exponentialRampToValueAtTime(0.0001, t + d.decay * dec)
    o.connect(pg).connect(g)
    o.start(t)
    o.stop(end + 0.05)
  }
}

/* ── composer ── */
const PENTA = [0, 2, 4, 7, 9]
const CHORDS = [[0, 4, 7], [9, 0, 4], [5, 9, 0], [7, 11, 2]] // I vi IV V
const RHYTHMS = [
  [1, 0, 1, 0, 1, 0, 0, 0], [1, 0, 0, 1, 1, 0, 1, 0], [1, 0, 1, 1, 0, 0, 1, 0], [1, 0, 0, 0, 1, 0, 1, 0],
  [1, 1, 1, 0, 1, 0, 0, 0], [1, 0, 0, 0, 1, 0, 0, 0],
]
const rng = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}
type Bar = (number | null)[] // 8 eighth-notes: pentatonic step index or rest
function phrase(r: () => number, start: number): Bar[] {
  let pos = start
  return [0, 1, 2, 3].map((b) => {
    const rh = RHYTHMS[b === 3 ? 5 - Math.floor(r() * 2) * 2 : Math.floor(r() * 5)]
    return rh.map((on, i) => {
      if (!on) return null
      const jump = r()
      pos += jump < 0.38 ? 1 : jump < 0.76 ? -1 : jump < 0.88 ? 2 : -2
      pos = Math.max(3, Math.min(11, pos))
      if (b === 3 && i === 4) pos = 5 // come home on the tonic
      return pos
    })
  })
}
const pitch = (root: number, step: number) => root + PENTA[step % 5] + 12 * Math.floor(step / 5) - 12

let theme: ThemeId | null = null
let song: Bar[] = []
let step = 0
let nextT = 0
let timer = 0
let ducked = false
let held = false
let waves: { src: AudioBufferSourceNode; g: GainNode } | null = null
let fresh = Math.random

function compose(id: ThemeId) {
  const r = rng(THEMES[id].seed)
  const a = phrase(r, 5), b = phrase(r, 8)
  const a2 = a.map((bar, i) => (i === 3 ? phrase(r, 6)[3] : bar))
  song = [...a, ...a2, ...b, ...a2]
}
function schedule() {
  const ac = audioCtx(), b = getBus()
  if (!ac || !b || !theme || held || ac.state !== 'running') return
  const th = THEMES[theme]
  const spb = 60 / th.bpm / 2 // seconds per eighth
  if (nextT < ac.currentTime) nextT = ac.currentTime + 0.08
  while (nextT < ac.currentTime + 0.45) {
    const barN = Math.floor(step / 8) % song.length
    const i = step % 8
    const chord = CHORDS[barN % 4]
    const n = song[barN][i]
    const t = nextT + (i % 2 ? spb * 0.08 : 0) // a touch of swing
    if (n !== null) strike(th.voice, pitch(th.root + (th.oct ?? 0), n), t, 0.17 + (i === 0 ? 0.04 : 0), b.duck, 0, b.echo)
    if (i === 0) strike('soft', th.root - 24 + chord[0], t, 0.2, b.duck, spb * 6)
    if (i === 4) strike('soft', th.root - 24 + chord[2] % 12, t, 0.11, b.duck)
    if ((i === 2 || i === 6) && fresh() < 0.7) strike(th.voice, th.root - 12 + chord[i === 2 ? 1 : 2], t, 0.05, b.duck)
    if (th.pad && i === 0) for (const c of chord) strike('pad', th.root - 12 + c, t, 0.035, b.duck, spb * 7)
    step++
    nextT += spb
    // every full pass, rewrite the middle phrase so the loop never feels identical
    if (step % (8 * song.length) === 0) song.splice(8, 4, ...phrase(fresh, 7))
  }
}
function setWaves(on: boolean) {
  const ac = audioCtx(), b = getBus()
  if (!ac || !b) return
  if (!on) { waves?.src.stop(); waves = null; return }
  if (waves) return
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain()
  src.buffer = buf; src.loop = true
  lp.type = 'lowpass'; lp.frequency.value = 520
  g.gain.value = 0.035
  lfo.frequency.value = 0.11; lg.gain.value = 0.03
  lfo.connect(lg).connect(g.gain)
  src.connect(lp).connect(g).connect(b.duck)
  src.start(); lfo.start()
  waves = { src, g }
}
function level() {
  const ac = audioCtx(), b = getBus()
  if (!ac || !b) return
  const s = getState()
  b.master.gain.setTargetAtTime(s.musicOn ? s.musicVol * 0.9 : 0, ac.currentTime, 0.12)
  b.duck.gain.setTargetAtTime(held ? 0 : ducked ? 0.28 : 1, ac.currentTime, held ? 0.04 : 0.18)
}
subscribeStore(level)

export const music = {
  /** switch to an island's theme (keeps playing if it is already on) */
  start(id: ThemeId) {
    if (theme !== id) { theme = id; step = 0; nextT = 0; compose(id) }
    getBus()
    setWaves(!!THEMES[id].waves)
    level()
    if (!timer) timer = window.setInterval(schedule, 110)
  },
  stop() {
    theme = null
    clearInterval(timer); timer = 0
    setWaves(false)
  },
  /** quieter while Foxy or a word is speaking */
  duck(on: boolean) { ducked = on; level() },
  /** silence instantly (freeze dance, karaoke) and resume later */
  hold(on: boolean) { held = on; if (!on) nextT = 0; level() },
  refresh: level,
  state: () => ({ theme, on: getState().musicOn, vol: getState().musicVol, ducked, held, steps: step, ctx: audioCtx()?.state }),
}
if (import.meta.env.DEV) (window as unknown as { __music: unknown }).__music = music

/* ── songs: the real tune with a little band, every note placed on the audio clock ── */
const PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const chordOf = (name: string) => { const r = PC[name[0]]; return [r, r + (name.includes('m') ? 3 : 4), r + 7] }
let hiss: AudioBuffer | null = null
function shake(t: number, vol: number, out: AudioNode) {
  const ac = audioCtx()
  if (!ac) return
  if (!hiss) { hiss = ac.createBuffer(1, Math.ceil(ac.sampleRate * 0.06), ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2 }
  const src = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain()
  src.buffer = hiss; hp.type = 'highpass'; hp.frequency.value = 5200; g.gain.value = vol
  src.connect(hp).connect(g).connect(out)
  src.start(t)
}
type Ev = { t: number; play: (t: number, out: AudioNode) => void }
function arrange(song: Song) {
  const map = layout(song), ev: Ev[] = []
  const at = (beat: number, play: Ev['play']) => ev.push({ t: map.sec(beat), play })
  song.lines.forEach((line, li) => {
    let b = map.lines[li].beat0
    for (const [m, len] of line.notes) {
      if (m !== null) {
        const hold = (map.sec(b + len) - map.sec(b)) * 0.9
        at(b, (t, out) => { strike('lead', m, t, 0.2, out, hold); strike('box', m + 12, t, 0.06, out) })
      }
      b += len
    }
    line.chords.forEach((name, ci) => {
      const c = chordOf(name), s = map.lines[li].beat0 + (song.pickup ?? 0) + ci * song.bar
      for (let k = 0; k < song.bar; k++) {
        if (k % 2 === 0) at(s + k, (t, out) => strike('soft', 48 + ((k % 4 === 0 ? c[0] : c[2]) % 12), t, 0.2, out))
        else at(s + k, (t, out) => c.forEach((n, i) => strike('pluck', 60 + (n % 12), t + i * 0.014, 0.05, out)))
        at(s + k, (t, out) => shake(t, 0.03, out))
        at(s + k + 0.5, (t, out) => shake(t, 0.055, out))
      }
    })
  })
  ev.sort((x, y) => x.t - y.t)
  return { ev, map }
}
export type SongRun = { /** seconds since the song started (keeps counting through the loops) */ pos: () => number; stop: () => void; total: number }
/** Starts a song. Everything that follows it (words, actions) reads `pos()`, which is the audio clock itself.
    `speed` > 1 runs a silent, sped-up clock for the automated play-through. */
export function startSong(song: Song, o: { loop?: boolean; fromLine?: number; speed?: number } = {}): SongRun {
  const { ev, map } = arrange(song)
  const skip = map.lines[o.fromLine ?? 0]?.start ?? 0
  const ac = audioCtx()
  if (!ac || ac.state !== 'running' || (o.speed ?? 1) !== 1) {
    const p0 = performance.now()
    return { pos: () => skip + ((performance.now() - p0) / 1000) * (o.speed ?? 1), stop: () => {}, total: map.total }
  }
  const s = getState()
  const out = ac.createGain()
  out.gain.value = s.musicOn ? Math.max(0.45, s.musicVol) : 0.6 // the song is the lesson: it plays even when the background music is off
  out.connect(ac.destination)
  const t0 = ac.currentTime + 0.12 - skip
  let i = ev.findIndex((e) => e.t >= skip - 1e-6), lap = 0
  if (i < 0) i = ev.length
  const pump = () => {
    for (;;) {
      if (i >= ev.length) { if (!o.loop) return; i = 0; lap++ }
      const t = t0 + lap * map.total + ev[i].t
      if (t > ac.currentTime + 0.3) return
      ev[i].play(Math.max(t, ac.currentTime), out)
      i++
    }
  }
  pump()
  const timer = window.setInterval(pump, 60)
  return {
    pos: () => ac.currentTime - t0,
    stop: () => {
      clearInterval(timer)
      out.gain.setTargetAtTime(0, ac.currentTime, 0.03)
      setTimeout(() => out.disconnect(), 400)
    },
    total: map.total,
  }
}

/* ── soft sound effects, in tune with the music ── */
function blip(f0: number, f1: number, dur: number, vol: number, type: OscillatorType = 'sine') {
  const ac = audioCtx(), b = getBus()
  if (!ac || !b) return
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime
  o.type = type
  o.frequency.setValueAtTime(f0, t)
  o.frequency.exponentialRampToValueAtTime(f1, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.5)
  o.connect(g).connect(b.sfx)
  o.start(t); o.stop(t + dur * 1.6)
}
function noise(dur: number, freq: number, vol: number) {
  const ac = audioCtx(), b = getBus()
  if (!ac || !b) return
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2
  const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain()
  src.buffer = buf
  bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 0.9
  g.gain.value = vol
  src.connect(bp).connect(g).connect(b.sfx)
  src.start()
}
function arp(v: Voice, notes: number[], gap: number, vel: number) {
  const ac = audioCtx(), b = getBus()
  if (!ac || !b) return
  notes.forEach((m, i) => strike(v, m, ac.currentTime + 0.01 + i * gap, vel, b.sfx))
}
export const sfx = {
  tap: () => blip(620, 420, 0.05, 0.1),
  ok: () => arp('marimba', [72, 76, 79], 0.075, 0.22),
  bad: () => arp('marimba', [64, 60], 0.13, 0.16),
  pop: () => { blip(880, 220, 0.09, 0.14); noise(0.06, 2400, 0.08) },
  flip: () => blip(980, 760, 0.04, 0.07, 'triangle'),
  win: () => arp('bell', [72, 76, 79, 84, 88], 0.11, 0.18),
  star: () => arp('bell', [84, 91], 0.12, 0.2),
  tick: (i: number) => blip(520 + i * 40, 480 + i * 40, 0.05, 0.09, 'triangle'),
  clap: () => { noise(0.09, 1500, 0.3); noise(0.05, 3200, 0.14) },
  drum: () => { blip(170, 60, 0.16, 0.32); noise(0.05, 400, 0.12) },
  stomp: () => { blip(120, 50, 0.14, 0.3); noise(0.08, 260, 0.16) },
  freeze: () => arp('celesta', [91, 86, 79], 0.09, 0.16),
}
