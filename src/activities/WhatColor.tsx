import { useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { WHAT_COLOR } from '../content/topics/colors'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { E, RoundDots, type StepProps, options, reward, shuffle, tag, useAlive, wait } from './shared'

/* "What color is the frog?" A friend or a thing stands in the spotlight; the child taps the splat of its colour.
   Only colours the child has met are asked. */
export function WhatColor({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => {
    const known = new Map<string, Item>([...pool, ...items].filter((i) => i.topic === 'colors').map((i) => [i.id, i]))
    const fresh = new Set(items.map((i) => i.id))
    const all = shuffle(WHAT_COLOR.filter((w) => known.has(w.color)))
    // the colours of this level first, then the older ones
    const sorted = [...all.filter((w) => fresh.has(w.color)), ...all.filter((w) => !fresh.has(w.color))].slice(0, act.n ?? 5)
    return shuffle(sorted).map((w) => ({ ...w, item: known.get(w.color)! }))
  }, [items, pool, act.n])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const alive = useAlive()
  const q = rounds[r]
  const it = q?.item
  const opts = useMemo(() => (it ? options(it, pool, 2) : []), [r]) // eslint-disable-line
  const cue = q ? `wc_${q.what}` : ''

  useEffect(() => {
    if (!q) { onDone(); return }
    setWrong([]); setWon(false); sfx.pop()
    play(r === 0 && vi('whatcolor'), cue)
  }, [r]) // eslint-disable-line
  if (!q) return null

  const choose = async (o: Item) => {
    if (won || wrong.includes(o.id)) return
    if (o.id === it.id) {
      setWon(true); sfx.pop(); setTimeout(sfx.ok, 120)
      reward(it, wrong.length === 0)
      await play('e_yes', it.clip.s)
      await wait(550)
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
        <div className="scene-card wide wcl-card">
          <button type="button" className="prompt on-stage" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span className="wcl-q">What color is the <b>{q.en}</b>?</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div className="wcl-show" key={r}>
            <span className={`wcl-spot ${won ? 'done' : ''}`} style={won ? { background: it.color } : undefined} />
            <Art art={q.art} action={won && q.art.k === 'animal' ? 'cheer' : undefined} className={`wcl-who ${q.art.k}`} />
            {won && <span className="tag wcl-say">It's <b>{it.en}</b>.</span>}
          </div>
          <div className="wcl-opts" key={`o${r}`}>
            {opts.map((o) => (
              <button key={o.id} type="button" {...tag(o.id === it.id)} className={`wcl-opt ${won && o.id === it.id ? 'right' : ''} ${wrong.includes(o.id) ? 'wrong' : ''} ${won && o.id !== it.id ? 'fade' : ''}`} onClick={() => choose(o)} aria-label={`Màu thứ ${opts.indexOf(o) + 1}`}>
                <Art art={o.art} />
                {(wrong.includes(o.id) || (won && o.id === it.id)) && <span className="tag">{o.en}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(cue)}>
        {won ? <>Đúng rồi! <E>It's {it.en}.</E> ({it.vi})</>
          : last ? <>Đó là <E>{last.en}</E>. Bé nhìn kỹ rồi chọn lại nhé!</>
            : <>Foxy hỏi: <E>What color is the {q.en}?</E> Bé chạm vào đúng màu nhé.</>}
      </Coach>
    </>
  )
}
