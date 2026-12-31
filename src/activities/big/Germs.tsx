import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ThingSvg } from '../../characters/things'
import { Germ, Hand, SKIN, SKIN_L, drop, foam, spark } from '../../characters/things/big/clean'
import { Coach, Icon, type Mood } from '../../components/ui'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { drag } from '../drag'
import { E, RoundDots, type StepProps, mark, reward, shuffle, tag, useAlive, wait } from '../shared'
import { ms, said } from '../stock'

/* ── what the five games of the clean island share ── */

/** a voice line that never blocks the game for long; `talk` is true while it plays */
export function useSpeak(max = 6000) {
  const alive = useAlive()
  const turn = useRef(0)
  const [talk, setTalk] = useState(false)
  const speak = useCallback(async (...clips: Parameters<typeof play>) => {
    const t = ++turn.current
    setTalk(true)
    await said(play(...clips), 500, max)
    if (alive.current && turn.current === t) setTalk(false)
  }, [alive, max])
  return { speak, talk, alive }
}

export type Gesture = 'rub' | 'hold'
/** A job done with the finger on one zone: `rub` counts how far the finger travels back and forth (`len` zone widths
    finish it), `hold` counts the time the finger stays down. Every touch also adds a fifth, so five taps do the job too.
    `p` goes from 0 to 1 in tenths; the element in `cursor` (a child of the zone) follows the finger. */
export function useWork(k: string | number, on: boolean, mode: Gesture, onDone: () => void, len = 3) {
  const [p, setP] = useState(0)
  const [held, setHeld] = useState(false)
  const st = useRef({ acc: 0, x: 0, y: 0, down: false, done: false, raf: 0, t: 0 })
  const cursor = useRef<HTMLSpanElement>(null)
  const fin = useRef(onDone)
  fin.current = onDone
  useEffect(() => {
    const s = st.current
    s.acc = 0; s.done = false; s.down = false
    setP(0); setHeld(false)
    return () => cancelAnimationFrame(s.raf)
  }, [k])
  const add = (d: number) => {
    const s = st.current
    if (s.done) return
    s.acc = Math.min(1, s.acc + d)
    setP(Math.floor(s.acc * 10 + 0.001) / 10)
    if (s.acc >= 1) { s.done = true; s.down = false; setHeld(false); fin.current() }
  }
  const place = (e: React.PointerEvent<Element>) => {
    const c = cursor.current
    if (!c) return
    const b = e.currentTarget.getBoundingClientRect()
    c.style.left = `${e.clientX - b.left}px`; c.style.top = `${e.clientY - b.top}px`
  }
  const up = () => { st.current.down = false; setHeld(false) }
  const bind = !on ? {} : {
    onPointerDown: (e: React.PointerEvent<Element>) => {
      const s = st.current
      if (s.done) return
      try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* a synthetic pointer */ }
      s.down = true; s.x = e.clientX; s.y = e.clientY
      setHeld(true); place(e); sfx.tick(Math.round(s.acc * 8))
      add(0.2)
      if (mode === 'hold') {
        s.t = performance.now()
        const loop = (t: number) => {
          if (!s.down || s.done) return
          add((t - s.t) / ms(1100)); s.t = t
          s.raf = requestAnimationFrame(loop)
        }
        s.raf = requestAnimationFrame(loop)
      }
    },
    onPointerMove: (e: React.PointerEvent<Element>) => {
      const s = st.current
      if (!s.down) return
      place(e)
      if (mode !== 'rub') return
      const d = Math.hypot(e.clientX - s.x, e.clientY - s.y)
      s.x = e.clientX; s.y = e.clientY
      add(d / (Math.max(120, e.currentTarget.getBoundingClientRect().width) * len))
    },
    onPointerUp: up, onPointerCancel: up,
  }
  return { p, held, bind, cursor }
}

