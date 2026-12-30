import { useEffect, useMemo, useRef, useState } from 'react'
import { Animal, type AnimalId } from '../characters'
import { ThingSvg } from '../characters/things'
import { Art, useKid } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { MANNERS } from '../content/topics/noodle'
import type { Item } from '../content/types'
import { play, sfx, how } from '../lib/audio'
import { drag } from './drag'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive, wait } from './shared'

/* Presents. The companion and a friend give each other presents, and the child chooses the polite words:
   giving → "Here you are." · getting → "Thank you." · answering thanks → "You're welcome."
   On even rounds the child gives (drags the present to the friend); on odd rounds the friend gives.
   Then the present opens and there is a toy inside. */
const FRIENDS: AnimalId[] = ['monkey', 'cat', 'dog', 'rabbit', 'bear', 'pig']
const TOYS = ['toy_ball', 'toy_teddy', 'toy_car', 'toy_doll', 'toy_kite', 'toy_robot']
const fast = () => import.meta.env.DEV && location.hash.includes('fast')
const ms = (n: number) => (fast() ? n / 4 : n)
const said = (p: Promise<unknown>, min: number, max: number) => Promise.race([Promise.all([p, wait(ms(min))]), wait(ms(max))])
const SAY = Object.fromEntries(MANNERS.map((m) => [m.id, m])) as Record<string, Item>
type Line = { who: 'kid' | 'friend'; text: string } | null

