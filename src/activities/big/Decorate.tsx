import { useEffect, useMemo, useRef, useState } from 'react'
import { Animal, type AnimalId } from '../../characters'
import { ThingSvg } from '../../characters/things'
import { Art } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import { TOPPINGS, type Topping } from '../../content/big/bakery'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { clearDrag, drag } from '../drag'
import { E, RoundDots, type StepProps, mark, reward, shuffle, tag, useAlive, wait } from '../shared'
import { ms, said } from '../stock'

/* Decorate: the child is the cake maker. The voice names a cake ("Find the donut!"): the child puts the right one on the
   stand, squeezes cream on it by holding the piping bag, then hears two orders ("Put a cherry on top!") and drags the
   right topping onto it. The finished cake goes to a happy friend. Nothing shows the answer before a wrong try. */
const FRIENDS: AnimalId[] = ['rabbit', 'bear', 'cat', 'pig', 'monkey', 'dog', 'sheep', 'mouse']
/** where the top of each cake is, in % of its picture */
const TOP: Record<string, number> = { food_cake: 30, food_cupcake: 20, food_donut: 22, food_pie: 24 }
/** how far the picture has to sink to stand on the plate, in % of its height */
const SIT: Record<string, number> = { food_cake: 3, food_cupcake: 6, food_donut: 9, food_pie: 15 }
type Phase = 'pick' | 'cream' | 'top' | 'give'

