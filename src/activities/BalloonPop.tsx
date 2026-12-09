import { useEffect, useMemo, useState } from 'react'
import { Coach, Icon, type Mood } from '../components/ui'
import { tileTone } from '../characters/props'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { E, RoundDots, type StepProps, mark, reward, shuffle, useAlive, wait } from './shared'

/* "Pop number seven!" Balloons drift up the sky; the child pops the one with the right number. */
type Bal = { it: Item; x: number; dur: number; delay: number }
export function BalloonPop({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items).slice(0, act.n ?? 6), [items, act.n])
  const [r, setR] = useState(0)
  const [gone, setGone] = useState<string | null>(null)
  const [wrong, setWrong] = useState<string[]>([])
  const alive = useAlive()
  const it = rounds[r]
  const bals = useMemo<Bal[]>(() => {
    const others = shuffle(pool.filter((p) => p.topic === 'numbers' && p.id !== it.id)).slice(0, 4)
    const lanes = shuffle([0, 1, 2, 3, 4])
    return shuffle([it, ...others]).map((b, i) => ({ it: b, x: 10 + lanes[i] * 20 + (Math.random() * 6 - 3), dur: 8 + Math.random() * 4, delay: -Math.random() * 8 }))
  }, [r]) // eslint-disable-line
  const clip = `pop_${it.n}`

  useEffect(() => {
    setGone(null); setWrong([])
    play(r === 0 && vi('pop'), clip)
  }, [r]) // eslint-disable-line

  const tap = async (b: Bal) => {
    if (gone) return
    if (b.it.id === it.id) {
      setGone(b.it.id); sfx.pop(); setTimeout(sfx.ok, 140)
      reward(it, wrong.length === 0)
      await play('e_yes', it.clip.w)
      await wait(350)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else if (!wrong.includes(b.it.id)) {
      setWrong((w) => [...w, b.it.id]); sfx.bad(); miss()
      await play(b.it.clip.w, vi('wrong'), clip)
    }
  }
  const mood: Mood = gone ? 'cheer' : wrong.length ? 'oops' : 'idle'

  return (
    <>
      <div className="move">
        <div className="scene-card wide sky-card">
          <div className="sky-clouds" aria-hidden><i /><i /><i /></div>
          <div className="balloons" key={r}>
            {bals.map((b) => {
              const [fill, line] = tileTone(b.it.n!)
              const popped = gone === b.it.id
              return (
                <button key={b.it.id} type="button" {...mark(b.it.id === it.id)} className={`balloon ${popped ? 'popped' : ''} ${wrong.includes(b.it.id) ? 'wrong' : ''} ${gone && !popped ? 'fade' : ''}`}
                  style={{ left: `${b.x}%`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }} onClick={() => tap(b)} aria-label={`Bóng bay số ${b.it.n}`}>
                  <svg viewBox="-50 -62 100 170" aria-hidden>
                    <path d="M0 52 q-9 16 0 28 t0 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.9} />
                    <ellipse rx={44} ry={52} fill={fill} stroke={line} strokeWidth={5} />
                    <path d="M-8 58 l8 -8 8 8z" fill={fill} stroke={line} strokeWidth={4} strokeLinejoin="round" />
                    <ellipse cx={-18} cy={-22} rx={9} ry={16} fill="#fff" opacity={0.45} transform="rotate(22 -18 -22)" />
                    <text y={20} fontSize={b.it.n! > 9 ? 48 : 58} fontFamily="'Baloo 2', sans-serif" fontWeight={800} textAnchor="middle" fill="#fff" stroke={line} strokeWidth={3} paintOrder="stroke">{b.it.n}</text>
                  </svg>
                  {popped && <span className="burst" aria-hidden>{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <i key={k} style={{ rotate: `${k * 45}deg`, background: fill }} />)}</span>}
                </button>
              )
            })}
          </div>
          <button type="button" className="prompt on-stage" onClick={() => play(clip)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>Pop number <b>{it.en}</b>!</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={!!gone} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(clip)}>
        {gone ? <><E>Pop!</E> Đúng rồi, số <E>{it.en}</E>!</>
          : wrong.length ? <>Chưa phải bóng đó. Nghe lại: <E>Pop number {it.en}!</E></>
            : <>Nghe kỹ nhé: <E>Pop number {it.en}!</E> Chạm vào quả bóng có số đúng.</>}
      </Coach>
    </>
  )
}
