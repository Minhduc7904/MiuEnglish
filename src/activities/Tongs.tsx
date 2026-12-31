import { useEffect, useMemo, useRef, useState } from 'react'
import type { AnimalId } from '../characters'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { item } from '../content/islands'
import { SHOP_FOOD } from '../content/topics/noodle'
import type { Item } from '../content/types'
import { play, sfx, how } from '../lib/audio'
import { E, RoundDots, type StepProps, reward, shuffle, useAlive, wait } from './shared'
import { Guest, Stock, ms, said } from './stock'

/* Fill the plate: the child works at the buffet. A friend asks for three things, one after the other; the child picks
   each one up with the tongs and puts it on the plate. A full plate goes to the friend. */
const GUESTS: AnimalId[] = ['pig', 'cat', 'dog', 'monkey', 'bear', 'rabbit', 'cow', 'lion']

export function Tongs({ items, act, onDone, miss }: StepProps) {
  const plates = act.n ?? 2
  const food = useMemo(() => {
    const mine = items.filter((i) => i.more?.feed)
    return (mine.length >= 3 ? shuffle(mine) : shuffle(SHOP_FOOD.map(item))).slice(0, 6)
  }, [items])
  const plan = useMemo(() => {
    const who = shuffle(GUESTS)
    return Array.from({ length: plates }, (_, k) => ({ who: who[k % who.length], dishes: shuffle(food).slice(0, 3) }))
  }, [food, plates])
  const [r, setR] = useState(0)
  const [on, setOn] = useState<string[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const [served, setServed] = useState(false)
  const [talk, setTalk] = useState(false)
  const done = useRef<string[]>([])
  const turn = useRef(0)
  const alive = useAlive()
  const { who, dishes } = plan[r]
  const now: Item | undefined = dishes[on.length]
  const cue = (o: Item) => o.more!.feed

  const speak = async (...clips: Parameters<typeof play>) => {
    const t = ++turn.current
    setTalk(true)
    await said(play(...clips), 600, 6000)
    if (alive.current && turn.current === t) setTalk(false)
  }
  useEffect(() => {
    done.current = []
    setOn([]); setWrong([]); setServed(false); sfx.pop()
    speak(r === 0 && how('tongs'), cue(dishes[0]))
  }, [r]) // eslint-disable-line

  const pick = (o: Item) => {
    const want = dishes[done.current.length]
    if (served || !want) return
    if (o.id !== want.id) {
      if (wrong.includes(o.id)) return
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      speak(o.clip.w, 'pal_no', cue(want))
      return
    }
    reward(o, wrong.length === 0)
    done.current = [...done.current, o.id]
    setOn(done.current); setWrong([]); sfx.ok()
    const next = dishes[done.current.length]
    if (next) { speak(cue(next)); return }
    finish()
  }
  const finish = async () => {
    turn.current++
    await wait(ms(350))
    if (!alive.current) return
    setServed(true); setTalk(false); sfx.win()
    await said(play('w_say_here', 'pal_yum'), 1500, 3800)
    if (!alive.current) return
    if (r + 1 < plates) setR(r + 1)
    else onDone()
  }
  const mood: Mood = served ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = food.find((o) => o.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="move">
        <div className={`scene-card wide feed-card buffet-card ${served ? 'served' : ''}`}>
          <div className="buffet-stage" data-drop="plate">
            <span className="buffet-lamps" aria-hidden><i /><i /><i /></span>
            <Guest who={who} action={served ? 'cheer' : wrong.length && !talk ? 'oops' : talk ? 'talk' : 'idle'} wants={dishes} done={on} now={now?.id} hide={!wrong.length} onTap={() => { if (now) speak(cue(now)) }} />
            <span className="buffet-plate" key={r}>
              <span className="buffet-dish" aria-hidden />
              {dishes.map((d, k) => on.includes(d.id) && <Art key={d.id} art={d.art} still className={`buffet-on p${k}`} />)}
            </span>
            <span className="buffet-shelf" aria-hidden />
          </div>
          <Stock items={food} zones={['plate']} live={!served && !!now} tongs cls="buffet-trays"
            state={(o) => (wrong.includes(o.id) ? 'wrong' : '')} correct={(o) => o.id === now?.id} onPick={(o) => { pick(o) }} />
          <button type="button" className="prompt on-stage feed-prompt" onClick={() => { if (now) speak(cue(now)) }}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{served ? <b>Here you are!</b> : now && !wrong.length ? <>Listen! <b>What do I want?</b></> : now ? <>I want <b>{now.more?.want ?? now.en}</b>, please!</> : <b>Yummy!</b>}</span>
          </button>
          <RoundDots n={plates} at={r} won={served} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how('tongs'), now ? cue(now) : false)}>
        {served ? <><E>Here you are!</E> The {who} is happy.</>
          : last ? <>That is <E>{last.en}</E>. The {who} wants <E>{now?.more?.want ?? now?.en}</E>.</>
            : <><E>Listen</E> to the {who}. Then put the food on the plate with the tongs.</>}
      </Coach>
    </>
  )
}
