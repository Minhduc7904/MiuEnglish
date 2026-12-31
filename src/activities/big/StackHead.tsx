import { useEffect, useMemo, useRef, useState } from 'react'
import { Animal } from '../../characters'
import { Art, useKid } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import { mkClip } from '../../content/big/market'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { clearDrag } from '../drag'
import { E, RoundDots, type StepProps, reward, shuffle, wait } from '../shared'
import { Stock, ms } from '../stock'
import { Ask, useSpeak } from './marketKit'

/* Fruit tower (after the song "Ten Apples On My Head"): the companion asks for one thing after the other
   ("Put the lemon on my head!") and the child stacks them on its head. The tower sways more with every piece,
   and when it is finished it all tumbles down. What is asked for is only heard. */
export default function StackHead({ items, act, onDone, miss }: StepProps) {
  const kid = useKid()
  const n = act.n ?? 6
  const { tray, calls } = useMemo(() => {
    const fresh = items.slice(0, 4) // the new words come first, each once; then anything on the table
    const tray = shuffle([...fresh, ...shuffle(items.slice(4)).slice(0, 2)])
    const calls = shuffle(fresh)
    for (const o of [...shuffle(tray), ...shuffle(tray), ...shuffle(tray)]) if (calls.length < n && o !== calls[calls.length - 1]) calls.push(o)
    return { tray, calls: calls.slice(0, n) }
  }, [items, n])
  const [tower, setTower] = useState<Item[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const [fall, setFall] = useState(false)
  const up = useRef<Item[]>([])
  const { talk, speak, alive } = useSpeak()
  const now: Item | undefined = calls[tower.length]
  const cue = (o: Item) => mkClip('head', o)

  useEffect(() => { speak(9000, how('stack'), cue(calls[0])) }, []) // eslint-disable-line

  const finish = async () => {
    await wait(ms(400))
    if (!alive.current) return
    setFall(true); sfx.win(); play('mk_whoa')
    for (let k = 0; k < 4; k++) { await wait(ms(160)); sfx.pop() }
    await wait(ms(650))
    if (alive.current) onDone()
  }
  const put = (o: Item, el: HTMLElement) => {
    const want = calls[up.current.length]
    if (!want || fall) return false
    if (o !== want) {
      if (wrong.includes(o.id)) return false
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      speak(6000, o.clip.w, 'pal_no', cue(want))
      return false
    }
    reward(o, wrong.length === 0)
    up.current = [...up.current, o]
    setTower(up.current); setWrong([]); sfx.pop(); sfx.tick(up.current.length)
    requestAnimationFrame(() => clearDrag(el.querySelector('.good-grab')))
    const next = calls[up.current.length]
    if (next) speak(4000, cue(next))
    else finish()
    return true
  }
  const again = () => { if (now && !fall) speak(4000, cue(now)) }
  const mood: Mood = fall ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = tray.find((o) => o.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="move">
        <div className={`scene-card wide feed-card mk-card mk-stack-card ${fall ? 'fall' : ''}`}>
          <div className="mk-stack-stage" data-drop="head">
            <span className="mk-trees" aria-hidden><i /><i /><i /></span>
            <span className="mk-grass" aria-hidden />
            <div className="mk-stack-col" style={{ '--n': tower.length } as React.CSSProperties}>
              <div className="mk-tower" aria-label={`${tower.length} on the head`}>
                {tower.map((o, k) => <span key={k} className={`mk-tf t${k % 4}`} style={{ '--k': k } as React.CSSProperties}><Art art={o.art} still /></span>)}
              </div>
              <button type="button" className="mk-stack-kid" onClick={again} aria-label="Your friend">
                <Animal id={kid} action={fall ? 'cheer' : wrong.length && !talk ? 'oops' : talk ? 'talk' : 'idle'} actionKey={tower.length} />
              </button>
              {now && !fall && <span className="order-ticket n1 mk-stack-ask" key={tower.length}><span className="order-item"><Ask o={now} show={wrong.length > 0} /></span></span>}
            </div>
          </div>
          <Stock items={tray} zones={['head']} live={!!now && !fall} cls="mk-stack-tray"
            state={(o) => (wrong.includes(o.id) ? 'wrong' : '')} correct={(o) => o === now} onPick={(o, el) => put(o, el)} />
          <button type="button" className="prompt on-stage feed-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{fall || !now ? <b>Whoa!</b> : wrong.length ? <>The <b>{now.en}</b>, please!</> : <>Listen! <b>What goes on top?</b></>}</span>
          </button>
          <RoundDots n={n} at={tower.length} won={fall} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how('stack'), now && !fall && cue(now))}>
        {fall ? <><E>Whoa!</E> They all fall down!</>
          : last && now ? <>That is <E>{last.en}</E>. Put the <E>{now.en}</E> on the head.</>
            : <><E>Listen</E>. Then put the right thing on your friend's head. {tower.length > 2 ? 'It wobbles!' : ''}</>}
      </Coach>
    </>
  )
}