export type Tool = { id: string; art: string; en: string }
/** a word at the start of a line */
export const cap = (w: string) => w[0].toUpperCase() + w.slice(1)
export const toolOf = (i: Item): Tool => ({ id: i.id, art: i.art.k === 'prop' ? i.art.id : i.id, en: i.en })
/** The things to choose from, laid out in front of the child: tap one, or drag it onto the drop zone `zone`. */
export function Tray({ tools, live, wrong, want, zone, hint, used, onPick, cls = '' }: { tools: Tool[]; live: boolean; wrong: string[]; want?: string; zone: string; hint?: boolean; used?: string; onPick: (t: Tool) => void; cls?: string }) {
  return (
    <div className={`cl-tray n${tools.length} ${cls}`}>
      {tools.map((t, k) => {
        const bad = wrong.includes(t.id)
        return (
          <button key={t.id} type="button" data-tool={t.id} {...(live ? tag(t.id === want) : {})} aria-label={`Thing ${k + 1}`}
            className={`cl-tool ${bad ? 'wrong' : ''} ${live ? '' : 'rest'} ${hint && live && t.id === want ? 'hint' : ''} ${used === t.id ? 'used' : ''}`} style={{ animationDelay: `${k * 0.05}s` }}
            onClick={() => { if (live && !bad) onPick(t) }}
            {...drag({ part: '.cl-tool-pic', off: !live || bad, onStart: () => sfx.tap(), onDrop: ({ zone: z }) => { if (z === zone) onPick(t) } })}>
            <span className="cl-tool-pic"><ThingSvg id={t.art} /></span>
            {bad && <span className="tag">{t.en}</span>}
          </button>
        )
      })}
    </div>
  )
}
/** the bar that fills while the child rubs or holds */
export const Meter = ({ p }: { p: number }) => <span className="cl-meter" aria-hidden><i style={{ width: `${p * 100}%` }} /></span>

/* ── Wash the germs ──
   Two dirty hands at the sink. The voice calls the steps of hand washing one by one: wet, soap, scrub, wash. The child
   picks the picture of the word she heard, then does it: turns the tap, presses the soap pump, rubs the hands until the
   germs fall off, and turns the tap again to wash the foam away. */
const STEPS = [{ w: 'wet', does: 'tap' }, { w: 'soap', does: 'pump' }, { w: 'scrub', does: 'rub' }, { w: 'wash', does: 'tap' }] as const
const TONES = [[SKIN, SKIN_L], ['#d9a273', '#96613a'], ['#ffe2c9', '#cf9670']]
const GERMS = [[92, 176, '#8fd35a'], [258, 180, '#c58cff'], [140, 236, '#ffa24d'], [222, 244, '#ff7fa8'], [100, 276, '#5fd0c8'], [270, 268, '#ffd84d']] as const
const FOAM = [[118, 226, 20], [236, 222, 22], [92, 200, 14], [262, 196, 15], [142, 262, 16], [212, 268, 15], [176, 236, 18], [112, 160, 12], [246, 156, 12], [176, 276, 13]]
const DROPS = [[88, 150, 1.5], [150, 196, 1.3], [112, 268, 1.2], [226, 160, 1.4], [268, 228, 1.5], [206, 282, 1.2]]
type Phase = 'pick' | 'do' | 'shine'

