import { useEffect, useMemo, useRef, useState } from 'react'
import { Art } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import { FOOD } from '../../content/topics/food'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { E, PRAISE, RoundDots, type StepProps, pick as any1, reward, shuffle, tag, useAlive } from '../shared'
import { said } from '../stock'

/* Find the candy: the lights are out in the candy shop. A round beam of light follows the child's finger and shows the
   sweets on the shelves. A voice asks for one; the child taps it once it is in the light. Nothing on screen says which
   one until the first wrong try. */
const EXTRA = ['food_cake', 'food_icecream', 'food_apple', 'food_banana']
const SPOTS = 6

export default function Flashlight({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items).slice(0, act.n ?? items.length), [items, act.n])
  const sweets = useMemo(() => {
    const mine = shuffle(items).slice(0, SPOTS)
    const more = [...shuffle(pool.filter((p) => p.topic === 'food')), ...FOOD.filter((f) => EXTRA.includes(f.id))].filter((p) => !mine.some((m) => m.id === p.id))
    return [...mine, ...[...new Map(more.map((m) => [m.id, m])).values()].slice(0, SPOTS - mine.length)]
  }, [items, pool])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const [moved, setMoved] = useState(false)
  const room = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLSpanElement>(null)
  const beam = useRef<{ x: number; y: number } | null>(null)
  const down = useRef<{ x: number; y: number; lit: string | null } | null>(null)
  const alive = useAlive()
  const it = rounds[r]
  /* a new place for every sweet in each round, a little off the middle of its shelf */
  const spots = useMemo(() => shuffle(sweets).map((s) => ({ s, dx: Math.round(Math.random() * 24 - 12), dy: Math.round(Math.random() * 10 - 5) })), [sweets, r]) // eslint-disable-line

  useEffect(() => {
    setWrong([]); setWon(false)
    play(r === 0 && how('flashlight'), it.clip.f)
  }, [r]) // eslint-disable-line

  const aim = (cx: number, cy: number) => {
    const el = room.current
    if (!el) return
    const b = el.getBoundingClientRect()
    const x = Math.max(0, Math.min(b.width, cx - b.left)), y = Math.max(0, Math.min(b.height, cy - b.top))
    beam.current = { x, y }
    el.style.setProperty('--x', `${x}px`); el.style.setProperty('--y', `${y}px`)
  }
  /** the sweet under the point, if the light is on it right now */
  const litAt = (cx: number, cy: number) => {
    const el = room.current
    if (!el) return null
    const b = el.getBoundingClientRect()
    const at = beam.current ?? { x: b.width / 2, y: b.height * 0.56 }
    const R = (ring.current?.offsetWidth ?? 160) / 2
    for (const t of el.querySelectorAll<HTMLElement>('[data-sweet]')) {
      const q = t.getBoundingClientRect()
      if (cx < q.left - 6 || cx > q.right + 6 || cy < q.top - 6 || cy > q.bottom + 6) continue
      if (Math.hypot(q.left + q.width / 2 - b.left - at.x, q.top + q.height / 2 - b.top - at.y) < R) return t.dataset.sweet ?? null
    }
    return null
  }
  const choose = async (o: Item) => {
    if (won || wrong.includes(o.id)) return
    if (o.id === it.id) {
      setWon(true); sfx.pop(); setTimeout(sfx.ok, 120)
      reward(it, wrong.length === 0)
      await said(play(any1(PRAISE), it.clip.w), 1000, 2600)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      play(o.clip.w, how('wrong'), it.clip.f)
    }
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = sweets.find((o) => o.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="move">
        <div className={`scene-card wide fl-card ${won ? 'won' : ''} ${moved ? 'moved' : ''}`}>
          <div className="fl-room" ref={room}
            onPointerDown={(e) => { down.current = { x: e.clientX, y: e.clientY, lit: litAt(e.clientX, e.clientY) }; aim(e.clientX, e.clientY); if (!moved) setMoved(true) }}
            onPointerMove={(e) => { if (e.pointerType === 'mouse' || down.current) aim(e.clientX, e.clientY) }}
            onPointerUp={(e) => {
              const d = down.current
              down.current = null
              if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 14) return
              const o = sweets.find((s) => s.id === d.lit)
              if (o) choose(o); else sfx.tap()
            }}
            onPointerCancel={() => { down.current = null }}>
            <div className="fl-shelves">
              {spots.map(({ s, dx, dy }) => (
                <button key={s.id} type="button" data-sweet={s.id} {...(won ? {} : tag(s.id === it.id))} className={`fl-sweet ${wrong.includes(s.id) ? 'wrong' : ''} ${won && s.id === it.id ? 'right' : ''}`} style={{ translate: `${dx}% ${dy}%` }} aria-label="Sweet">
                  <Art art={s.art} still />
                  {(wrong.includes(s.id) || (won && s.id === it.id)) && <span className="tag">{s.en}</span>}
                </button>
              ))}
            </div>
            <span className="fl-dark" aria-hidden />
            <span className="fl-ring" ref={ring} aria-hidden />
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={() => play(it.clip.f)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{won || wrong.length ? <b>{it.prompt}</b> : <>Listen! <b>Find it!</b></>}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how('flashlight'), it.clip.f)}>
        {won ? <><E>Great job!</E> Yes: <E>{it.en}</E></>
          : last ? <>That is <E>{last.en}</E>. Listen: <E>{it.prompt}</E></>
            : <>Move the <E>light</E> with your finger. <E>Listen</E>, then tap the right sweet.</>}
      </Coach>
    </>
  )
}
