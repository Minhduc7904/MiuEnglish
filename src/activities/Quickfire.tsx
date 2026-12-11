import { useEffect, useMemo, useRef, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { getState } from '../lib/store'
import { E, RoundDots, type StepProps, options, reward, shuffle, tag, useAlive, wait } from './shared'

/* "Thật nhanh": a happy listen-and-tap streak. Two big pictures per question, the next one comes at once.
   The sand bar runs for about a minute, but when it empties the game simply ends with praise. */
const SECONDS = 60
const QUESTIONS = 12
const fast = () => import.meta.env.DEV && location.hash.includes('fast')

export function Quickfire({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => {
    const n = act.n ?? QUESTIONS
    const have = getState().stickers
    const topics = new Set(items.map((i) => i.topic))
    const seen = new Set<string>()
    const list: Item[] = []
    // this step's words, then collected words, then more words of the same topics
    for (const i of [...shuffle(items), ...shuffle(pool.filter((p) => have.includes(p.id))), ...shuffle(pool.filter((p) => topics.has(p.topic)))]) {
      if (list.length === n) break
      if (seen.has(i.id) || i.topic === 'places') continue
      const opts = options(i, pool, 1)
      if (opts.length < 2) continue
      seen.add(i.id); list.push(i)
    }
    return list
  }, [items, pool, act.n])
  const [r, setR] = useState(0)
  const [won, setWon] = useState(false)
  const [bad, setBad] = useState<string | null>(null)
  const [streak, setStreak] = useState(0)
  const [running, setRunning] = useState(false)
  const [end, setEnd] = useState(false)
  const alive = useAlive()
  const over = useRef(false) // the sand has run out
  const busy = useRef(false) // an answer is being celebrated
  const closed = useRef(false)
  const it = rounds[r]
  const opts = useMemo(() => (it ? options(it, pool, 1) : []), [it, pool])

  const finish = async () => {
    if (closed.current) return
    closed.current = true
    setEnd(true); sfx.win()
    await play('e_fast')
    await wait(fast() ? 300 : 1100)
    if (alive.current) onDone()
  }
  useEffect(() => {
    if (!rounds.length) { onDone(); return }
    let on = true
    // the sand starts to run when Foxy has finished explaining (or the child has already started tapping)
    play(vi('quickfire'), 'e_ready', 'e_go', it.clip.f).then(() => { if (on) setRunning(true) })
    return () => { on = false }
  }, []) // eslint-disable-line
  useEffect(() => {
    if (!running || fast()) return
    const t = setTimeout(() => { over.current = true; if (!busy.current) finish() }, SECONDS * 1000)
    return () => clearTimeout(t)
  }, [running]) // eslint-disable-line
  useEffect(() => {
    if (r === 0 || !it) return
    setWon(false); setBad(null)
    play(it.clip.f)
  }, [r]) // eslint-disable-line

  if (!it) return null
  const choose = async (o: Item) => {
    if (won || end || bad === o.id) return
    if (!running) setRunning(true)
    if (o.id === it.id) {
      busy.current = true
      setWon(true); sfx.pop(); setTimeout(sfx.ok, 100)
      reward(it, !bad)
      if (!bad) setStreak((s) => s + 1)
      await play(it.clip.w)
      await wait(220)
      busy.current = false
      if (!alive.current) return
      if (r + 1 < rounds.length && !over.current) setR(r + 1)
      else finish()
    } else {
      setBad(o.id); sfx.bad(); miss()
      await play(o.clip.w, it.clip.f)
    }
  }
  const mood: Mood = end || won ? 'cheer' : bad ? 'oops' : 'idle'
  const wrongOne = opts.find((o) => o.id === bad)

  return (
    <>
      <div className="qf">
        <div className="qf-top">
          <div className={`qf-sand ${running && !fast() ? 'run' : ''} ${end ? 'qf-halt' : ''}`} aria-hidden>
            <svg viewBox="0 0 24 24" width="26" height="26"><path d="M7 3.5h10M7 20.500h10M8 3.500c0 5 8 5.500 8 8.500s-8 3.500-8 8.500M16 3.500c0 5-8 5.500-8 8.500s8 3.500 8 8.500" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className="qf-bar"><i style={{ animationDuration: `${SECONDS}s` }} /></span>
          </div>
          <div className="qf-streak" aria-label={`${streak} câu đúng ngay`}>
            <span className="qf-star" key={streak}><Icon name="star" size={26} /></span>
            <b>{streak}</b>
          </div>
        </div>
        <button type="button" className="prompt qf-prompt" onClick={() => play(it.clip.f)}>
          <span className="say"><Icon name="speaker" size={28} /></span>
          <span><b>{it.prompt}</b></span>
        </button>
        <div className="qf-pair" key={r}>
          {opts.map((o, k) => {
            const hit = won && o.id === it.id
            return (
              <button key={o.id} type="button" {...tag(o.id === it.id)} className={`qf-opt tint${k} ${hit ? 'right' : ''} ${bad === o.id ? 'wrong' : ''} ${won && !hit ? 'fade' : ''}`} onClick={() => choose(o)} aria-label={`Hình ${k + 1}`}>
                <Art art={o.art} action={hit && o.art.k === 'animal' ? 'cheer' : undefined} />
                {(hit || bad === o.id) && <span className="tag">{o.en}</span>}
              </button>
            )
          })}
          {end && (
            <div className="qf-end" role="status">
              <span className="qf-end-stars">{[0, 1, 2].map((k) => <i key={k}><Icon name="star" size={44} /></i>)}</span>
              <b>So fast!</b>
            </div>
          )}
        </div>
        <RoundDots n={rounds.length} at={r} won={won} />
      </div>
      <Coach mood={mood} onTap={() => play(it.clip.f)}>
        {end ? <><E>So fast!</E> Bé trả lời đúng ngay {streak} câu. Giỏi quá!</>
          : won ? <>Đúng rồi: <E>{it.en}</E>!</>
            : wrongOne ? <>Đó là <E>{wrongOne.en}</E>. Bé chạm hình còn lại nhé!</>
              : <>Nghe rồi chạm thật nhanh: <E>{it.prompt}</E></>}
      </Coach>
    </>
  )
}