export default function Decorate({ items, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items).slice(0, act.n ?? Math.min(4, items.length)), [items, act.n])
  const shelf = useMemo(() => shuffle(items).slice(0, 4), [items])
  const tops = useMemo(() => shuffle(TOPPINGS).slice(0, 6), [])
  const plan = useMemo(() => {
    const who = shuffle(FRIENDS)
    let bag: Topping[] = []
    return rounds.map((_, k) => {
      if (bag.length < 2) bag = [...bag, ...shuffle(tops).filter((t) => !bag.includes(t))]
      return { who: who[k % who.length], orders: bag.splice(0, 2) }
    })
  }, [rounds, tops])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<Phase>('pick')
  const [cream, setCream] = useState(0)
  const [on, setOn] = useState<Topping[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const [talk, setTalk] = useState(false)
  const st = useRef({ phase: 'pick' as Phase, on: [] as Topping[], cream: 0, hold: 0 })
  const turn = useRef(0)
  const alive = useAlive()
  const it = rounds[r]
  const { who, orders } = plan[r]
  const now: Topping | undefined = phase === 'top' ? orders[on.length] : undefined
  const go = (p: Phase) => { st.current.phase = p; setPhase(p) }

  const speak = async (...clips: Parameters<typeof play>) => {
    const t = ++turn.current
    setTalk(true)
    await said(play(...clips), 500, 6000)
    if (alive.current && turn.current === t) setTalk(false)
  }
  useEffect(() => {
    st.current = { phase: 'pick', on: [], cream: 0, hold: 0 }
    setPhase('pick'); setCream(0); setOn([]); setWrong([]); sfx.pop()
    speak(r === 0 && how('decorate'), it.clip.f)
    return () => cancelAnimationFrame(st.current.hold)
  }, [r]) // eslint-disable-line

  const pickBase = (o: Item) => {
    if (st.current.phase !== 'pick') return false
    if (o.id !== it.id) {
      if (wrong.includes(o.id)) return false
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      speak(o.clip.w, how('wrong'), it.clip.f)
      return false
    }
    reward(it, wrong.length === 0)
    setWrong([]); sfx.ok(); go('cream')
    speak(it.clip.w, 'bk_cream')
    return true
  }
  /* the piping bag: cream comes out for as long as it is held (a few short taps work too) */
  const more = (d: number) => {
    const s = st.current
    if (s.phase !== 'cream') return
    s.cream = Math.min(1, s.cream + d)
    setCream(s.cream)
    if (s.cream >= 1) {
      cancelAnimationFrame(s.hold)
      sfx.ok(); go('top')
      speak(orders[0].put)
    }
  }
  const squeeze = () => {
    if (st.current.phase !== 'cream') return
    sfx.pop(); more(0.25)
    let t0 = performance.now()
    const step = (t: number) => { more((t - t0) / 650); t0 = t; if (st.current.phase === 'cream') st.current.hold = requestAnimationFrame(step) }
    st.current.hold = requestAnimationFrame(step)
  }
  const letGo = () => cancelAnimationFrame(st.current.hold)

  const putOn = (t: Topping) => {
    const s = st.current
    const want = orders[s.on.length]
    if (s.phase !== 'top' || !want) return false
    if (t !== want) {
      if (wrong.includes(t.art)) return false
      setWrong((w) => [...w, t.art]); sfx.bad(); miss()
      speak(t.w, how('wrong'), want.put)
      return false
    }
    s.on = [...s.on, t]
    setOn(s.on); setWrong([]); sfx.ok()
    const next = orders[s.on.length]
    if (next) speak(next.put)
    else finish()
    return true
  }
  const finish = async () => {
    turn.current++
    await wait(ms(350)); if (!alive.current) return
    go('give'); setTalk(false); sfx.win()
    await said(play('bk_pretty', 'pal_yum'), 1300, 3000)
    if (!alive.current) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }
  const again = () => { if (phase === 'pick') speak(it.clip.f); else if (phase === 'cream') speak('bk_cream'); else if (now) speak(now.put) }
  const mood: Mood = phase === 'give' ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const lastBase = shelf.find((o) => o.id === wrong[wrong.length - 1])
  const lastTop = tops.find((o) => o.art === wrong[wrong.length - 1])

  return (
    <>
      <div className="move">
        <div className={`scene-card wide deco-card ph-${phase}`}>
          <div className="deco-stage">
            <span className="deco-bunting" aria-hidden>{Array.from({ length: 9 }, (_, k) => <i key={k} />)}</span>
            <button type="button" className="deco-friend" onClick={again} aria-label={`The ${who}`}>
              <Animal id={who} action={phase === 'give' ? 'cheer' : wrong.length && !talk ? 'oops' : talk ? 'talk' : 'idle'} actionKey={r} className="deco-animal" />
            </button>
            <div className="deco-stand" data-drop="cake">
              <span className="deco-cake" key={r} style={{ '--top': `${TOP[it.id] ?? 24}%`, '--sit': phase === 'pick' ? '0%' : `${SIT[it.id] ?? 6}%`, '--cream': cream } as React.CSSProperties}>
                {phase === 'pick' ? <b className="deco-q">?</b> : (
                  <>
                    <Art art={it.art} still className="deco-base-on" />
                    <svg className="deco-cream" viewBox="-50 -40 100 60" aria-hidden>
                      <path d="M-44 14 q-8 -16 12 -19 q-6 -14 12 -17 q2 -13 20 -14 q18 1 20 14 q18 3 12 17 q20 3 12 19 q-44 10 -88 0z" fill="#fff" stroke="#d9a9c4" strokeWidth={3.5} strokeLinejoin="round" />
                      <path d="M-28 -4 q28 9 56 0 M-16 -21 q16 6 32 0" fill="none" stroke="#f3d3e4" strokeWidth={3} strokeLinecap="round" />
                    </svg>
                    {on.map((t, k) => <ThingSvg key={t.art} id={t.art} className={`deco-on p${k}`} />)}
                  </>
                )}
              </span>
              <span className="deco-plate" aria-hidden />
            </div>
            <button type="button" className={`deco-bag ${phase === 'cream' ? 'live' : ''}`} {...mark(phase === 'cream')} disabled={phase !== 'cream'} aria-label="Cream"
              onPointerDown={squeeze} onPointerUp={letGo} onPointerLeave={letGo} onPointerCancel={letGo} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') more(0.25) }}>
              <ThingSvg id="bk_bag" />
              {phase === 'cream' && <span className="deco-meter" aria-hidden><i style={{ height: `${cream * 100}%` }} /></span>}
            </button>
            <span className="deco-counter" aria-hidden />
          </div>
          {phase === 'pick' ? (
            <div className="deco-table bases" key={`b${r}`}>
              {shelf.map((o, k) => (
                <button key={o.id} type="button" {...tag(o.id === it.id)} className={`deco-item deco-base ${wrong.includes(o.id) ? 'wrong' : ''}`} style={{ animationDelay: `${k * 0.05}s` }} aria-label={`Cake ${k + 1}`}
                  onClick={() => { pickBase(o) }}
                  {...drag({ part: '.deco-pic', off: wrong.includes(o.id), onStart: () => sfx.tap(), onDrop: ({ zone }) => (zone === 'cake' && pickBase(o) ? 'keep' : undefined) })}>
                  <span className="deco-dish" aria-hidden />
                  <Art art={o.art} still className="deco-pic" />
                  {wrong.includes(o.id) && <span className="tag">{o.en}</span>}
                </button>
              ))}
            </div>
          ) : (
            <div className={`deco-table tops ${phase === 'top' ? '' : 'rest'}`} key={`t${r}`}>
              {tops.map((t, k) => (
                <button key={t.art} type="button" {...(phase === 'top' ? tag(t === now) : {})} className={`deco-item deco-top ${wrong.includes(t.art) ? 'wrong' : ''}`} style={{ animationDelay: `${k * 0.04}s` }} aria-label={`Topping ${k + 1}`}
                  onClick={() => { putOn(t) }}
                  {...drag({ part: '.deco-pic', off: phase !== 'top' || wrong.includes(t.art), onStart: () => sfx.tap(), onDrop: ({ zone, el }) => {
                    if (zone !== 'cake' || !putOn(t)) return undefined
                    const pic = el.querySelector('.deco-pic')
                    requestAnimationFrame(() => clearDrag(pic))
                    return 'keep'
                  } })}>
                  <span className="deco-dish" aria-hidden />
                  <ThingSvg id={t.art} className="deco-pic" />
                  {wrong.includes(t.art) && <span className="tag">{t.en}</span>}
                </button>
              ))}
            </div>
          )}
          <button type="button" className="prompt on-stage feed-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>
              {phase === 'give' ? <b>Here you are!</b>
                : phase === 'cream' ? <b>Squeeze the cream!</b>
                  : phase === 'pick' ? (wrong.length ? <b>{it.prompt}</b> : <>Listen! <b>Which one?</b></>)
                    : wrong.length && now ? <>Put <b>{now.a}</b> on top!</> : <>Listen! <b>What goes on top?</b></>}
            </span>
          </button>
          <RoundDots n={rounds.length} at={r} won={phase === 'give'} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => { if (phase === 'pick') play(how('decorate'), it.clip.f); else again() }}>
        {phase === 'give' ? <><E>Wow!</E> The {who} loves the {it.en}.</>
          : phase === 'cream' ? <>Press and hold the <E>cream bag</E>!</>
            : phase === 'pick' ? (lastBase ? <>That is <E>{lastBase.en}</E>. Listen: <E>{it.prompt}</E></> : <><E>Listen!</E> Put the right one on the plate.</>)
              : lastTop && now ? <>That is <E>{lastTop.a}</E>. Put <E>{now.a}</E> on top!</>
                : <><E>Listen!</E> Drag the right thing onto the {it.en}.</>}
      </Coach>
    </>
  )
}
