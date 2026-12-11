import { useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { play, sfx, vi } from '../lib/audio'
import { E, RoundDots, type StepProps, options, reward, shuffle, tag, useAlive, wait } from './shared'

/* "Peekaboo!" Three friends pop up from behind the bushes; the child taps the one Foxy names.
   Works for any topic: animals are alive (they cheer when found), things are shown as their clay picture. */
const Bush = () => (
  <svg className="bush" viewBox="0 0 200 90" preserveAspectRatio="none" aria-hidden>
    <path d="M0 90 V52 q10 -30 40 -22 q8 -30 44 -24 q22 -16 44 2 q34 -10 42 22 q26 -2 30 24 V90z" fill="#3fae4f" />
    <path d="M0 90 V62 q14 -22 40 -14 q14 -22 44 -14 q24 -12 44 4 q30 -6 40 18 q20 0 32 14 V90z" fill="#58c65e" />
    <path d="M30 60 q8 -8 18 -4 M96 50 q10 -8 22 -2 M150 62 q8 -6 16 -2" fill="none" stroke="#8fe08a" strokeWidth={5} strokeLinecap="round" />
  </svg>
)
export function Peekaboo({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items).slice(0, act.n ?? 5), [items, act.n])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const alive = useAlive()
  const it = rounds[r]
  const opts = useMemo(() => options(it, pool), [it, pool])
  const cue = it.clip.f

  useEffect(() => {
    setWrong([]); setWon(false); sfx.pop()
    play(r === 0 && vi('peekaboo'), r === 0 && 'e_peekaboo', cue)
  }, [r]) // eslint-disable-line

  const choose = async (o: typeof it) => {
    if (won || wrong.includes(o.id)) return
    if (o.id === it.id) {
      setWon(true); sfx.pop(); setTimeout(sfx.ok, 120)
      reward(it, wrong.length === 0)
      await play('e_yes', it.clip.w)
      await wait(500)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      await play(o.clip.w, vi('wrong'), cue)
    }
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = opts.find((o) => o.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="move">
        <div className="scene-card wide peek-card">
          <button type="button" className="prompt on-stage" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span><b>{it.prompt}</b></span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div className="peek-row" key={r}>
            {opts.map((o, k) => {
              const hit = won && o.id === it.id
              const out = wrong.includes(o.id) || (won && !hit)
              return (
                <button key={o.id} type="button" {...tag(o.id === it.id)} className={`peek ${hit ? 'right' : ''} ${out ? 'down' : ''}`} style={{ animationDelay: `${k * 0.12}s` }} onClick={() => choose(o)} aria-label={`Bạn thứ ${k + 1}`}>
                  <span className="peek-who" style={{ animationDelay: `${k * 0.12}s` }}>
                    <Art art={o.art} action={hit && o.art.k === 'animal' ? 'cheer' : undefined} />
                  </span>
                  <Bush />
                  {(hit || wrong.includes(o.id)) && <span className="tag">{o.en}</span>}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(cue)}>
        {won ? <><E>Peekaboo!</E> Đúng rồi: <E>{it.en}</E>!</>
          : last ? <>Đó là <E>{last.en}</E>. Bé nghe lại rồi tìm tiếp nhé!</>
            : <>Ú òa! Nghe kỹ nhé: <E>{it.prompt}</E> Chạm vào đúng bạn sau bụi cây.</>}
      </Coach>
    </>
  )
}
