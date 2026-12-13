import { useEffect, useMemo, useState } from 'react'
import { ItemStage } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { play, sfx, vi } from '../lib/audio'
import { useStore } from '../lib/store'
import { E, RoundDots, type StepProps, mark, options, reward, shuffle, useAlive, wait } from './shared'

/* "What is he doing?" — watch the action, choose the sentence. */
export function WhatDoing({ items, pool, act, onDone, miss }: StepProps) {
  const he = useStore().kid === 'boy' ? 'he' : 'she'
  const He = he === 'he' ? 'He' : 'She'
  const rounds = useMemo(() => shuffle(items.filter((i) => i.ing)).slice(0, act.n ?? 5), [items, act.n])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const alive = useAlive()
  const it = rounds[r]
  const opts = useMemo(() => options(it, pool, 2, (i) => !!i.ing), [it, pool])
  const ing = (o: typeof it) => o.more?.[he] ?? `ing_${o.id.slice(4)}_${he}`
  const phrase = (o: typeof it) => o.ing!.replace('{my}', he === 'he' ? 'his' : 'her')

  useEffect(() => {
    setWrong([]); setWon(false)
    play(r === 0 && vi('doing'), `q_doing_${he}`)
  }, [r]) // eslint-disable-line

  const choose = async (o: typeof it) => {
    if (won || wrong.includes(o.id)) return
    if (o.id === it.id) {
      setWon(true); sfx.ok()
      reward(it, wrong.length === 0)
      await play('e_yes', ing(it))
      await wait(600)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((x) => [...x, o.id]); sfx.bad(); miss()
      play(ing(o), vi('wrong'), `q_doing_${he}`)
    }
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'

  return (
    <>
      <div className="doing">
        <div className="scene-card">
          <ItemStage item={it} actionKey={r} k={1.3} />
          <button type="button" className="prompt on-stage" onClick={() => play(`q_doing_${he}`)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>What is {he} doing?</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
        </div>
        <div className="answers">
          {opts.map((o) => (
            <button key={o.id} type="button" {...mark(o.id === it.id)} className={`answer ${wrong.includes(o.id) ? 'wrong' : ''} ${won && o.id === it.id ? 'right' : ''} ${won && o.id !== it.id ? 'fade' : ''}`} onClick={() => choose(o)}>
              <span className="say sm"><Icon name="speaker" size={22} /></span>
              <span>{He} is <b>{phrase(o)}</b>.</span>
            </button>
          ))}
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(`q_doing_${he}`)}>
        {won ? <><E>Yes!</E> {He} is <E>{phrase(it)}</E>.</> : wrong.length ? <>Chưa đúng rồi. Bé nhìn bạn làm rồi chọn lại nhé!</> : <>Bạn nhỏ đang làm gì nhỉ? Chạm vào từng câu để nghe rồi <E>chọn câu đúng</E>.</>}
      </Coach>
    </>
  )
}
