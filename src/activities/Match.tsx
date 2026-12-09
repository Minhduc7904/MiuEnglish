import { useEffect, useMemo, useRef, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { actions } from '../lib/store'
import { E, type StepProps, alike, shuffle, useAlive } from './shared'

/* Memory pairs: a picture and its written word. */
type Card = { it: Item; kind: 'pic' | 'word' }
export function Match({ items, onDone, miss }: StepProps) {
  const cards = useMemo<Card[]>(() => {
    const four: Item[] = []
    for (const c of shuffle(items)) if (four.length < 4 && !four.some((f) => alike(f.id, c.id))) four.push(c)
    return shuffle(four.flatMap((it) => [{ it, kind: 'pic' as const }, { it, kind: 'word' as const }]))
  }, [items])
  const [open, setOpen] = useState<number[]>([])
  const [found, setFound] = useState<string[]>([])
  const [msg, setMsg] = useState<'start' | 'ok' | 'no'>('start')
  const lock = useRef(false)
  const alive = useAlive()
  useEffect(() => { play('e_match', vi('memory')) }, [])

  const flip = (n: number) => {
    const c = cards[n]
    if (lock.current || open.includes(n) || found.includes(c.it.id)) return
    sfx.flip()
    play(c.it.clip.w)
    const now = [...open, n]
    setOpen(now)
    if (now.length < 2) return
    lock.current = true
    const [a, b] = now.map((x) => cards[x])
    setTimeout(() => {
      if (!alive.current) return
      if (a.it.id === b.it.id) {
        const f = [...found, a.it.id]
        setFound(f); setMsg('ok'); sfx.ok(); actions.addStars(1); actions.addSticker(a.it.id)
        play(a.it.clip.w, vi('mem_ok'))
        if (f.length * 2 === cards.length) setTimeout(() => alive.current && onDone(), 1900)
      } else {
        setMsg('no'); sfx.bad(); miss(); play(vi('mem_wrong'))
      }
      setOpen([]); lock.current = false
    }, 950)
  }

  return (
    <>
      <div className="match">
        <h2 className="title">Match the pairs!</h2>
        <div className={`cards n${cards.length}`}>
          {cards.map((c, n) => {
            const got = found.includes(c.it.id)
            const up = open.includes(n) || got
            return (
              <button key={n} type="button" data-pair={import.meta.env.DEV ? c.it.id : undefined} className={`flip ${up ? 'up' : ''} ${got ? 'done' : ''}`} onClick={() => flip(n)} aria-label={up ? c.it.en : `Thẻ ${n + 1}`}>
                <span className="flip-in">
                  <span className="face back"><Icon name="star" size={44} /></span>
                  <span className="face front">
                    {c.kind === 'pic' ? <Art art={c.it.art} action={got && c.it.topic !== 'actions' ? 'cheer' : undefined} still={!got} /> : <b className={c.it.en.length > 8 ? 'long' : ''}>{c.it.en}</b>}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <Coach mood={msg === 'ok' ? 'cheer' : msg === 'no' ? 'oops' : 'idle'}>
        {msg === 'ok' ? <>Ghép đúng rồi, <E>giỏi quá!</E></> : msg === 'no' ? <>Chưa khớp. Bé nhớ vị trí rồi thử lại nhé!</> : <>Lật 2 thẻ: tìm <E>hình</E> và <E>chữ</E> của cùng một từ nhé!</>}
      </Coach>
    </>
  )
}
