import { useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { play, sfx, vi } from '../lib/audio'
import { E, PRAISE, RoundDots, type StepProps, mark, options, pick as any1, reward, shuffle, useAlive, wait } from './shared'

/* Listen and choose: one prompt, three living pictures. */
export function Find({ items, pool, act, level, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items).slice(0, act.n ?? items.length), [items, act.n])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const [mood, setMood] = useState<Mood>('idle')
  const it = rounds[r]
  const body = it.topic === 'actions'
  const opts = useMemo(() => options(it, pool), [it, pool])
  const alive = useAlive()
  const intro = level.id.startsWith('review') || act.from === 'mix' ? 'review' : body ? 'find_act' : 'find'

  useEffect(() => {
    setWrong([]); setWon(false); setMood('idle')
    play(r === 0 && vi(intro), it.clip.f)
  }, [r]) // eslint-disable-line

  const choose = async (o: typeof it) => {
    if (won || wrong.includes(o.id)) return
    if (o.id === it.id) {
      setWon(true); setMood('cheer'); sfx.pop(); setTimeout(sfx.ok, 120)
      reward(it, wrong.length === 0)
      await play(it.clip.y ?? any1(PRAISE), !it.clip.y && it.clip.w)
      await wait(500)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((x) => [...x, o.id]); setMood('oops'); sfx.bad(); miss()
      await play(o.clip.w, vi('wrong'), it.clip.f)
      if (alive.current) setMood('idle')
    }
  }
  const last = opts.find((o) => o.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="find">
        <button type="button" className="prompt" onClick={() => play(it.clip.f)}>
          <span className="say"><Icon name="speaker" size={30} /></span>
          {body ? <span><b>{it.en}</b></span> : <span>Find the <b>{it.en}</b>!</span>}
        </button>
        <div className="options">
          {opts.map((o, k) => (
            <button key={o.id} type="button" {...mark(o.id === it.id)} className={`opt tint${k} ${wrong.includes(o.id) ? 'wrong' : ''} ${won && o.id === it.id ? 'right' : ''} ${won && o.id !== it.id ? 'fade' : ''}`} onClick={() => choose(o)} aria-label={`Lựa chọn ${k + 1}`}>
              <Art art={o.art} action={!body && won && o.id === it.id ? 'cheer' : undefined} />
              {(wrong.includes(o.id) || (won && o.id === it.id)) && <span className="tag">{o.en}</span>}
            </button>
          ))}
        </div>
        <RoundDots n={rounds.length} at={r} won={won} />
      </div>
      <Coach mood={mood} onTap={() => play(it.clip.f)}>
        {won ? <><E>Great job!</E> Đúng rồi: <E>{it.en}</E></>
          : last ? <>Đó là <E>{last.en}</E>. Bé nghe lại và thử nữa nhé!</>
            : body ? <>Nghe kỹ nhé: <E>{it.en}</E> Chạm vào bạn đang làm đúng.</>
              : <>Nghe kỹ nhé: <E>Find the {it.en}!</E> Chạm vào bạn có tên đúng.</>}
      </Coach>
    </>
  )
}
