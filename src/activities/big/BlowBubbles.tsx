import { useEffect, useMemo, useRef, useState } from 'react'
import { Animal } from '../../characters'
import { Art } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { E, PRAISE, RoundDots, type StepProps, mark, pick as any1, reward, shuffle, tag, wait } from '../shared'
import { ms, said } from '../stock'
import { useSpeak } from './Germs'

/* Blow bubbles: the child presses and holds the bubble wand, a soap bubble grows while she holds, and floats up when she
   lets go. Every bubble carries the picture of one word. When four bubbles float, the voice calls them one by one and
   the child pops the one she heard. The last bubble flies away, and a new wave starts. */
const SLOTS = [[25, 36], [75, 32], [29, 64], [73, 60]]
type Bub = { it: Item; slot: number; g: number; popped?: boolean }
type Phase = 'blow' | 'pop' | 'bye'

export default function BlowBubbles({ items, pool, act, onDone, miss }: StepProps) {
  const waves = act.n ?? 2
  const words = useMemo(() => {
    const mine = shuffle(items).slice(0, 4)
    return [...mine, ...shuffle(pool.filter((p) => p.topic === mine[0].topic && !mine.includes(p))).slice(0, 4 - mine.length)]
  }, [items, pool])
  // every wave calls all the bubbles but one; the word that was left out is called first in the next wave
  const plan = useMemo(() => {
    let rest: Item[] = []
    return Array.from({ length: waves }, () => {
      const calls = [...rest, ...shuffle(words.filter((x) => !rest.includes(x)))].slice(0, Math.max(1, words.length - 1))
      rest = words.filter((x) => !calls.includes(x))
      return { queue: shuffle(words), calls }
    })
  }, [words, waves])
  const [w, setW] = useState(0)
  const [bubs, setBubs] = useState<Bub[]>([])
  const [c, setC] = useState(0)
  const [phase, setPhase] = useState<Phase>('blow')
  const [wrong, setWrong] = useState<string[]>([])
  const [growing, setGrowing] = useState(false)
  const [cheer, setCheer] = useState(0)
  const grow = useRef({ on: false, g: 0, raf: 0, n: 0 })
  const el = useRef<HTMLSpanElement>(null)
  const { speak, alive } = useSpeak()
  const { queue, calls } = plan[w]
  const call = calls[c]
  const next = queue[bubs.length]

  useEffect(() => {
    grow.current.n = 0
    setBubs([]); setC(0); setPhase('blow'); setWrong([])
    speak(w === 0 && how('blow'))
  }, [w]) // eslint-disable-line
  useEffect(() => {
    if (phase !== 'pop') return
    setWrong([])
    speak(w === 0 && c === 0 && how('blow_pop'), call.clip.w)
  }, [phase, c]) // eslint-disable-line
  useEffect(() => () => cancelAnimationFrame(grow.current.raf), [])

  const release = async () => {
    const s = grow.current
    if (!s.on) return
    s.on = false; cancelAnimationFrame(s.raf)
    const it = queue[s.n]
    if (!it) return
    s.n++
    setGrowing(false); sfx.pop()
    setBubs((b) => [...b, { it, slot: b.length, g: Math.max(0.3, s.g) }])
    if (s.n < queue.length) return
    await wait(ms(700))
    if (alive.current) setPhase('pop')
  }
  const start = (e: React.PointerEvent) => {
    const s = grow.current
    if (phase !== 'blow' || s.on || s.n >= queue.length) return
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* a synthetic pointer */ }
    s.on = true; s.g = 0
    setGrowing(true); sfx.tap()
    const t0 = performance.now()
    let beat = 0
    const loop = (t: number) => {
      if (!s.on) return
      s.g = Math.min(1, (t - t0) / ms(1300))
      el.current?.style.setProperty('--g', String(s.g))
      if (s.g * 5 > beat + 1) sfx.tick(++beat)
      if (s.g >= 1) { release(); return }
      s.raf = requestAnimationFrame(loop)
    }
    s.raf = requestAnimationFrame(loop)
  }
  const tap = async (b: Bub) => {
    if (phase !== 'pop' || b.popped) return
    if (b.it.id !== call.id) {
      if (wrong.includes(b.it.id)) return
      setWrong((x) => [...x, b.it.id]); sfx.bad(); miss()
      speak(b.it.clip.w, how('wrong'), call.clip.w)
      return
    }
    reward(call, wrong.length === 0)
    sfx.pop(); setTimeout(sfx.ok, 120); setCheer((k) => k + 1)
    setBubs((l) => l.map((x) => (x === b ? { ...x, popped: true } : x)))
    if (c + 1 < calls.length) {
      await wait(ms(520))
      if (alive.current) setC(c + 1)
      return
    }
    setPhase('bye'); sfx.win()
    await said(play(any1(PRAISE)), 900, 1700)
    if (!alive.current) return
    if (w + 1 < waves) setW(w + 1)
    else onDone()
  }
  const mood: Mood = phase === 'bye' ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = words.find((x) => x.id === wrong[wrong.length - 1])
  const again = () => { if (phase === 'pop') speak(call.clip.w); else if (phase === 'blow') speak(how('blow')) }

  return (
    <>
      <div className="move">
        <div className={`scene-card wide cl-card bb-card ph-${phase} ${growing ? 'growing' : ''}`}>
          <div className="cl-stage bb-stage">
            <span className="bb-tiles" aria-hidden />
            <div className="bb-sky" key={w}>
              {bubs.map((b) => (
                <button key={b.it.id} type="button" {...(phase === 'pop' && !b.popped ? tag(b.it.id === call.id) : {})} aria-label={`Bubble ${b.slot + 1}`}
                  className={`bb-bubble s${b.slot} ${b.popped ? 'popped' : ''} ${wrong.includes(b.it.id) ? 'wrong' : ''} ${phase === 'bye' ? 'bye' : ''}`}
                  style={{ left: `${SLOTS[b.slot][0]}%`, top: `${SLOTS[b.slot][1]}%`, '--k': 0.86 + b.g * 0.22 } as React.CSSProperties} onClick={() => tap(b)}>
                  <span className="bb-ball"><Art art={b.it.art} still /></span>
                  {b.popped && <span className="burst" aria-hidden>{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <i key={k} style={{ rotate: `${k * 45}deg` }} />)}</span>}
                  {wrong.includes(b.it.id) && !b.popped && <span className="tag">{b.it.en}</span>}
                </button>
              ))}
            </div>
            {growing && next && <span ref={el} className="bb-bubble bb-new" aria-hidden><span className="bb-ball"><Art art={next.art} still /></span></span>}
            <Animal id="rabbit" action={growing ? 'talk' : phase === 'bye' ? 'cheer' : cheer ? 'cheer' : 'idle'} actionKey={cheer} className="bb-pal" />
            <button type="button" className="bb-wand" {...mark(phase === 'blow' && !growing)} disabled={phase !== 'blow'} aria-label="Bubble wand"
              onPointerDown={start} onPointerUp={release} onPointerCancel={release} onContextMenu={(e) => e.preventDefault()}>
              <svg viewBox="-50 -60 100 150" aria-hidden>
                <rect x={-7} y={28} width={14} height={60} rx={7} fill="#ff8fc0" stroke="#c2457f" strokeWidth={4} />
                <circle cy={-10} r={38} fill="rgba(223, 245, 255, 0.55)" stroke="#c2457f" strokeWidth={13} />
                <circle cy={-10} r={38} fill="none" stroke="#ff8fc0" strokeWidth={6} />
                <path d="M-22 -22 q6 -12 18 -16" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
              </svg>
            </button>
            <span className="bb-count" aria-hidden>{queue.map((q, k) => <i key={q.id} className={k < bubs.length ? 'on' : ''} />)}</span>
          </div>
          <button type="button" className="prompt on-stage cl-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'bye' ? <b>Bye-bye, bubble!</b> : phase === 'blow' ? <b>Press and hold!</b> : wrong.length ? <>Pop: <b>{call.en}</b>!</> : <>Listen! <b>Which bubble?</b></>}</span>
          </button>
          <RoundDots n={waves} at={w} won={phase === 'bye'} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={again}>
        {phase === 'bye' ? <><E>Pop, pop, pop!</E> Great job!</>
          : phase === 'blow' ? <><E>Press and hold</E> the wand to blow a big bubble. Then let go!</>
            : last ? <>That one is <E>{last.en}</E>. Listen again: <E>{call.en}</E>.</>
              : <><E>Listen!</E> Pop the right bubble.</>}
      </Coach>
    </>
  )
}
