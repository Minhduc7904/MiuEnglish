import { useEffect, useMemo, useRef, useState } from 'react'
import { Animal, type AnimalId } from '../characters'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, how } from '../lib/audio'
import { drag } from './drag'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive, wait } from './shared'

/* Little waiter: three friends sit at the table and each one orders a dish. Their pictures go away, so the child
   has to remember (or tap a friend to hear the order again), then carries each dish to the friend who asked for it.
   When all three have eaten: "I'm full!" */
const GUESTS: AnimalId[] = ['monkey', 'pig', 'cat', 'dog', 'cow', 'lion', 'rabbit', 'bear']
const fast = () => import.meta.env.DEV && location.hash.includes('fast')
const ms = (n: number) => (fast() ? n / 4 : n)
const said = (p: Promise<unknown>, min: number, max: number) => Promise.race([Promise.all([p, wait(ms(min))]), wait(ms(max))])
type Seat = { who: AnimalId; it: Item }

export function Waiter({ items, act, level, onDone, miss }: StepProps) {
  const tables = act.n ?? 2
  const food = useMemo(() => items.filter((i) => i.more?.feed), [items])
  const plan = useMemo(() => Array.from({ length: tables }, () => {
    const who = shuffle(GUESTS), dish = shuffle(food)
    return [0, 1, 2].map((k): Seat => ({ who: who[k], it: dish[k % dish.length] }))
  }), [food, tables])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<'order' | 'serve' | 'full'>('order')
  const [talk, setTalk] = useState(-1) // the seat that is speaking
  const [seen, setSeen] = useState<number[]>([]) // seats whose order picture shows
  const [fed, setFed] = useState<number[]>([])
  const [oops, setOops] = useState(-1)
  const [sel, setSel] = useState<string | null>(null)
  const [slips, setSlips] = useState(0)
  const [used, setUsed] = useState<string[]>([])
  const turn = useRef(0)
  const alive = useAlive()
  const seats = plan[r]
  const hard = level.stars >= 3

  useEffect(() => {
    const t = ++turn.current
    const live = () => alive.current && turn.current === t
    setPhase('order'); setFed([]); setSeen([]); setTalk(-1); setOops(-1); setSel(null); setUsed([]); sfx.pop()
    ;(async () => {
      if (r === 0) await said(play(how('waiter')), 800, 9000)
      for (let k = 0; k < 3; k++) {
        if (!live()) return
        setTalk(k); setSeen((s) => [...s, k])
        await said(play(seats[k].it.more!.feed), 900, 4000)
        await wait(ms(120))
      }
      if (!live()) return
      setTalk(-1)
      await wait(ms(hard ? 300 : 600))
      if (!live()) return
      setSeen([]); setPhase('serve')
      if (r === 0) play(how('waiter_serve'))
    })()
  }, [r]) // eslint-disable-line

  /** tap a friend to hear (and see) the order again */
  const again = async (k: number) => {
    if (phase !== 'serve' || fed.includes(k)) return
    const t = ++turn.current
    setTalk(k); setSeen([k])
    await said(play(seats[k].it.more!.feed), 1300, 5000)
    if (alive.current && turn.current === t) { setTalk(-1); setSeen([]) }
  }
  const serve = async (o: Item, k: number) => {
    if (phase !== 'serve' || fed.includes(k)) return
    const t = ++turn.current
    setSel(null); setTalk(-1)
    if (seats[k].it.id !== o.id) {
      setOops(k); setSeen([k]); setSlips((s) => s + 1); sfx.bad(); miss()
      await said(play('pal_no', seats[k].it.more!.feed), 1500, 6000)
      if (alive.current && turn.current === t) { setOops(-1); setSeen([]) }
      return
    }
    const now = [...fed, k]
    setFed(now); setUsed((u) => [...u, o.id]); setSeen([]); sfx.ok()
    reward(o, slips === 0)
    if (now.length < 3) { play('e_yummy', o.clip.w); return }
    setPhase('full'); sfx.win()
    await said(play('e_yummy', 'e_full'), 1400, 3500)
    if (!alive.current) return
    if (r + 1 < tables) setR(r + 1)
    else onDone()
  }
  const mood: Mood = phase === 'full' ? 'cheer' : oops >= 0 ? 'oops' : 'idle'
  const dishes = food.filter((f) => seats.some((s) => s.it.id === f.id) || food.length <= 4)

  return (
    <>
      <div className="move">
        <div className={`scene-card wide feed-card waiter-card ph-${phase}`}>
          <RoundDots n={tables} at={r} won={phase === 'full'} onStage />
          <div className="waiter-seats">
            {seats.map((s, k) => {
              const done = fed.includes(k)
              const act_ = phase === 'full' || done ? 'cheer' : oops === k ? 'oops' : talk === k ? 'talk' : 'idle'
              return (
                <button key={`${r}${k}`} type="button" className={`waiter-seat ${done ? 'fed' : ''} ${sel && !done ? 'ready' : ''}`} data-drop={`seat${k}`} data-seat={k} onClick={() => { const o = food.find((f) => f.id === sel); if (o) serve(o, k); else again(k) }} aria-label={`Friend ${k + 1}`}>
                  <span className={`waiter-bubble ${seen.includes(k) || done ? 'on' : ''}`}>
                    {seen.includes(k) || done ? <Art art={s.it.art} still /> : <b>?</b>}
                  </span>
                  <Animal id={s.who} action={act_} actionKey={done ? 1 : 0} className="waiter-guest" />
                  <span className="waiter-plate">{done && <Art art={s.it.art} still />}</span>
                  {phase === 'full' && <span className="tag">I'm full!</span>}
                </button>
              )
            })}
            <span className="waiter-board" aria-hidden />
          </div>
          <div className={`feed-table n${dishes.length}`} key={r}>
            {dishes.map((o, k) => {
              const gone = used.includes(o.id) && !seats.some((s, j) => s.it.id === o.id && !fed.includes(j))
              const target = seats.findIndex((s, j) => s.it.id === o.id && !fed.includes(j))
              return (
                <button key={o.id} type="button" data-dish={o.id} {...(phase === 'serve' && !gone ? { 'data-to': target } : {})} {...(phase === 'serve' ? tag(target >= 0) : {})} className={`feed-food ${gone ? 'eaten' : ''} ${sel === o.id ? 'picked' : ''} ${phase !== 'serve' ? 'rest' : ''}`} style={{ animationDelay: `${k * 0.08}s` }}
                  onClick={() => { if (phase === 'serve' && !gone) { sfx.tap(); setSel(sel === o.id ? null : o.id); play(o.clip.w) } }} aria-label={`Dish ${k + 1}`}
                  {...drag({ part: '.feed-pic', off: phase !== 'serve' || gone, onStart: () => sfx.tap(), onDrop: ({ zone }) => { const m = /^seat(\d)$/.exec(zone ?? ''); if (m) serve(o, Number(m[1])) } })}>
                  <span className="feed-plate" aria-hidden />
                  <Art art={o.art} still className="feed-pic" />
                </button>
              )
            })}
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={() => play(how(phase === 'serve' ? 'waiter_serve' : 'waiter'))}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'order' ? <>Listen! <b>Who wants what?</b></> : phase === 'serve' ? <b>Here you are!</b> : <b>I'm full!</b>}</span>
          </button>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how(phase === 'serve' ? 'waiter_serve' : 'waiter'))}>
        {phase === 'full' ? <><E>I'm full!</E> Everybody is happy.</>
          : oops >= 0 ? <>Oops! The {seats[oops].who} wants <E>{seats[oops].it.more?.want ?? seats[oops].it.en}</E>.</>
            : phase === 'serve' ? <>Drag each dish to the friend who wants it. Tap a friend to hear again.</>
              : <>Three hungry friends! <E>Listen</E> and remember.</>}
      </Coach>
    </>
  )
}
