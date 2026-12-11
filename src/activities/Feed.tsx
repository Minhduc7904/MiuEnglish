import { useEffect, useMemo, useRef, useState } from 'react'
import { type AnimalId, CHARS } from '../characters'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { Stage } from '../scenes/Stage'
import { drag } from './drag'
import { E, RoundDots, type StepProps, options, reward, shuffle, tag, useAlive, wait } from './shared'

/* "I want a banana, please!" A hungry animal asks for a food; the child drags it from the picnic table to the animal
   (a tap works too), the food flies to the animal's mouth and the animal munches it bite by bite, then cheers. */
const EATERS: AnimalId[] = ['monkey', 'pig', 'cat', 'dog', 'cow', 'lion'] // the rigs that have a mouth that opens
const EATER_VI: Partial<Record<AnimalId, string>> = { monkey: 'khỉ', pig: 'lợn', cat: 'mèo', dog: 'cún', cow: 'bò', lion: 'sư tử' }
const MOUTH = 'ellipse[fill="#7a2335"]' // the inside of every rig's mouth (characters/parts.tsx)
const fast = () => import.meta.env.DEV && location.hash.includes('fast')
const ms = (n: number) => (fast() ? n / 4 : n)
/** wait for a line to be spoken: at least `min` ms, and never longer than `max` (an interrupted clip never reports its end) */
const said = (p: Promise<unknown>, min: number, max: number) => Promise.race([Promise.all([p, wait(ms(min))]), wait(ms(max))])
type Fly = { item: Item; x: number; y: number; size: number; dx: number; dy: number }

