import { useEffect, useMemo, useRef, useState } from 'react'
import { ThingSvg } from '../../characters/things'
import { Art } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import { MARKET_COUNT } from '../../content/big/market'
import { item } from '../../content/islands'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { E, RoundDots, type StepProps, reward, shuffle } from '../shared'
import { clearDrag } from '../drag'
import { Stock, ms } from '../stock'
import { PALS, Pal, useSpeak } from './marketKit'

/* Fruit scale: a friend says how many and which fruit ("Three lemons!"). The child puts that fruit on the pan, one at a
   time, and the app counts along. The other pan holds a weight that is as heavy as the right number of fruit: the scale
   is level when the count is right, and tips over when there are too many (tap a fruit to take it off).
   Neither the fruit nor the number is shown before a wrong try. */
const CAN = new Set(MARKET_COUNT.map((f) => `food_${f}`))
const MAX = 6
const WORD = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']

export default function Scale({ items, pool, act, onDone, miss }: StepProps) {
  const fruit = useMemo(() => {
    const mine = items.filter((i) => CAN.has(i.id))
    const more = shuffle(pool.filter((i) => CAN.has(i.id) && !mine.includes(i)))
    const all = [...mine, ...more]
    return shuffle(all.length >= 3 ? all : [...CAN].map(item)).slice(0, 4)
  }, [items, pool])
  const n = act.n ?? 4
  const plan = useMemo(() => {
    const who = shuffle(PALS), nums = [...shuffle([2, 3, 4, 5]), ...shuffle([1, 2, 3, 4, 5])], order = [...shuffle(fruit), ...shuffle(fruit)]
    return Array.from({ length: n }, (_, k) => ({ who: who[k % who.length], o: order[k % order.length], need: nums[k % nums.length] }))
  }, [fruit, n])
  const [r, setR] = useState(0)
  const [count, setCount] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [peek, setPeek] = useState(false)
  const [won, setWon] = useState(false)
  const c = useRef(0)
  const clean = useRef(true)
  const done = useRef(false)
  const timer = useRef(0)
  const { talk, speak, alive } = useSpeak()
  const { who, o, need } = plan[r]
  const cue = (): [string, string] => [`num_${need}`, need === 1 ? o.clip.w : `mk_pl_${o.id.slice(5)}`]
  const name = (k: number) => (k === 1 ? o.en : o.plural ?? o.en)

  useEffect(() => {
    c.current = 0; clean.current = true; done.current = false
    setCount(0); setWrong([]); setPeek(false); setWon(false)
    speak(r === 0 ? 9000 : 4000, r === 0 && how('scale'), ...cue())
    return () => clearTimeout(timer.current)
  }, [r]) // eslint-disable-line

  const win = async () => {
    if (!alive.current || done.current || c.current !== need) return
    done.current = true
    reward(o, clean.current)
    setWon(true); sfx.win()
    await speak(1500, ...cue())
    if (!alive.current) return
    if (r + 1 < n) setR(r + 1)
    else onDone()
  }
  /* level for a moment = right; one more in that moment and it tips */
  const settle = () => { clearTimeout(timer.current); if (c.current === need) timer.current = window.setTimeout(win, ms(700)) }
  const put = (g: Item, el: HTMLElement) => {
    if (done.current) return false
    if (g !== o) {
      if (wrong.includes(g.id)) return false
      setWrong((w) => [...w, g.id]); setPeek(true); clean.current = false; sfx.bad(); miss()
      speak(6000, g.clip.w, 'pal_no', ...cue())
      return false
    }
    if (c.current >= MAX) return false
    c.current++; setCount(c.current); sfx.pop()
    requestAnimationFrame(() => clearDrag(el.querySelector('.good-grab'))) // the crate is never empty
    if (c.current > need) {
      if (c.current === need + 1) { clean.current = false; setPeek(true); miss(); sfx.bad(); speak(5000, how('scale_many')) }
      else play(`num_${c.current}`)
    } else play(`num_${c.current}`)
    settle()
    return true
  }
  const off = () => {
    if (done.current || c.current === 0) return
    c.current--; setCount(c.current); sfx.tap()
    if (c.current > 0) play(`num_${c.current}`)
    settle()
  }
  const again = () => { if (!done.current) speak(4000, ...cue()) }
  const tilt = won ? 0 : Math.max(-15, Math.min(15, (count - need) * 6))
  const many = count > need
  const mood: Mood = won ? 'cheer' : many || wrong.length ? 'oops' : 'idle'
  const last = fruit.find((f) => f.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="move">
        <div className={`scene-card wide feed-card mk-card mk-scale-card ${won ? 'won' : ''}`}>
          <div className="mk-scale-stage" data-drop="pan" {...(import.meta.env.DEV ? { 'data-left': need - count } : {})}>
            <span className="mk-trees" aria-hidden><i /><i /><i /></span>
            <Pal who={who} k={r} cls="small" action={won ? 'cheer' : (many || wrong.length) && !talk ? 'oops' : talk ? 'talk' : 'idle'} onTap={again} />
            <div className={`mk-balance ${many ? 'many' : ''}`} style={{ '--tilt': tilt } as React.CSSProperties} key={r}>
              <span className="mk-post" aria-hidden />
              <span className="mk-foot" aria-hidden />
              <div className="mk-beam">
                <span className="mk-pan l">
                  <span className="mk-dish" aria-hidden />
                  <span className="mk-weight"><ThingSvg id="mk_weight" /><b>{peek || won ? need : '?'}</b></span>
                </span>
                <span className="mk-pan r">
                  <span className="mk-dish" aria-hidden />
                  <span className={`mk-pile n${count}`}>
                    {Array.from({ length: count }, (_, k) => (
                      <button key={k} type="button" className={`mk-on p${k}`} onClick={off} aria-label={`Take one off (${k + 1})`}><Art art={o.art} still /></button>
                    ))}
                  </span>
                </span>
                <i className="mk-knob" aria-hidden />
              </div>
            </div>
            <span className="mk-grass" aria-hidden />
          </div>
          <Stock items={fruit} zones={['pan']} live={!won} cls="mk-scale-tray"
            state={(g) => (wrong.includes(g.id) ? 'wrong' : '')} correct={(g) => g === o} onPick={(g, el) => put(g, el)} />
          <button type="button" className="prompt on-stage feed-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{won ? <><b>{WORD[need]} {name(need)}</b>!</> : many ? <b>Too many!</b> : peek ? <><b>{WORD[need]} {name(need)}</b>!</> : count ? <b>{count}</b> : <>Listen! <b>How many?</b></>}</span>
          </button>
          <RoundDots n={n} at={r} won={won} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how('scale'), ...(done.current ? [] : cue()))}>
        {won ? <><E>{WORD[need]} {name(need)}</E>! The scale is level.</>
          : many ? <><E>Too many!</E> Tap one on the scale to take it off.</>
            : last ? <>That is <E>{last.en}</E>. The {who} wants <E>{name(2)}</E>.</>
              : <><E>Listen</E>: how many, and which fruit? Put them on the scale.</>}
      </Coach>
    </>
  )
}
