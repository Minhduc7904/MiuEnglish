import { useEffect, useMemo, useRef, useState } from 'react'
import { ThingSvg } from '../../characters/things'
import { Art } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { E, RoundDots, type StepProps, mark, reward, shuffle, tag } from '../shared'
import { Ask, Good, PALS, Pal, useSpeak } from './marketKit'

/* Checkout: the child is the cashier. First every thing on the belt goes over the scanner: beep, and the till says
   its name (this is the teaching part). Then the customers come, one after the other; each asks for one thing and the
   child puts that one in the bag. What the customer wants is only heard. */
type Phase = 'scan' | 'ask' | 'bagged' | 'end'

export default function Checkout({ items, act, onDone, miss }: StepProps) {
  const goods = useMemo(() => shuffle(items).slice(0, 4), [items])
  const n = act.n ?? goods.length
  const plan = useMemo(() => {
    const who = shuffle(PALS), order = [...shuffle(goods), ...shuffle(goods), ...shuffle(goods)]
    return Array.from({ length: n }, (_, k) => ({ who: who[k % who.length], want: order[k % order.length] }))
  }, [goods, n])
  const [phase, setPhase] = useState<Phase>('scan')
  const [scanned, setScanned] = useState<string[]>([])
  const [show, setShow] = useState<{ o: Item; k: number } | null>(null)
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const seen = useRef<string[]>([])
  const ph = useRef<Phase>('scan')
  const beeps = useRef(0)
  const lastScan = useRef({ id: '', t: 0 })
  const { talk, speak, alive } = useSpeak()
  const { who, want } = plan[r]
  const cue = (o: Item) => o.more!.feed
  const go = (p: Phase) => { ph.current = p; setPhase(p) }

  useEffect(() => { speak(7000, how('checkout')) }, []) // eslint-disable-line
  useEffect(() => {
    if (phase !== 'ask') return
    setWrong([])
    speak(r === 0 ? 9000 : 4000, r === 0 && how('checkout_bag'), cue(plan[r].want))
  }, [phase, r]) // eslint-disable-line

  const scan = (o: Item) => {
    if (ph.current !== 'scan') return
    const t = performance.now()
    if (lastScan.current.id === o.id && t - lastScan.current.t < 700) return // carried over the glass and let go on it: one beep
    lastScan.current = { id: o.id, t }
    sfx.flip(); setTimeout(() => sfx.tick(9), 70)
    setShow({ o, k: ++beeps.current })
    if (!seen.current.includes(o.id)) { seen.current = [...seen.current, o.id]; setScanned(seen.current) }
    const all = seen.current.length === goods.length
    speak(all ? 1500 : 2600, o.clip.w).then((mine) => { if (mine && all && ph.current === 'scan') { setShow(null); go('ask') } })
  }
  const bag = async (o: Item) => {
    reward(o, wrong.length === 0)
    go('bagged'); sfx.ok()
    await speak(1500, 'pal_yum')
    if (!alive.current) return
    if (r + 1 < n) { setR(r + 1); go('ask'); return }
    go('end'); sfx.win()
    onDone()
  }
  const pick = (o: Item) => {
    if (ph.current === 'scan') { scan(o); return false }
    if (ph.current !== 'ask') return false
    if (o !== want) {
      if (wrong.includes(o.id)) return false
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      speak(5000, o.clip.w, 'pal_no', cue(want))
      return false
    }
    bag(o)
    return true
  }
  const again = () => { if (ph.current === 'ask') speak(4000, cue(want)); else if (ph.current === 'scan') play(how('checkout')) }
  const asking = phase === 'ask' || phase === 'bagged' || phase === 'end'
  const won = phase === 'bagged' || phase === 'end'
  const mood: Mood = won ? 'cheer' : wrong.length && phase === 'ask' ? 'oops' : 'idle'
  const last = goods.find((o) => o.id === wrong[wrong.length - 1])
  const food = want.more?.want ?? want.en

  return (
    <>
      <div className="move">
        <div className={`scene-card wide mk-card mk-till-card ph-${phase}`}>
          <div className="mk-till-stage">
            <span className="mk-lamps" aria-hidden><i /><i /><i /></span>
            <Pal who={who} k={r} action={won ? 'cheer' : phase === 'scan' ? 'idle' : wrong.length && !talk ? 'oops' : talk ? 'talk' : 'idle'} onTap={again}
              bubble={asking ? <Ask o={want} show={wrong.length > 0 || won} /> : undefined} />
            {!asking ? (
              <div className="mk-scanner" data-drop="scan" data-scan="">
                <span className={`mk-screen ${show ? 'on' : ''}`} key={show?.k ?? 0}>
                  {show ? <><Art art={show.o.art} still /><b>{show.o.en}</b></> : <em>Beep!</em>}
                </span>
                <span className="mk-glass" aria-hidden><i key={show?.k ?? 0} className={show ? 'zap' : ''} /></span>
                <span className="mk-lights" aria-hidden>{goods.map((g) => <i key={g.id} className={scanned.includes(g.id) ? 'on' : ''} />)}</span>
              </div>
            ) : (
              <div className={`mk-bag ${won ? 'full' : ''}`} data-drop="bag" key={r}>
                {won && <Art art={want.art} still className="mk-bag-in" />}
                <ThingSvg id="mk_bag" />
              </div>
            )}
            <span className="mk-counter" aria-hidden />
          </div>
          <div className="mk-belt">
            <span className="mk-belt-run" aria-hidden />
            {goods.map((o, k) => (
              <Good key={o.id} o={o} live={phase === 'scan' || phase === 'ask'} zones={[phase === 'scan' ? 'scan' : 'bag']} cls="onbelt" label={`Thing ${k + 1}`}
                dev={phase === 'scan' ? mark(!scanned.includes(o.id)) : tag(o === want)} state={phase === 'ask' && wrong.includes(o.id) ? 'wrong' : phase === 'scan' && scanned.includes(o.id) ? 'scanned' : ''}
                onPick={pick} onScan={scan} style={{ animationDelay: `${k * 0.06}s` }}>
                {phase === 'scan' && scanned.includes(o.id) && <span className="tag mk-name">{o.en}</span>}
              </Good>
            ))}
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'scan' ? (show ? <b>{show.o.en}</b> : <>Scan it! <b>Beep!</b></>) : won ? <b>Here you are!</b> : wrong.length ? <>I want <b>{food}</b>, please!</> : <>Listen! <b>What do I want?</b></>}</span>
          </button>
          {asking && <RoundDots n={n} at={r} won={won} onStage />}
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how(asking ? 'checkout_bag' : 'checkout'), phase === 'ask' && cue(want))}>
        {phase === 'scan' ? <>Drag each thing <E>over the scanner</E>. Beep! ({scanned.length} of {goods.length})</>
          : won ? <><E>Here you are!</E> The {who} is happy.</>
            : last ? <>That is <E>{last.en}</E>. The {who} wants <E>{food}</E>.</>
              : <><E>Listen</E> to the {who}. Put the right thing in the bag.</>}
      </Coach>
    </>
  )
}
