import { useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Confetti, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { getState } from '../lib/store'
import { E, RoundDots, type StepProps, alike, reward, shuffle, tag, useAlive, wait } from './shared'

/* Picture bingo. Nine pictures on a 3 × 3 board; Foxy calls one word at a time, the child taps its picture
   and it gets a star token. Three tokens in a line = "Bingo!". The calls are ordered so that a line
   is finished on the 5th or 6th call. */
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
const lineOf = (got: number[]) => LINES.find((l) => l.every((c) => got.includes(c)))
const fast = () => import.meta.env.DEV && location.hash.includes('fast')
const ms = (n: number) => (fast() ? n / 4 : n)

/** wait for a line to be spoken: at least `min` ms, and never longer than `max` (an interrupted clip never reports its end) */
const said = (p: Promise<unknown>, min: number, max: number) => Promise.race([Promise.all([p, wait(ms(min))]), wait(ms(max))])

/** nine different words: the step's words first, then words the child already has a sticker for, then any other */
function makeBoard(items: Item[], pool: Item[]) {
  const out: Item[] = []
  const add = (list: Item[]) => {
    for (const c of list) {
      if (out.length === 9) return
      if (out.some((o) => o.id === c.id || alike(o.id, c.id))) continue
      out.push(c)
    }
  }
  const mine = getState().stickers
  add(shuffle(items))
  add(shuffle(pool.filter((p) => mine.includes(p.id))))
  add(shuffle(pool))
  return shuffle(out)
}
/** an order of cells in which the first full line appears on call 5 or 6 */
function makeCalls(n: number) {
  const cells = Array.from({ length: n }, (_, i) => i)
  for (let tries = 0; tries < 400; tries++) {
    const order = shuffle(cells)
    const end = order.findIndex((_, i) => lineOf(order.slice(0, i + 1)))
    if (end === 4 || end === 5) return order.slice(0, end + 1)
  }
  return cells
}
const Star = () => <svg viewBox="-30 -30 60 60" aria-hidden><path d="M0 -24 l7 15 16.500 2.200 -12 11.600 3 16.400 -14.500 -8 -14.500 8 3 -16.400 -12 -11.600 16.500 -2.200z" fill="#fff" stroke="#fff" strokeWidth={4} strokeLinejoin="round" /></svg>

export function Bingo({ items, pool, onDone, miss }: StepProps) {
  const board = useMemo(() => makeBoard(items, pool), [items, pool])
  const calls = useMemo(() => makeCalls(board.length), [board])
  const [r, setR] = useState(0)
  const [got, setGot] = useState<number[]>([])
  const [bad, setBad] = useState<number | null>(null)
  const [slips, setSlips] = useState(0)
  const [busy, setBusy] = useState(false)
  const [line, setLine] = useState<number[] | null>(null)
  const alive = useAlive()
  const cell = calls[r]
  const it = board[cell]
  const cue = it.clip.w

  useEffect(() => {
    setBad(null); setSlips(0); setBusy(false)
    play(r === 0 && vi('bingo'), cue)
  }, [r]) // eslint-disable-line

  const choose = async (i: number) => {
    if (busy || line || got.includes(i)) return
    if (i !== cell) {
      setBad(i); setSlips((s) => s + 1); sfx.bad(); miss()
      play(board[i].clip.w, vi('wrong'), cue)
      return
    }
    const now = [...got, i]
    const full = lineOf(now)
    setBusy(true); setBad(null); setGot(now); sfx.pop(); setTimeout(sfx.ok, 120)
    reward(it, slips === 0)
    if (full || r + 1 === calls.length) {
      await wait(ms(450))
      if (!alive.current) return
      setLine(full ?? []); sfx.win()
      await said(play('e_bingo'), 2600, 4500)
      if (alive.current) onDone()
      return
    }
    await said(play(it.clip.w), 700, 2600)
    await wait(ms(250))
    if (alive.current) setR(r + 1)
  }
  const mood: Mood = line || busy ? 'cheer' : bad !== null ? 'oops' : 'idle'

  return (
    <>
      <div className="move">
        <div className={`scene-card wide bingo-card ${line ? 'won' : ''}`}>
          <button type="button" className="prompt on-stage bingo-prompt" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span><b>{line ? 'Bingo!' : it.en}</b></span>
          </button>
          <RoundDots n={calls.length} at={r} won={busy} onStage />
          <div className="bingo-wrap">
            <div className="bingo-grid">
              {board.map((o, i) => {
                const on = got.includes(i)
                const inLine = !!line?.includes(i)
                const fresh = on && busy && i === cell && !line
                return (
                  <button key={o.id} type="button" {...(on ? {} : tag(i === cell))} className={`bingo-tile ${on ? 'on' : ''} ${fresh ? 'right' : ''} ${inLine ? 'line' : ''} ${bad === i ? 'wrong' : ''}`} style={inLine ? { animationDelay: `${line!.indexOf(i) * 0.14}s` } : undefined} onClick={() => choose(i)} aria-label={`Ô ${i + 1}`}>
                    <Art art={o.art} still className="bingo-pic" />
                    {on && <span className="bingo-token"><Star /></span>}
                    {bad === i && <span className="tag">{o.en}</span>}
                  </button>
                )
              })}
              {line && <div className="bingo-shout" aria-hidden>Bingo!</div>}
            </div>
          </div>
          {line && <Confetti />}
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(cue)}>
        {line ? <><E>Bingo!</E> Ba ô thẳng hàng rồi, bé giỏi quá!</>
          : bad !== null ? <>Đó là <E>{board[bad].en}</E>. Bé nghe lại rồi tìm <E>{it.en}</E> nhé!</>
            : busy ? <>Đúng rồi: <E>{it.en}</E>! Thêm một ngôi sao.</>
              : <>Nghe Foxy đọc: <E>{it.en}</E>. Chạm vào đúng hình để đặt ngôi sao. Đủ ba ô thẳng hàng là <E>Bingo!</E></>}
      </Coach>
    </>
  )
}
