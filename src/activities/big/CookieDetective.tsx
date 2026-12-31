import { useEffect, useMemo, useRef, useState } from 'react'
import { Person } from '../../characters/people'
import { ThingSvg } from '../../characters/things'
import { Coach, Icon, type Mood } from '../../components/ui'
import { JOB_IDS, JOB_KIT } from '../../content/big/jobs'
import { item } from '../../content/islands'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive } from '../shared'
import { said } from '../stock'

/* Cookie detective, after the chant "Who took the cookie from the cookie jar?". The jar is empty and the people stand
   in a row. The voice asks "Is it the doctor?": the child taps the doctor, who shakes the head: "Who, me? Not me!".
   A crumb lights up on the trail and the next person is asked. The last one named is the one: "Yes! It was me!" and
   everybody gets a cookie. Each round another person took it. The names are only heard; a wrong tap shows them. */
type Phase = 'ask' | 'no' | 'yes' | 'share'

export default function CookieDetective({ items, act, onDone, miss }: StepProps) {
  const people = useMemo(() => {
    const mine = items.filter((i) => JOB_KIT[i.id])
    return shuffle(mine.length >= 4 ? mine : JOB_IDS.map(item)).slice(0, 8)
  }, [items])
  /* every person is asked about before anybody is asked twice; three names a round, the third took the cookie */
  const rounds = useMemo(() => {
    const n = act.n ?? 3, line = [...shuffle(people), ...shuffle(people), ...shuffle(people)]
    const out: Item[][] = []
    for (let k = 0; k < n; k++) {
      const three: Item[] = []
      while (three.length < 3) { const o = line.shift()!; if (!three.includes(o) && !(three.length === 2 && out.some((x) => x[2] === o))) three.push(o); else line.push(o) }
      out.push(three)
    }
    return out
  }, [people, act.n])
  const [r, setR] = useState(0)
  const [step, setStep] = useState(0)
  const [phase, setPhase] = useState<Phase>('ask')
  const [clear, setClear] = useState<string[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const [moves, setMoves] = useState<Record<string, { a: string; k: number }>>({})
  const ph = useRef<Phase>('ask')
  const turn = useRef(0)
  const alive = useAlive()
  const order = rounds[r]
  const now = order[step]
  const thief = order[order.length - 1]
  const go = (p: Phase) => { ph.current = p; setPhase(p) }
  const cue = (o: Item) => `jb_isit_${o.id.slice(4)}`
  const move = (id: string, a: string) => setMoves((m) => ({ ...m, [id]: { a, k: (m[id]?.k ?? 0) + 1 } }))

  useEffect(() => {
    turn.current++
    setStep(0); setClear([]); setWrong([]); setMoves({}); go('ask'); sfx.pop()
    play(r === 0 && how('cookieDetective'), 'jb_whotook', cue(order[0]))
  }, [r]) // eslint-disable-line

  const tap = async (o: Item) => {
    if (ph.current !== 'ask' || clear.includes(o.id) || wrong.includes(o.id)) return
    if (o.id !== now.id) {
      setWrong((w) => [...w, o.id]); move(o.id, 'oops'); sfx.bad(); miss()
      play(o.clip.w, how('wrong'), cue(now))
      return
    }
    const t = ++turn.current
    reward(o, wrong.length === 0)
    if (o.id !== thief.id) {
      go('no'); move(o.id, 'shake'); sfx.ok()
      await said(play('jb_notme'), 1000, 2300)
      if (!alive.current || turn.current !== t) return
      move(o.id, 'idle')
      setClear((c) => [...c, o.id]); setWrong([]); setStep(step + 1); go('ask')
      play(cue(order[step + 1]))
      return
    }
    go('yes'); move(o.id, 'cheer'); sfx.win()
    await said(play('jb_itwasme'), 1100, 2300)
    if (!alive.current || turn.current !== t) return
    go('share'); sfx.star()
    setMoves((m) => Object.fromEntries(people.map((p) => [p.id, { a: p.id === o.id ? 'wave' : 'cheer', k: (m[p.id]?.k ?? 0) + 1 }])))
    await said(play('jb_share'), 1400, 2300)
    if (!alive.current || turn.current !== t) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }

  const peek = wrong.length > 0
  const found = phase === 'yes' || phase === 'share'
  const mood: Mood = found ? 'cheer' : peek ? 'oops' : 'idle'
  const last = people.find((o) => o.id === wrong[wrong.length - 1])
  const again = () => { if (ph.current === 'ask') play(cue(now)) }

  return (
    <>
      <div className="move">
        <div className={`scene-card wide cd-card ph-${phase} n${people.length}`}>
          <button type="button" className="prompt on-stage cd-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'share' ? <b>Cookies for everybody!</b> : phase === 'yes' ? <>Yes! It was the <b>{thief.en}</b>!</> : phase === 'no' ? <b>Who, me? Not me!</b> : peek ? <>Is it the <b>{now.en}</b>?</> : <>Listen! <b>Who is it?</b></>}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={found} onStage />
          <div className="cd-top">
            <span className={`cd-jar ${phase === 'share' ? 'full' : ''}`} key={phase === 'share' ? 'f' : 'e'}><ThingSvg id={phase === 'share' ? 'jb_jar' : 'jb_jar_empty'} /></span>
            <span className="cd-trail" aria-hidden>
              {order.map((o, k) => <i key={o.id} className={k < step || found ? 'on' : k === step ? 'now' : ''}><ThingSvg id="jb_crumbs" /></i>)}
              <b className={found ? 'on' : ''}>{found ? <ThingSvg id="jb_cookie" /> : '?'}</b>
            </span>
          </div>
          <div className="cd-row">
            {people.map((o, k) => {
              const m = moves[o.id], out = clear.includes(o.id), bad = wrong.includes(o.id), it = found && o.id === thief.id
              return (
                <button key={o.id} type="button" {...(phase === 'ask' && !out ? tag(o.id === now.id) : {})} className={`cd-who ${out ? 'out' : ''} ${bad ? 'wrong' : ''} ${it ? 'it' : ''}`} style={{ animationDelay: `${k * 0.04}s` }} aria-label={`Person ${k + 1}`} onClick={() => tap(o)}>
                  <Person id={JOB_KIT[o.id].who} action={m?.a ?? 'idle'} actionKey={m?.k} className="cd-fig" />
                  {phase === 'share' && <span className="cd-cookie" style={{ animationDelay: `${k * 0.05}s` }} aria-hidden><ThingSvg id="jb_cookie" /></span>}
                  {out && <svg className="cd-no" viewBox="0 0 40 40" aria-hidden><path d="M7 21 l9 9 l17 -20" fill="none" stroke="#1fae5c" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg>}
                  {(bad || out || it) && <span className="tag">{o.en}</span>}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => { if (ph.current === 'ask') play(how('cookieDetective'), cue(now)) }}>
        {phase === 'share' ? <><E>Cookies for everybody!</E> Yum!</>
          : phase === 'yes' ? <>The <E>{thief.en}</E> took the cookie!</>
            : phase === 'no' ? <>Not the {now.en}. Who is next?</>
              : last ? <>That is the <E>{last.en}</E>. Find the <E>{now.en}</E>!</>
                : <>Who took the cookie? <E>Listen</E> and tap the person I say.</>}
      </Coach>
    </>
  )
}
