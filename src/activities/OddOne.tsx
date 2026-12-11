import { useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item, TopicId } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { getState } from '../lib/store'
import { E, RoundDots, type StepProps, pick, reward, shuffle, tag, useAlive, wait } from './shared'

/* "Which one is different?" Four tiles: three words of one topic and one visitor from another topic.
   Only topics that look clearly different are paired (body parts, feelings and actions are all drawn as the kid, so they stay out). */
const GROUPS: TopicId[] = ['animals', 'food', 'toys', 'numbers', 'colors', 'clothes', 'shapes']
const START: TopicId[] = ['animals', 'numbers', 'food'] // for a child with few stickers
const clash = (a: TopicId, b: TopicId) => a === b || (a !== 'toys' && a !== 'shapes' ? false : b === 'toys' || b === 'shapes') // a ball and a circle look alike

type Round = { odd: Item; tiles: Item[] }
function build(pool: Item[], n: number): Round[] {
  const have = getState().stickers
  const of = (t: TopicId) => pool.filter((p) => p.topic === t)
  const known = (t: TopicId) => of(t).filter((p) => have.includes(p.id))
  const live = GROUPS.filter((t) => of(t).length >= 3)
  if (live.length < 2) return []
  let mains = live.filter((t) => known(t).length >= 3)
  if (!mains.length) mains = live.filter((t) => START.includes(t))
  if (!mains.length) mains = live
  const out: Round[] = []
  const used = new Set<string>()
  let before: TopicId | undefined
  for (let guard = 0; out.length < n && guard < n * 8; guard++) {
    const main = pick(mains.length > 1 ? mains.filter((t) => t !== before) : mains)
    let guests = live.filter((t) => !clash(t, main) && known(t).some((p) => !used.has(p.id)))
    if (!guests.length) guests = live.filter((t) => !clash(t, main) && START.includes(t))
    if (!guests.length) guests = live.filter((t) => !clash(t, main))
    if (!guests.length) continue
    const guest = pick(guests)
    const fresh = (l: Item[]) => l.filter((p) => !used.has(p.id))
    const odd = shuffle(fresh(known(guest)))[0] ?? shuffle(fresh(of(guest)))[0] ?? pick(of(guest))
    const three = [...shuffle(known(main)), ...shuffle(of(main).filter((p) => !have.includes(p.id)))].slice(0, 3)
    used.add(odd.id); before = main
    out.push({ odd, tiles: shuffle([odd, ...three]) })
  }
  return out
}

export function OddOne({ pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => build(pool, act.n ?? 5), [pool, act.n])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const alive = useAlive()
  const cur = rounds[r]

  useEffect(() => {
    if (!rounds.length) { onDone(); return }
    setWrong([]); setWon(false)
    play(r === 0 && vi('oddone'), 'q_odd')
  }, [r]) // eslint-disable-line

  if (!cur) return null
  const { odd, tiles } = cur
  const choose = async (o: Item) => {
    if (won || wrong.includes(o.id)) return
    if (o.id === odd.id) {
      setWon(true); sfx.pop(); setTimeout(sfx.ok, 120)
      reward(odd, wrong.length === 0)
      await play('e_yes', odd.clip.w)
      await wait(700)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      await play(o.clip.w, vi('wrong'), 'q_odd')
    }
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = tiles.find((o) => o.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="move">
        <div className="scene-card wide odd-card">
          <button type="button" className="prompt on-stage odd-prompt" onClick={() => play('q_odd')}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span><b>Which one is different?</b></span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div className="odd-grid" key={r}>
            {tiles.map((o, k) => {
              const hit = won && o.id === odd.id
              const bad = wrong.includes(o.id)
              return (
                <button key={o.id} type="button" {...tag(o.id === odd.id)} className={`odd-tile odd-t${k} ${hit ? 'right' : ''} ${bad ? 'wrong' : ''} ${won && !hit ? 'fade' : ''}`} onClick={() => choose(o)} aria-label={`Hình thứ ${k + 1}`}>
                  {hit && <span className="odd-pop" aria-hidden>{Array.from({ length: 8 }, (_, j) => <i key={j} style={{ rotate: `${j * 45}deg` }} />)}</span>}
                  <span className="odd-art"><Art art={o.art} action={hit && o.art.k === 'animal' ? 'cheer' : undefined} /></span>
                  {(hit || bad) && <span className="tag">{o.en}</span>}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play('q_odd')}>
        {won ? <><E>Yes!</E> Bạn <E>{odd.en}</E> khác với ba bạn kia.</>
          : last ? <>Đó là <E>{last.en}</E>, bạn ấy giống các bạn bên cạnh. Bé tìm tiếp nhé!</>
            : <>Có một bạn khác với ba bạn còn lại. Bé chạm vào bạn đó nhé!</>}
      </Coach>
    </>
  )
}
