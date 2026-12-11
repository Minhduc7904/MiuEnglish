import { useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { tileTone } from '../characters/props'
import { edgeOf } from '../content/topics/colors'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { E, RoundDots, type StepProps, mark, reward, shuffle, useAlive, wait } from './shared'

/* "Pop number seven!" Balloons drift up the sky; the child pops the right one. Numbers ride on the balloon as a
   big digit, every other kind of word (animals, actions, body parts…) as its picture. */
type Bal = { it: Item; x: number; dur: number; delay: number }
export function BalloonPop({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items).slice(0, act.n ?? 6), [items, act.n])
  const [r, setR] = useState(0)
  const [gone, setGone] = useState<string | null>(null)
  const [wrong, setWrong] = useState<string[]>([])
  const alive = useAlive()
  const it = rounds[r]
  const bals = useMemo<Bal[]>(() => {
    const others = shuffle(pool.filter((p) => p.topic === it.topic && p.id !== it.id)).slice(0, 4)
    const lanes = shuffle([0, 1, 2, 3, 4])
    return shuffle([it, ...others]).map((b, i) => ({ it: b, x: 10 + lanes[i] * 20 + (Math.random() * 6 - 3), dur: 8 + Math.random() * 4, delay: -Math.random() * 8 }))
  }, [r]) // eslint-disable-line
  const num = it.topic === 'numbers'
  const clip = num && it.n! <= 10 ? `pop_${it.n}` : it.clip.f
  const say = num && it.n! <= 10 ? <>Pop number <b>{it.en}</b>!</> : it.topic === 'animals' ? <>Find the <b>{it.en}</b>!</> : <b>{it.prompt}</b>

  useEffect(() => {
    setGone(null); setWrong([])
    play(r === 0 && vi(num ? 'pop' : 'pop_any'), clip)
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
            {bals.map((b, bi) => {
              const paint = b.it.topic === 'colors' ? b.it.color : undefined
              const [fill, line] = paint ? [paint, edgeOf(paint)] : tileTone(b.it.n ?? bi + 1)
              const popped = gone === b.it.id
              return (
                <button key={b.it.id} type="button" {...mark(b.it.id === it.id)} className={`balloon ${popped ? 'popped' : ''} ${wrong.includes(b.it.id) ? 'wrong' : ''} ${gone && !popped ? 'fade' : ''}`}
                  style={{ left: `${b.x}%`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }} onClick={() => tap(b)} aria-label={num ? `Bóng bay số ${b.it.n}` : paint ? `Bóng bay ${b.it.vi}` : `Bóng bay ${bi + 1}`}>
                  <svg viewBox="-50 -62 100 170" aria-hidden>
                    <path d="M0 52 q-9 16 0 28 t0 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.9} />
                    <ellipse rx={44} ry={52} fill={fill} stroke={line} strokeWidth={5} />
                    <path d="M-8 58 l8 -8 8 8z" fill={fill} stroke={line} strokeWidth={4} strokeLinejoin="round" />
                    <ellipse cx={-18} cy={-22} rx={9} ry={16} fill="#fff" opacity={0.45} transform="rotate(22 -18 -22)" />
                    {num ? <text y={20} fontSize={b.it.n! > 9 ? 48 : 58} fontFamily="'Baloo 2', sans-serif" fontWeight={800} textAnchor="middle" fill="#fff" stroke={line} strokeWidth={3} paintOrder="stroke">{b.it.n}</text>
                      : !paint && <circle r={37} fill="#fff" opacity={0.88} />}
                  </svg>
                  {!num && !paint && !popped && <Art art={b.it.art} still className="bal-art" />}
                  {popped && <span className="burst" aria-hidden>{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <i key={k} style={{ rotate: `${k * 45}deg`, background: fill }} />)}</span>}
                </button>
              )
            })}
          </div>
          <button type="button" className="prompt on-stage" onClick={() => play(clip)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{say}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={!!gone} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(clip)}>
        {gone ? <><E>Pop!</E> Đúng rồi: <E>{it.en}</E>!</>
          : wrong.length ? <>Chưa phải bóng đó. Bé nghe lại rồi chọn nhé: <E>{it.en}</E></>
            : <>Nghe kỹ nhé! Chạm vào quả bóng bay <E>{num ? `số ${it.en}` : it.en}</E>.</>}
      </Coach>
    </>
  )
}