export function Feed({ items, pool, act, level, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items).slice(0, act.n ?? 5), [items, act.n])
  const eaters = useMemo(() => shuffle(EATERS), [])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const [action, setAction] = useState('idle')
  const [key, setKey] = useState(0)
  const [fly, setFly] = useState<Fly | null>(null)
  const [bite, setBite] = useState(0)
  const [k, setK] = useState(1.1)
  const card = useRef<HTMLDivElement>(null)
  const turn = useRef(0)
  const alive = useAlive()
  const it = rounds[r]
  const who = eaters[r % eaters.length]
  const opts = useMemo(() => options(it, pool, level.stars >= 2 ? 3 : 2), [it, pool, level.stars])
  const cue = it.more?.feed ?? it.clip.f
  const want = it.more?.want ?? it.en
  const act_ = (a: string) => { setAction(a); setKey((k) => k + 1) }

  const ask = async (intro = false) => {
    const t = ++turn.current
    act_('talk')
    await said(play(intro && vi('feed'), cue), 1300, intro ? 9000 : 4500)
    if (alive.current && turn.current === t) act_('idle')
  }
  // the scene is cropped to fill the card: size the animal so its head stays clear of the prompt pill
  useEffect(() => {
    const el = card.current?.querySelector('.feed-stage')
    if (!el) return
    const fit = () => {
      const { width: w, height: h } = el.getBoundingClientRect()
      const s = Math.max(w / 800, h / 500)
      if (s > 0) setK(Math.max(0.6, Math.min(1.5, (h / s - 84 - 96 / s) / 185, w / s / 280)))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    setWrong([]); setWon(false); setFly(null); setBite(0); sfx.pop()
    ask(r === 0)
  }, [r]) // eslint-disable-line

  const choose = async (o: Item, el: HTMLElement) => {
    if (won || wrong.includes(o.id)) return
    const t = ++turn.current
    if (o.id !== it.id) {
      setWrong((w) => [...w, o.id]); sfx.bad(); miss(); act_('oops')
      await said(play(o.clip.w, vi('wrong'), cue), 1300, 4000)
      if (alive.current && turn.current === t) act_('idle')
      return
    }
    setWon(true); sfx.pop(); act_('idle')
    reward(it, wrong.length === 0)
    // from the plate to the mouth, measured on screen so it works for every animal and every layout
    const box = card.current!.getBoundingClientRect()
    const from = (el.querySelector('svg') ?? el).getBoundingClientRect()
    const stage = card.current!.querySelector('.feed-stage')!.getBoundingClientRect()
    const m = card.current!.querySelector(`.feed-stage ${MOUTH}`)?.getBoundingClientRect()
    const to = m ? { x: m.left + m.width / 2, y: m.top + m.height / 2 + from.height * 0.16 } : { x: stage.left + stage.width / 2, y: stage.top + stage.height * 0.5 }
    setFly({ item: o, x: from.left - box.left, y: from.top - box.top, size: from.width, dx: to.x - (from.left + from.width / 2), dy: to.y - (from.top + from.height / 2) })
    await wait(ms(620))
    if (!alive.current) return
    act_('talk') // the jaw works while the food gets smaller: munch, munch, munch
    for (let b = 1; b <= 3; b++) {
      setBite(b); sfx.pop()
      await wait(ms(330))
      if (!alive.current) return
    }
    setFly(null); act_('cheer'); sfx.ok()
    await said(play('e_yummy', it.clip.w), 1300, 4500)
    await wait(ms(400))
    if (!alive.current) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = opts.find((o) => o.id === wrong[wrong.length - 1])
  const name = EATER_VI[who] ?? ''

  return (
    <>
      <div className="move">
        <div className="scene-card wide feed-card" ref={card}>
          <div className="feed-stage" data-drop="eater">
            <Stage animal={who} scene={CHARS[who].scene} action={action} actionKey={key} k={k} onTap={() => { if (!won) ask() }} label={who} className="feed-svg" />
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={() => { if (!won) ask() }}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{won ? <b>Yummy!</b> : <>I want <b>{want}</b>, please!</>}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div className={`feed-table n${opts.length}`} key={r}>
            {opts.map((o, k) => {
              const eaten = won && o.id === it.id
              const no = wrong.includes(o.id)
              return (
                <button key={o.id} type="button" {...tag(o.id === it.id)} className={`feed-food ${eaten ? 'eaten right' : ''} ${no ? 'wrong' : ''} ${won && !eaten ? 'rest' : ''}`} style={{ animationDelay: `${k * 0.08}s` }} onClick={(e) => choose(o, e.currentTarget)} aria-label={`Món thứ ${k + 1}`}
                  {...drag({ part: '.feed-pic', off: won || no, onStart: () => { sfx.tap(); act_('talk') }, onDrop: ({ zone, el }) => { if (zone !== 'eater') { act_('idle'); return } choose(o, el as HTMLElement); return o.id === it.id ? 'keep' : undefined } })}>
                  <span className="feed-plate" aria-hidden />
                  <Art art={o.art} still className="feed-pic" />
                  {no && <span className="tag">{o.en}</span>}
                </button>
              )
            })}
          </div>
          {fly && (
            <div className={`feed-fly b${bite}`} style={{ left: fly.x, top: fly.y, width: fly.size, height: fly.size, '--dx': `${fly.dx}px`, '--dy': `${fly.dy}px` } as React.CSSProperties} aria-hidden>
              <span className="feed-bite"><Art art={fly.item.art} still /></span>
              {bite > 0 && <span className="feed-crumbs" key={bite}><i /><i /><i /><i /></span>}
            </div>
          )}
        </div>
      </div>
      <Coach mood={mood} onTap={() => { if (!won) ask(true) }}>
        {won ? <><E>Yummy!</E> Bạn {name} ăn <E>{it.en}</E> ngon lành!</>
          : last ? <>Đó là <E>{last.en}</E>. Bạn {name} muốn món khác cơ, bé nghe lại nhé!</>
            : <>Bạn {name} đói bụng rồi! Nghe xem bạn ấy muốn ăn gì: <E>I want {want}, please!</E> Bé kéo món đó vào miệng bạn ấy nhé.</>}
      </Coach>
    </>
  )
}
