import { useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { play, sfx, how } from '../lib/audio'
import { E, RoundDots, type StepProps, options, reward, shuffle, tag, useAlive, wait } from './shared'

/* "What is it?" One big picture, three word cards. For a child who is starting to read: every card has its own
   little speaker that reads the word aloud without choosing it, so she can check before she decides. */
const size = (en: string) => (en.length > 9 ? 'xlong' : en.length > 6 ? 'long' : '')

export function ReadPick({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items).slice(0, act.n ?? 5), [items, act.n])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const [heard, setHeard] = useState<string | null>(null)
  const alive = useAlive()
  const it = rounds[r]
  const opts = useMemo(() => options(it, pool), [it, pool])

  useEffect(() => {
    setWrong([]); setWon(false); setHeard(null)
    play(r === 0 && how('readpick'), 'q_what')
  }, [r]) // eslint-disable-line

  const hear = (o: typeof it) => { if (won) return; sfx.tap(); setHeard(o.id); play(o.clip.w) }
  const choose = async (o: typeof it) => {
    if (won || wrong.includes(o.id)) return
    if (o.id === it.id) {
      setWon(true); sfx.pop(); setTimeout(sfx.ok, 120)
      reward(it, wrong.length === 0)
      await play('e_yes', it.clip.w)
      await wait(600)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((w) => [...w, o.id]); setHeard(null); sfx.bad(); miss()
      await play(o.clip.w, how('wrong'), 'q_what')
    }
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = opts.find((o) => o.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="rp">
        <div className={`scene-card rp-card ${won ? 'won' : ''}`}>
          <button type="button" className="prompt on-stage" onClick={() => play('q_what')}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span><b>What is it?</b></span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div className="rp-pic" key={r}>
            {won && <span className="rp-rays" aria-hidden>{Array.from({ length: 8 }, (_, k) => <i key={k} style={{ rotate: `${k * 45}deg` }} />)}</span>}
            <Art art={it.art} action={won && it.art.k === 'animal' ? 'cheer' : undefined} />
          </div>
        </div>
        <div className="rp-words" key={r}>
          {opts.map((o) => {
            const hit = won && o.id === it.id
            const bad = wrong.includes(o.id)
            return (
              <div key={o.id} className={`rp-word ${hit ? 'right' : ''} ${bad ? 'wrong' : ''} ${won && !hit ? 'fade' : ''} ${heard === o.id ? 'heard' : ''}`}>
                <button type="button" className="rp-say" onClick={() => hear(o)} aria-label={`Listen: ${o.en}`}>
                  <Icon name="speaker" size={26} />
                </button>
                <button type="button" className="rp-pick" {...tag(o.id === it.id)} onClick={() => choose(o)} aria-label={`Pick: ${o.en}`}>
                  <b className={size(o.en)}>{o.en}</b>
                  {hit && <span className="rp-ok"><Icon name="check" size={26} /></span>}
                </button>
              </div>
            )
          })}
        </div>
      </div>
      <Coach mood={mood} onTap={() => play('q_what')}>
        {won ? <><E>Yes!</E> This word is <E>{it.en}</E>.</>
          : last ? <>That word is <E>{last.en}</E>. Try a new word!</>
            : <>Look at the picture. Tap the right word. Tap the speaker to hear it.</>}
      </Coach>
    </>
  )
}