export function GivePresent({ act, level, onDone, miss }: StepProps) {
  const n = act.n ?? 3
  const hard = !!act.hard
  const friends = useMemo(() => shuffle(FRIENDS), [])
  const toys = useMemo(() => shuffle(TOYS), [])
  const [r, setR] = useState(0)
  const [side, setSide] = useState<'kid' | 'friend'>('kid')
  const [canGive, setCanGive] = useState(false)
  const [ask, setAsk] = useState<string | null>(null)
  const [opts, setOpts] = useState<Item[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const [line, setLine] = useState<Line>(null)
  const [open, setOpen] = useState(false)
  const [kAct, setKAct] = useState({ a: 'idle', k: 0 })
  const [fAct, setFAct] = useState({ a: 'idle', k: 0 })
  const kid = useKid()
  const turn = useRef(0)
  const next = useRef<(() => void) | null>(null)
  const slips = useRef(0)
  const alive = useAlive()
  const friend = friends[r % friends.length]
  const gives = r % 2 === 0 // the child gives on even rounds
  const k_ = (a: string) => setKAct((c) => ({ a, k: c.k + 1 }))
  const f_ = (a: string) => setFAct((c) => ({ a, k: c.k + 1 }))

  useEffect(() => {
    const t = ++turn.current
    const live = () => alive.current && turn.current === t
    /** wait until the child has done the thing on screen */
    const until = () => new Promise<void>((res) => { next.current = res })
    /** the child picks the words; resolves when the right ones are picked */
    const choose = async (id: string) => {
      const others = shuffle(MANNERS.filter((m) => m.id !== id)).slice(0, level.stars === 1 && !hard ? 1 : 2)
      slips.current = 0
      setWrong([]); setOpts(shuffle([SAY[id], ...others])); setAsk(id)
      play('q_say')
      await until()
      setAsk(null)
    }
    const speak = async (who: 'kid' | 'friend', id: string) => {
      setLine({ who, text: SAY[id].prompt })
      if (who === 'kid') k_('talk'); else f_('talk')
      await said(play(who === 'kid' ? SAY[id].clip.w : `pal_${id.slice(4)}`), 800, 3000)
      if (who === 'kid') k_('idle'); else f_('idle')
    }
    setOpen(false); setAsk(null); setLine(null); setCanGive(false); setSide(gives ? 'kid' : 'friend'); k_('idle'); f_('idle'); sfx.pop()
    ;(async () => {
      if (r === 0) await said(play(how('present')), 800, 9000)
      if (!live()) return
      if (gives) {
        setCanGive(true)
        play('present_give')
        await until()
        if (!live()) return
        setCanGive(false)
        if (hard) { await choose('say_here'); if (!live()) return }
        setSide('friend'); sfx.pop()
        await speak('kid', 'say_here'); if (!live()) return
        f_('cheer')
        await speak('friend', 'say_thanks'); if (!live()) return
        await choose('say_welcome'); if (!live()) return
        await speak('kid', 'say_welcome'); if (!live()) return
      } else {
        await wait(ms(250)); if (!live()) return
        setSide('kid'); sfx.pop()
        await speak('friend', 'say_here'); if (!live()) return
        await choose('say_thanks'); if (!live()) return
        k_('cheer')
        await speak('kid', 'say_thanks'); if (!live()) return
        await speak('friend', 'say_welcome'); if (!live()) return
      }
      setLine(null); setOpen(true); sfx.win(); k_('cheer'); f_('cheer')
      await said(play('e_wow'), 1300, 3000)
      if (!live()) return
      if (r + 1 < n) setR(r + 1)
      else onDone()
    })()
  }, [r]) // eslint-disable-line

  const give = () => { if (canGive) { const f = next.current; next.current = null; f?.() } }
  const pick = async (o: Item) => {
    if (!ask || wrong.includes(o.id)) return
    if (o.id !== ask) {
      setWrong((w) => [...w, o.id]); slips.current++; sfx.bad(); miss()
      play(o.clip.w, how('wrong'), 'q_say')
      return
    }
    sfx.ok(); reward(o, slips.current === 0)
    const f = next.current; next.current = null; f?.()
  }
  const mood: Mood = open ? 'cheer' : wrong.length && ask ? 'oops' : 'idle'

  return (
    <>
      <div className="move">
        <div className={`scene-card wide gp-card side-${side} ${open ? 'opened' : ''}`}>
          <RoundDots n={n} at={r} won={open} onStage />
          <div className="gp-stage">
            <div className="gp-who gp-kid">
              {line?.who === 'kid' && <span className="gp-line">{line.text}</span>}
              <Animal id={kid} action={kAct.a} actionKey={kAct.k} className="gp-fig" />
            </div>
            <button type="button" className={`gp-who gp-friend ${canGive ? 'ready' : ''}`} data-drop="friend" onClick={give} aria-label={`Your friend, the ${friend}`}>
              {line?.who === 'friend' && <span className="gp-line">{line.text}</span>}
              <Animal id={friend} action={fAct.a} actionKey={fAct.k} className="gp-fig" />
            </button>
            <button type="button" className={`gp-gift ${canGive ? 'can' : ''}`} {...(canGive ? tag(true) : {})} onClick={give} aria-label="The present"
              {...drag({ off: !canGive, onStart: () => sfx.tap(), onDrop: ({ zone }) => { if (zone === 'friend') give() } })}>
              {open && <span className="gp-toy"><Art art={{ k: 'prop', id: toys[r % toys.length] }} still /></span>}
              <ThingSvg id={open ? 'gift_open' : 'gift'} />
            </button>
          </div>
          <div className="gp-says">
            {ask ? opts.map((o) => (
              <button key={o.id} type="button" {...tag(o.id === ask)} className={`gp-say ${wrong.includes(o.id) ? 'wrong' : ''}`} onClick={() => pick(o)}>
                <Art art={o.art} still />
                <b>{o.en}</b>
              </button>
            )) : <span className="gp-wait">{canGive ? <><Icon name="hand" size={26} /> Give the present to your friend!</> : open ? <>Wow! A surprise!</> : <>Listen…</>}</span>}
          </div>
          {ask && (
            <button type="button" className="prompt on-stage" onClick={() => play('q_say')}>
              <span className="say"><Icon name="speaker" size={28} /></span>
              <span><b>What do you say?</b></span>
            </button>
          )}
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(ask ? 'q_say' : canGive ? 'present_give' : how('present'))}>
        {open ? <><E>Wow!</E> Look what is inside!</>
          : ask && wrong.length ? <>Not that one. <E>What do you say?</E> Try again!</>
            : ask ? <>Your turn to talk. <E>What do you say?</E> Tap the right words.</>
              : canGive ? <>Drag the present to the {friend} and say: <E>Here you are!</E></>
                : <>Friends are kind. Listen to what they say.</>}
      </Coach>
    </>
  )
}
