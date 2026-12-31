import { type PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Animal } from '../../characters'
import { ThingSvg } from '../../characters/things'
import { Art, useKid } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import { mkClip } from '../../content/big/market'
import { item } from '../../content/islands'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { E, RoundDots, type StepProps, mark, reward, shuffle, tag, wait } from '../shared'
import { ms } from '../stock'
import { Good, useSpeak } from './marketKit'

/* Shopping list: the child and the companion push a cart along the supermarket shelves. The companion reads the list
   out, one thing at a time ("Milk, please!"); the child rolls the cart to the right shelf and puts the thing in.
   The paper list ticks it ("Milk, check!"). A word shows on the list only once it is ticked, or after a wrong try. */
const EXTRA = ['apple', 'banana', 'egg', 'juice', 'rice', 'cake', 'pizza', 'grapes'].map((f) => `food_${f}`)
type Phase = 'ask' | 'tick' | 'end'

export default function ShopList({ items, act, onDone, miss }: StepProps) {
  const kid = useKid()
  const { list, bays } = useMemo(() => {
    const list = shuffle(items).slice(0, act.n ?? 4)
    const rest = shuffle(items.filter((i) => !list.includes(i)))
    const extra = shuffle(EXTRA.map(item).filter((i) => !items.includes(i)))
    const all = shuffle([...list, ...rest, ...extra].slice(0, 8))
    return { list, bays: [all.slice(0, 4), all.slice(4)] }
  }, [items, act.n])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<Phase>('ask')
  const [bay, setBay] = useState(0)
  const [roll, setRoll] = useState(0)
  const [bump, setBump] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [peek, setPeek] = useState(false)
  const [cart, setCart] = useState<string[]>([])
  const rolling = useRef(0)
  const { talk, speak, alive } = useSpeak()
  const now = list[r]
  const cue = (o: Item) => mkClip('get', o)
  const at = bays.findIndex((b) => b.includes(now))
  const Now = now.en[0].toUpperCase() + now.en.slice(1)

  useEffect(() => {
    setWrong([]); setPeek(false); setPhase('ask')
    speak(r === 0 ? 9000 : 4000, r === 0 && how('shoplist'), cue(list[r]))
  }, [r]) // eslint-disable-line

  /* the cart rolls to the next shelf: the shelves slide by, the wheels turn, the companion walks behind it */
  const go = (d: number) => {
    const to = Math.max(0, Math.min(bays.length - 1, bay + d))
    if (to === bay) { setBump((b) => b + 1); return }
    sfx.tap(); setBay(to); setRoll(d)
    const t = ++rolling.current
    setTimeout(() => { if (alive.current && rolling.current === t) setRoll(0) }, ms(560))
  }
  const push = (e: ReactPointerEvent<HTMLElement>) => {
    const el = e.currentTarget, id = e.pointerId, x0 = e.clientX
    const mv = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return
      el.style.transition = 'none'; el.style.translate = `${Math.max(-70, Math.min(70, ev.clientX - x0))}px 0`
    }
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
      el.style.transition = ''; el.style.translate = ''
      const dx = ev.clientX - x0
      if (Math.abs(dx) > 26) go(dx > 0 ? 1 : -1)
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }

  const take = async (o: Item) => {
    reward(o, wrong.length === 0)
    setCart((c) => [...c, o.id]); setPhase('tick'); sfx.ok()
    const last = r + 1 >= list.length
    await speak(1500, mkClip('check', o))
    if (!alive.current) return
    if (!last) { setR(r + 1); return }
    setPhase('end'); sfx.win(); play('mk_alldone')
    await wait(ms(1300))
    if (alive.current) onDone()
  }
  const pick = (o: Item) => {
    if (phase !== 'ask') return false
    if (o !== now) {
      if (wrong.includes(o.id)) return false
      setWrong((w) => [...w, o.id]); setPeek(true); sfx.bad(); miss()
      speak(5000, o.clip.w, 'pal_no', cue(now))
      return false
    }
    take(o)
    return true
  }
  const again = () => { if (phase === 'ask') speak(4000, cue(now)) }
  const mood: Mood = phase === 'end' ? 'cheer' : wrong.length && phase === 'ask' ? 'oops' : 'idle'
  const last = bays.flat().find((o) => o.id === wrong[wrong.length - 1])
  const kidAct = roll ? 'walk' : phase === 'end' ? 'cheer' : talk ? 'talk' : wrong.length && phase === 'ask' ? 'oops' : 'idle'

  return (
    <>
      <div className="move">
        <div className={`scene-card wide mk-card mk-shop-card ph-${phase}`}>
          <div className="mk-aisle">
            <span className="mk-lamps" aria-hidden><i /><i /><i /></span>
            <div className="mk-strip" style={{ width: `${bays.length * 100}%`, translate: `${(-bay * 100) / bays.length}% 0` }}>
              {bays.map((b, bi) => (
                <div key={bi} className={`mk-bay b${bi}`} aria-hidden={bi !== bay}>
                  <span className="mk-bay-sign" aria-hidden><i /><i /><i /></span>
                  <div className="mk-bay-goods">
                    {b.map((o, k) => (
                      <Good key={o.id} o={o} live={phase === 'ask' && bi === bay} zones={['cart']} dev={bi === bay ? tag(o === now) : undefined} cls="shelf"
                        state={wrong.includes(o.id) ? 'wrong' : ''} onPick={pick} label={`Shelf ${bi + 1}, thing ${k + 1}`} style={{ animationDelay: `${k * 0.05}s` }}>
                        <span className="mk-price" aria-hidden />
                      </Good>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {bay > 0 && <button type="button" className="mk-roll l" {...mark(phase === 'ask' && at < bay)} onClick={() => go(-1)} aria-label="Push the cart left"><Icon name="left" size={30} /></button>}
            {bay < bays.length - 1 && <button type="button" className="mk-roll r" {...mark(phase === 'ask' && at > bay)} onClick={() => go(1)} aria-label="Push the cart right"><Icon name="right" size={30} /></button>}
          </div>
          <div className="mk-floor" data-drop="cart">
            <button type="button" className={`mk-shopper ${roll < 0 ? 'back' : ''}`} onClick={again} aria-label="Your friend">
              <Animal id={kid} action={kidAct} actionKey={r + cart.length} />
            </button>
            <span className={`mk-cart ${roll ? 'rolling' : ''}`} key={`c${bump}`} onPointerDown={push} role="img" aria-label="The cart">
              <span className="mk-cart-in" aria-hidden>{cart.map((id, k) => <Art key={id} art={item(id).art} still className={`mk-in p${k % 4}`} />)}</span>
              <ThingSvg id="mk_cart" />
            </span>
            <div className="mk-list" aria-label="Shopping list">
              <b>My list</b>
              {list.map((o, k) => {
                const done = cart.includes(o.id), cur = k === r && phase === 'ask'
                return (
                  <span key={o.id} className={`mk-li ${done ? 'done' : ''} ${cur ? 'now' : ''}`}>
                    <i>{done && <svg viewBox="0 0 40 40" aria-hidden><path d="M7 21 l9 9 l17 -20" fill="none" stroke="#1fae5c" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>}</i>
                    {done || (cur && peek) ? <em>{o.en}</em> : <u aria-hidden />}
                  </span>
                )
              })}
            </div>
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'end' ? <b>All done!</b> : phase === 'tick' ? <><b>{Now}</b>, check!</> : peek ? <><b>{Now}</b>, please!</> : <>Listen! <b>What is next?</b></>}</span>
          </button>
          <RoundDots n={list.length} at={r} won={phase !== 'ask'} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how('shoplist'), phase === 'ask' && cue(now))}>
        {phase === 'end' ? <>We got <E>everything</E>. Great shopping!</>
          : phase === 'tick' ? <><E>{Now}</E>, check!</>
            : last ? <>That is <E>{last.en}</E>. We need <E>{now.en}</E>.</>
              : <><E>Listen</E>. Push the cart to the right shelf, then put the thing in the cart.</>}
      </Coach>
    </>
  )
}
