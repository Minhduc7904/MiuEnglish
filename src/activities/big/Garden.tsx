import { useEffect, useMemo, useRef, useState } from 'react'
import { ThingSvg } from '../../characters/things'
import { Art } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { clearDrag, drag } from '../drag'
import { E, RoundDots, type StepProps, mark, reward, shuffle, tag } from '../shared'
import { fast } from '../stock'
import { Ask, PALS, Pal, useSpeak } from './marketKit'

/* My garden: the child puts a seed in each hole (drag or tap), holds the watering can until the ring is full while the
   plants grow, and then friends come to the fence and ask for a vegetable ("I want a carrot, please!"): the child
   pulls the right one out of the ground with an upward drag. A new one grows in its place, so there are always four. */
type Phase = 'seed' | 'water' | 'pull' | 'got' | 'end'
const HOLD = 1500 // ms of watering

export default function Garden({ items, act, onDone, miss }: StepProps) {
  const beds = useMemo(() => shuffle(items).slice(0, 4), [items])
  const n = act.n ?? beds.length
  const plan = useMemo(() => {
    const who = shuffle(PALS), order = [...shuffle(beds), ...shuffle(beds)]
    return Array.from({ length: n }, (_, k) => ({ who: who[k % who.length], want: order[k % order.length] }))
  }, [beds, n])
  const [phase, setPhase] = useState<Phase>('seed')
  const [sown, setSown] = useState<number[]>([])
  const [water, setWater] = useState(0)
  const [pour, setPour] = useState(false)
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [crop, setCrop] = useState<string[]>([])
  const [grown, setGrown] = useState<number[]>([0, 0, 0, 0]) // bumps when a bed grows again
  const [nudge, setNudge] = useState(-1)
  const ph = useRef<Phase>('seed')
  const sow = useRef<number[]>([])
  const w = useRef(0)
  const raf = useRef(0)
  const seed = useRef<HTMLButtonElement>(null)
  const { talk, speak, alive } = useSpeak()
  const { who, want } = plan[r]
  const cue = (o: Item) => o.more!.feed
  const go = (p: Phase) => { ph.current = p; setPhase(p) }

  useEffect(() => { speak(6000, how('garden')); return () => cancelAnimationFrame(raf.current) }, []) // eslint-disable-line
  useEffect(() => {
    if (phase !== 'pull') return
    setWrong([])
    speak(r === 0 ? 9000 : 4000, r === 0 && how('garden_pull'), cue(plan[r].want))
  }, [phase, r]) // eslint-disable-line

  const plant = (k: number) => {
    if (ph.current !== 'seed' || sow.current.includes(k)) return false
    sow.current = [...sow.current, k]; setSown(sow.current); sfx.pop(); sfx.tick(sow.current.length)
    clearDrag(seed.current)
    if (sow.current.length === beds.length) { go('water'); speak(5000, how('garden_water')) }
    return true
  }
  /* hold to water: the ring fills only while the finger is down */
  const hold = (e: React.PointerEvent) => {
    if (ph.current !== 'water') return
    const id = e.pointerId
    let last = performance.now(), drops = 0
    setPour(true); sfx.tap()
    const step = (t: number) => {
      w.current = Math.min(1, w.current + ((t - last) / HOLD) * (fast() ? 4 : 1)); last = t
      setWater(w.current)
      if (Math.floor(w.current * 9) > drops) { drops = Math.floor(w.current * 9); sfx.tick(drops) }
      if (w.current >= 1) { stop(); sfx.ok(); go('pull'); return }
      raf.current = requestAnimationFrame(step)
    }
    const stop = () => {
      cancelAnimationFrame(raf.current); setPour(false)
      window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
    }
    const up = (ev: PointerEvent) => { if (ev.pointerId === id) stop() }
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
    raf.current = requestAnimationFrame(step)
  }
  const got = async (o: Item, k: number) => {
    reward(o, wrong.length === 0)
    go('got'); sfx.pop(); setTimeout(sfx.ok, 120)
    setCrop((c) => [...c, o.id])
    setTimeout(() => { if (alive.current) setGrown((g) => g.map((v, i) => (i === k ? v + 1 : v))) }, 450)
    await speak(1500, 'pal_yum')
    if (!alive.current) return
    if (r + 1 < n) { setR(r + 1); go('pull'); return }
    go('end'); sfx.win()
    onDone()
  }
  const pull = (o: Item, k: number) => {
    if (ph.current !== 'pull') return false
    if (o !== want) {
      if (wrong.includes(o.id)) return false
      setWrong((x) => [...x, o.id]); sfx.bad(); miss()
      speak(5000, o.clip.w, 'pal_no', cue(want))
      return false
    }
    got(o, k)
    return true
  }
  const again = () => {
    if (ph.current === 'pull') speak(4000, cue(want))
    else play(how(ph.current === 'seed' ? 'garden' : ph.current === 'water' ? 'garden_water' : 'garden_pull'))
  }
  const ripe = phase === 'pull' || phase === 'got' || phase === 'end'
  const won = phase === 'got' || phase === 'end'
  const mood: Mood = won ? 'cheer' : wrong.length && phase === 'pull' ? 'oops' : 'idle'
  const last = beds.find((o) => o.id === wrong[wrong.length - 1])
  const food = want.more?.want ?? want.en
  const R = 46, C = 2 * Math.PI * R

  return (
    <>
      <div className="move">
        <div className={`scene-card wide mk-card mk-garden-card ph-${phase} ${pour ? 'pouring' : ''}`} style={{ '--grow': water } as React.CSSProperties}>
          <div className="mk-sky">
            <span className="mk-sun" aria-hidden />
            <span className="mk-hills" aria-hidden />
            {ripe && <Pal who={who} k={r} cls="small" action={won ? 'cheer' : wrong.length && !talk ? 'oops' : talk ? 'talk' : 'idle'} onTap={again} bubble={<Ask o={want} show={wrong.length > 0 || won} />} />}
            <span className="mk-fence" aria-hidden />
            <div className="mk-tool">
              {phase === 'seed' && (
                <>
                  <ThingSvg id="mk_seedbag" className="mk-seedbag" />
                  <button type="button" ref={seed} className="mk-seed" {...mark(true)} aria-label="A seed" onClick={() => { const k = beds.findIndex((_, i) => !sow.current.includes(i)); if (k >= 0) plant(k) }}
                    {...drag({ onStart: () => sfx.tap(), onDrop: ({ zone }) => (zone?.startsWith('bed') && plant(Number(zone.slice(3))) ? 'keep' : undefined) })}>
                    <ThingSvg id="mk_seed" />
                  </button>
                </>
              )}
              {phase === 'water' && (
                <button type="button" className="mk-can" {...mark(true)} onPointerDown={hold} onContextMenu={(e) => e.preventDefault()} aria-label="Hold to water">
                  <svg className="mk-ring" viewBox="-54 -54 108 108" aria-hidden>
                    <circle r={R} fill="rgba(255,255,255,0.75)" stroke="#fff" strokeWidth={10} />
                    <circle r={R} fill="none" stroke="#2f9bff" strokeWidth={10} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - water)} transform="rotate(-90)" />
                  </svg>
                  <ThingSvg id="mk_can" className="mk-can-pic" />
                </button>
              )}
              {ripe && (
                <span className="mk-basket" key={crop.length}>
                  <span className="mk-basket-in" aria-hidden>{crop.slice(-3).map((id, k) => <Art key={k} art={beds.find((b) => b.id === id)!.art} still className={`p${k}`} />)}</span>
                  <ThingSvg id="mk_basket" />
                </span>
              )}
            </div>
          </div>
          <div className="mk-soil">
            <span className="mk-rain" aria-hidden>{Array.from({ length: 10 }, (_, k) => <i key={k} style={{ left: `${4 + k * 10}%`, animationDelay: `${(k * 0.37) % 0.6}s` }} />)}</span>
            {beds.map((o, k) => {
              const s = sown.includes(k)
              return (
                <button key={o.id} type="button" data-drop={`bed${k}`} className={`mk-bed ${s ? 'sown' : ''} ${ripe ? 'ripe' : ''} ${wrong.includes(o.id) && phase === 'pull' ? 'wrong' : ''} ${nudge === k ? 'nudge' : ''}`}
                  {...(phase === 'pull' ? tag(o === want) : phase === 'seed' ? mark(!s) : {})} aria-label={`Garden bed ${k + 1}`}
                  onClick={() => { if (ph.current === 'seed') plant(k); else if (ph.current === 'pull') { setNudge(k); sfx.tap(); setTimeout(() => alive.current && setNudge(-1), 500) } }}
                  {...drag({
                    part: '.mk-veg', off: phase !== 'pull' || wrong.includes(o.id), onStart: () => sfx.tap(),
                    onDrop: ({ dy, el }) => {
                      if (dy > -28 || !pull(o, k)) return
                      const v = el.querySelector<HTMLElement>('.mk-veg')
                      if (v) { v.style.transition = 'translate 0.4s ease-in, opacity 0.3s 0.1s'; v.style.translate = `0 -${el.getBoundingClientRect().height * 1.4}px`; v.style.opacity = '0'; setTimeout(() => { clearDrag(v); v.style.opacity = '' }, 460) }
                      return 'keep'
                    },
                  })}>
                  <span className="mk-hole" aria-hidden />
                  {s && !ripe && <span className="mk-sprout" aria-hidden><i /><i /></span>}
                  {s && phase === 'seed' && <ThingSvg id="mk_seed" className="mk-sown" />}
                  {ripe && <span className="mk-veg" key={grown[k]}><Art art={o.art} still /></span>}
                  <span className="mk-mound" aria-hidden />
                  {ripe && phase === 'pull' && <span className="mk-up" aria-hidden><Icon name="left" size={22} /></span>}
                  {wrong.includes(o.id) && phase === 'pull' && <span className="tag">{o.en}</span>}
                </button>
              )
            })}
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'seed' ? <>Plant the <b>seeds</b>!</> : phase === 'water' ? <><b>Hold</b> to water!</> : won ? <b>Here you are!</b> : wrong.length ? <>I want <b>{food}</b>, please!</> : <>Listen! <b>What do I want?</b></>}</span>
          </button>
          {ripe && <RoundDots n={n} at={r} won={won} onStage />}
        </div>
      </div>
      <Coach mood={mood} onTap={again}>
        {phase === 'seed' ? <>Put a <E>seed</E> in each hole. ({sown.length} of {beds.length})</>
          : phase === 'water' ? <><E>Hold</E> the watering can. Water, water, water!</>
            : won ? <><E>Here you are!</E> The {who} is happy.</>
              : last ? <>That is <E>{last.en}</E>. The {who} wants <E>{food}</E>.</>
                : <><E>Listen</E> to the {who}. Then pull the right one up!</>}
      </Coach>
    </>
  )
}