export default function Germs({ items, pool, act, onDone, miss }: StepProps) {
  const n = act.n ?? 2
  const words = useMemo(() => STEPS.map((s) => [...items, ...pool].find((i) => i.id === `clean_${s.w}`)!), [items, pool])
  const [r, setR] = useState(0)
  const [s, setS] = useState(0)
  const [phase, setPhase] = useState<Phase>('pick')
  const [wrong, setWrong] = useState<string[]>([])
  const [water, setWater] = useState(false)
  const [squirts, setSquirts] = useState(0)
  const busy = useRef(false)
  const { speak, alive } = useSpeak()
  const tools = useMemo(() => shuffle(words.map(toolOf)), [words, r]) // eslint-disable-line
  const step = STEPS[s], it = words[s]
  const doing = phase === 'do' ? step.does : ''

  useEffect(() => {
    busy.current = false
    setWrong([]); setPhase('pick'); setWater(false); setSquirts(0)
    if (s === 0) sfx.pop()
    speak(r === 0 && s === 0 && how('germs'), it.clip.w)
  }, [r, s]) // eslint-disable-line

  const stepDone = async () => {
    sfx.ok()
    if (s < STEPS.length - 1) {
      await said(play(it.clip.s), 350, 1500)
      if (alive.current) setS(s + 1)
      return
    }
    setPhase('shine'); sfx.win()
    await said(play('cl_clean'), 1100, 2200)
    if (!alive.current) return
    if (r + 1 < n) { setR(r + 1); setS(0) } else onDone()
  }
  const pick = (t: Tool) => {
    if (phase !== 'pick') return
    if (t.id !== it.id) {
      if (wrong.includes(t.id)) return
      setWrong((w) => [...w, t.id]); sfx.bad(); miss()
      speak(words.find((w) => w.id === t.id)?.clip.w, how('wrong'), it.clip.w)
      return
    }
    reward(it, wrong.length === 0)
    sfx.ok(); setPhase('do')
    if (r === 0 && s < 3) speak(step.does === 'tap' ? 'cl_do_tap' : step.does === 'pump' ? 'cl_do_pump' : 'cl_do_rub')
    else play()
  }
  const turnTap = async () => {
    if (doing !== 'tap' || busy.current) return
    busy.current = true
    setWater(true); sfx.tap()
    for (let k = 0; k < 3; k++) { sfx.tick(k); await wait(ms(330)); if (!alive.current) return }
    setWater(false)
    stepDone()
  }
  const pump = async () => {
    if (doing !== 'pump' || busy.current) return
    sfx.pop(); setSquirts((q) => q + 1)
    if (squirts + 1 < 2) return
    busy.current = true
    await wait(ms(380))
    if (alive.current) stepDone()
  }
  const rub = useWork(`${r}-${s}`, doing === 'rub', 'rub', stepDone, 2.4)

  const wet = s > 0 || water
  const scrubbed = s > 2 ? 1 : s === 2 ? rub.p : 0
  const gone = Math.floor(scrubbed * GERMS.length + 0.01)
  const suds = phase === 'shine' ? 0 : s > 2 ? FOAM.length : s === 2 ? 4 + Math.floor(rub.p * 6 + 0.01) : s === 1 ? squirts * 2 : 0
  const rinsing = s === 3 && water
  const shove = doing === 'rub' && Math.round(rub.p * 10) % 2 ? 12 : 0
  const [skin, line] = TONES[r % TONES.length]
  const mood: Mood = phase === 'shine' ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = words.find((w) => w.id === wrong[wrong.length - 1])
  const todo = step.does === 'pump' ? 'Press the soap!' : step.does === 'rub' ? 'Scrub, scrub, scrub!' : s === 3 ? 'Wash it off!' : 'Turn on the water!'
  const again = () => { if (phase === 'pick') speak(it.clip.w) }

  return (
    <>
      <div className="move">
        <div className={`scene-card wide cl-card germs-card ph-${phase} ${doing ? `do-${doing}` : ''} ${water ? 'water' : ''}`}>
          <div className="cl-stage germs-stage" data-drop="sink">
            <svg viewBox="0 0 400 360" className="germs-svg">
              <ellipse cx={200} cy={326} rx={206} ry={50} fill="#fff" stroke="#b9c8df" strokeWidth={5} />
              <ellipse cx={200} cy={332} rx={170} ry={32} fill="#e3edf8" />
              <ellipse cx={200} cy={340} rx={18} ry={7} fill="#8fa3c4" />
              {/* the tap */}
              <rect className="germs-stream" x={165} y={52} width={20} height={280} rx={10} fill="#5cc3ff" stroke="#1f86cf" strokeWidth={3} />
              <path d="M262 30 H192 Q175 30 175 46 V52" fill="none" stroke="#6c7a96" strokeWidth={26} strokeLinecap="round" />
              <path d="M262 30 H192 Q175 30 175 46 V52" fill="none" stroke="#dfe6f2" strokeWidth={16} strokeLinecap="round" />
              <g className="germs-handle" onClick={turnTap} {...mark(doing === 'tap' && !water)}>
                <circle cx={272} cy={34} r={40} fill="transparent" />
                <circle className="cl-halo" cx={272} cy={34} r={36} />
                <g className="germs-knob">
                  <rect x={236} y={25} width={72} height={18} rx={9} fill="#ff6f5e" stroke="#b8402f" strokeWidth={4} />
                  <rect x={263} y={-2} width={18} height={72} rx={9} fill="#ff6f5e" stroke="#b8402f" strokeWidth={4} />
                  <circle cx={272} cy={34} r={11} fill="#fff" stroke="#b8402f" strokeWidth={4} />
                </g>
              </g>
              {/* the hands, the germs on them, water and foam */}
              <g key={r} className="germs-hands">
                <g style={{ translate: `${shove}px 0` }} className="germs-hand"><Hand x={112} y={232} r={8} s={3.4} sw={1.5} plain fill={skin} line={line} /></g>
                <g style={{ translate: `${-shove}px 0` }} className="germs-hand"><Hand x={240} y={232} r={-8} s={3.4} sw={1.5} plain flip fill={skin} line={line} /></g>
                {wet && phase !== 'shine' && <g className="germs-drops">{DROPS.map(([x, y, k], i) => drop(x, y, k, i))}</g>}
                {GERMS.map(([x, y, c], i) => (
                  <g key={i} transform={`translate(${x} ${y}) scale(0.62)`}>
                    <g className={`germs-germ g${i % 3} ${i < gone ? 'off' : ''} ${wet ? 'scared' : ''}`}><Germ color={c} n={i} /></g>
                  </g>
                ))}
                <g className={`germs-foam ${rinsing ? 'rinse' : ''}`}>{foam(FOAM.slice(0, suds))}</g>
                {phase === 'shine' && <g className="germs-sparks">{[[70, 150, 2.4], [176, 130, 3], [292, 160, 2.2], [120, 280, 2], [250, 290, 2.6], [200, 220, 1.8]].map(([x, y, k], i) => <g key={i} className="cl-spark" style={{ animationDelay: `${i * 0.09}s` }}>{spark(x, y, k)}</g>)}</g>}
              </g>
              {doing === 'rub' && <rect className="cl-zone" x={10} y={110} width={330} height={230} fill="transparent" {...mark(true)} {...rub.bind} />}
              {/* the soap pump */}
              <g className="germs-pump" onClick={pump} {...mark(doing === 'pump')}>
                <rect x={332} y={120} width={68} height={190} fill="transparent" />
                <circle className="cl-halo" cx={366} cy={230} r={50} />
                <g className="germs-pump-head" key={squirts}>
                  <path d="M366 196 V160 H336 Q326 160 326 172" fill="none" stroke="#6c7a96" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M366 196 V160 H336 Q326 160 326 172" fill="none" stroke="#dfe6f2" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                  <rect x={350} y={146} width={32} height={14} rx={7} fill="#ff8fc0" stroke="#c2457f" strokeWidth={4} />
                  {squirts > 0 && <path className="germs-squirt" d="M326 180 q6 9 6 13 a6 6 0 0 1 -12 0 q0 -4 6 -13z" fill="#ffb3d9" stroke="#c2457f" strokeWidth={2.5} />}
                </g>
                <rect x={354} y={196} width={24} height={16} rx={4} fill="#ff8fc0" stroke="#c2457f" strokeWidth={4} />
                <rect x={334} y={208} width={64} height={96} rx={16} fill="#5fd0a2" stroke="#218a62" strokeWidth={5} />
                <ellipse cx={366} cy={258} rx={20} ry={22} fill="#fff" stroke="#218a62" strokeWidth={3.5} />
                <circle cx={362} cy={262} r={9} fill="#dff5ff" stroke="#5fb2e6" strokeWidth={3} /><circle cx={374} cy={248} r={5} fill="#dff5ff" stroke="#5fb2e6" strokeWidth={2.5} />
              </g>
            </svg>
            {doing === 'rub' && <Meter p={rub.p} />}
          </div>
          <Tray tools={tools} live={phase === 'pick'} wrong={wrong} want={it.id} zone="sink" hint={wrong.length > 1} onPick={pick} />
          <button type="button" className="prompt on-stage cl-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'shine' ? <b>Nice and clean!</b> : phase === 'do' ? <b>{todo}</b> : wrong.length ? <><b>{cap(it.en)}</b>!</> : <>Listen! <b>What now?</b></>}</span>
          </button>
          <RoundDots n={n} at={r} won={phase === 'shine'} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => { if (phase === 'pick') speak(how('germs'), it.clip.w) }}>
        {phase === 'shine' ? <>No more germs. <E>Nice and clean!</E></>
          : phase === 'do' ? <><E>{cap(it.en)}</E>! {todo}</>
            : last ? <>That is <E>{last.en}</E>. Listen again: <E>{it.en}</E>.</>
              : <><E>Listen!</E> Tap the right picture. Then wash the hands.</>}
      </Coach>
    </>
  )
}
