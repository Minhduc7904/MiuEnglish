import { useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { Thing } from '../characters/props'
import { NUM_EN } from '../content/topics/numbers'
import { play, sfx, vi } from '../lib/audio'
import { actions } from '../lib/store'
import { E, RoundDots, type StepProps, mark, pick, shuffle, useAlive, wait } from './shared'

/* Two groups: which has more? which has fewer? */
const KINDS = ['apples', 'stars', 'balls', 'balloons']
export function WhichMore({ onDone, miss }: StepProps) {
  const rounds = useMemo(() => [5, 4, 3, 2, 1].map((gap, i) => {
    const a = 1 + Math.floor(Math.random() * (11 - gap)), pair = shuffle([a, a + gap])
    return { n: pair, more: i % 2 === 0 || i === 4, kind: pick(KINDS) }
  }), [])
  const [r, setR] = useState(0)
  const [won, setWon] = useState(false)
  const [bad, setBad] = useState(false)
  const alive = useAlive()
  const q = rounds[r]
  const right = q.more ? (q.n[0] > q.n[1] ? 0 : 1) : q.n[0] < q.n[1] ? 0 : 1
  const clip = q.more ? 'q_more' : 'q_fewer'
  useEffect(() => { setWon(false); setBad(false); play(r === 0 && vi('more'), clip) }, [r]) // eslint-disable-line

  const choose = async (side: number) => {
    if (won) return
    if (side !== right) { setBad(true); sfx.bad(); miss(); play(vi(q.more ? 'more_no' : 'fewer_no'), clip); return }
    setWon(true); sfx.ok(); actions.addStars(bad ? 1 : 2)
    await play('e_yes', `num_${q.n[0]}`, `num_${q.n[1]}`)
    await wait(600)
    if (!alive.current) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }
  const mood: Mood = won ? 'cheer' : bad ? 'oops' : 'idle'

  return (
    <>
      <div className="find">
        <button type="button" className="prompt" onClick={() => play(clip)}>
          <span className="say"><Icon name="speaker" size={30} /></span>
          <span>Which has <b>{q.more ? 'more' : 'fewer'}</b>?</span>
        </button>
        <div className="groups" key={r}>
          {q.n.map((n, side) => (
            <button key={side} type="button" {...mark(side === right)} className={`group tint${side} ${won && side === right ? 'right' : ''} ${won && side !== right ? 'fade' : ''} ${bad && !won && side !== right ? 'wrong' : ''}`} onClick={() => choose(side)} aria-label={`Nhóm ${side + 1}`}>
              <span className={`group-things ${n > 6 ? 'many' : ''}`}>
                {Array.from({ length: n }, (_, i) => <svg key={i} viewBox="-32 -34 64 78" aria-hidden><Thing kind={q.kind} tone={side * 2} /></svg>)}
              </span>
              {won && <span className="group-n"><Art art={{ k: 'number', n }} /><b>{NUM_EN[n]}</b></span>}
            </button>
          ))}
        </div>
        <RoundDots n={rounds.length} at={r} won={won} />
      </div>
      <Coach mood={mood} onTap={() => play(clip)}>
        {won ? <><E>Yes!</E> {NUM_EN[q.n[right]]} {q.more ? 'nhiều hơn' : 'ít hơn'} {NUM_EN[q.n[1 - right]]}.</>
          : bad ? <>Bé đếm lại hai nhóm xem. Nhóm nào <E>{q.more ? 'nhiều hơn' : 'ít hơn'}</E>?</>
            : <><E>Which has {q.more ? 'more' : 'fewer'}?</E> Chạm vào nhóm <E>{q.more ? 'nhiều hơn' : 'ít hơn'}</E> nhé!</>}
      </Coach>
    </>
  )
}
