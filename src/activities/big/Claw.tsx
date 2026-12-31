import { useEffect, useMemo, useRef, useState } from 'react'
import { Art } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import { FOOD } from '../../content/topics/food'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { E, RoundDots, type StepProps, mark, reward, shuffle, tag, useAlive, wait } from '../shared'
import { ms, said } from '../stock'

/* Candy claw: a claw machine full of sweets. A voice asks for one. The child slides the claw along the rail (or taps a
   place), then presses the big button: the claw goes down and grabs what is under it. The right sweet is carried to the
   chute and drops into the tray; a wrong one says its own name and falls back. */
const EXTRA = ['food_cake', 'food_icecream', 'food_apple']
const CHUTE = 11.5 // where the claw lets go, in % of the glass
const LEFT = 24, RIGHT = 100 // the sweets lie between these
type Phase = 'aim' | 'down' | 'up' | 'carry' | 'drop'

export default function Claw({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items).slice(0, act.n ?? items.length), [items, act.n])
  const [r, setR] = useState(0)
  const it = rounds[r]
  /* the sweets in the machine: the one asked for, the other new words, and on a wide screen one more */
  const room = useMemo(() => (window.innerWidth < 560 ? 4 : 5), [])
  const row = useMemo(() => {
    const mine = [it, ...shuffle(items.filter((i) => i.id !== it.id)).slice(0, 3)]
    const more = [...shuffle(pool.filter((p) => p.topic === 'food')), ...FOOD.filter((f) => EXTRA.includes(f.id))].filter((p) => !items.some((m) => m.id === p.id))
    return shuffle([...mine, ...more.slice(0, Math.max(0, room - mine.length))])
  }, [it]) // eslint-disable-line
  const n = row.length
  const slot = (k: number) => LEFT + ((k + 0.5) * (RIGHT - LEFT)) / n
  const near = (x: number) => Math.max(0, Math.min(n - 1, Math.round(((x - LEFT) / (RIGHT - LEFT)) * n - 0.5)))
  const [x, setX] = useState(slot(Math.floor(n / 2)))
  const [phase, setPhase] = useState<Phase>('aim')
  const [held, setHeld] = useState<string | null>(null)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const [tray, setTray] = useState<Item[]>([])
  const [slide, setSlide] = useState(false)
  const glass = useRef<HTMLDivElement>(null)
  const alive = useAlive()

  useEffect(() => {
    setWrong([]); setWon(false); setHeld(null); setPhase('aim'); setX(slot(Math.floor(n / 2)))
    play(r === 0 && how('claw'), it.clip.f)
  }, [r]) // eslint-disable-line

  const at = (cx: number) => {
    const b = glass.current!.getBoundingClientRect()
    return Math.max(slot(0), Math.min(slot(n - 1), ((cx - b.left) / b.width) * 100))
  }
  const go = async () => {
    if (phase !== 'aim' || won) return
    const k = near(x), o = row[k]
    setX(slot(k)); setPhase('down'); sfx.tap()
    await wait(ms(420)); if (!alive.current) return
    setHeld(o.id); setPhase('up'); sfx.pop()
    await wait(ms(420)); if (!alive.current) return
    if (o.id !== it.id) {
      if (!wrong.includes(o.id)) { setWrong((w) => [...w, o.id]); miss() }
      sfx.bad()
      play(o.clip.w, how('wrong'), it.clip.f)
      await wait(ms(520)); if (!alive.current) return
      setHeld(null); setPhase('aim')
      return
    }
    setWon(true); reward(it, wrong.length === 0); sfx.ok()
    const voice = play('bk_got', it.clip.w)
    setPhase('carry'); setX(CHUTE)
    await wait(ms(480)); if (!alive.current) return
    setPhase('drop')
    await wait(ms(380)); if (!alive.current) return
    setHeld(null); setTray((t) => [...t, it]); sfx.win()
    await said(voice, 500, 1500)
    if (!alive.current) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = row.find((o) => o.id === wrong[wrong.length - 1])
  const grabbed = row.find((o) => o.id === held)

  return (
    <>
      <div className="move">
        <div className={`scene-card wide claw-card ph-${phase}`}>
          <div className={`claw-glass ${slide ? 'sliding' : ''}`} ref={glass}
            onPointerDown={(e) => { if (phase !== 'aim') return; e.currentTarget.setPointerCapture?.(e.pointerId); setSlide(true); setX(at(e.clientX)) }}
            onPointerMove={(e) => { if (slide && phase === 'aim') setX(at(e.clientX)) }}
            onPointerUp={(e) => { if (!slide) return; setSlide(false); if (phase === 'aim') { setX(slot(near(at(e.clientX)))); sfx.tick(near(at(e.clientX))) } }}
            onPointerCancel={() => setSlide(false)}>
            <span className="claw-rail" aria-hidden />
            <span className="claw-chute" aria-hidden><i /></span>
            <div className="claw-arm" style={{ left: `${x}%` }}>
              <span className="claw-cable" aria-hidden />
              <span className="claw-head">
                <svg viewBox="-50 -30 100 100" aria-hidden>
                  <rect x={-20} y={-28} width={40} height={24} rx={9} fill="#ffc83a" stroke="#b97a00" strokeWidth={4} />
                  <circle cy={-16} r={5} fill="#fff" stroke="#b97a00" strokeWidth={3} />
                  <path className="claw-prong l" d="M-12 -6 q-30 10 -30 34 q0 16 12 26" fill="none" stroke="#7d8aa3" strokeWidth={9} strokeLinecap="round" />
                  <path className="claw-prong l" d="M-12 -6 q-30 10 -30 34 q0 16 12 26" fill="none" stroke="#dfe6f2" strokeWidth={4} strokeLinecap="round" />
                  <path className="claw-prong r" d="M12 -6 q30 10 30 34 q0 16 -12 26" fill="none" stroke="#7d8aa3" strokeWidth={9} strokeLinecap="round" />
                  <path className="claw-prong r" d="M12 -6 q30 10 30 34 q0 16 -12 26" fill="none" stroke="#dfe6f2" strokeWidth={4} strokeLinecap="round" />
                </svg>
                {grabbed && <span className="claw-held"><Art art={grabbed.art} still />{grabbed.id !== it.id && <span className="tag">{grabbed.en}</span>}</span>}
              </span>
            </div>
            <div className="claw-floor" key={r}>
              {row.map((o, k) => (
                <span key={o.id} data-sweet={o.id} {...(phase === 'aim' && !won ? tag(o.id === it.id) : {})} className={`claw-sweet ${held === o.id || (won && o.id === it.id) ? 'gone' : ''} ${wrong.includes(o.id) ? 'wrong' : ''} ${phase === 'aim' && near(x) === k ? 'under' : ''}`} style={{ left: `${slot(k)}%`, animationDelay: `${k * 0.05}s` }}>
                  <Art art={o.art} still />
                  {wrong.includes(o.id) && held !== o.id && <span className="tag">{o.en}</span>}
                </span>
              ))}
            </div>
            <span className="claw-shine" aria-hidden />
          </div>
          <div className="claw-panel">
            <span className="claw-tray" aria-label="Tray">
              {tray.map((o, k) => <Art key={k} art={o.art} still className="claw-won" />)}
            </span>
            <button type="button" className="claw-go" {...mark(phase === 'aim' && !won)} disabled={phase !== 'aim' || won} onClick={go} aria-label="Grab">
              <svg viewBox="0 0 40 40" aria-hidden><path d="M20 7 v22 M10 20 l10 10 l10 -10" fill="none" stroke="currentColor" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={() => play(it.clip.f)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{won ? <b>You got it!</b> : wrong.length ? <b>{it.prompt}</b> : <>Listen! <b>Grab it!</b></>}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how('claw'), it.clip.f)}>
        {won ? <><E>You got it!</E> Yes: <E>{it.en}</E></>
          : last ? <>That is <E>{last.en}</E>. Listen: <E>{it.prompt}</E></>
            : <><E>Listen!</E> Slide the claw over the sweet. Then press the <E>big button</E>.</>}
      </Coach>
    </>
  )
}
