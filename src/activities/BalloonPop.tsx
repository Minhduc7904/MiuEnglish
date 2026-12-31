import { useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { tileTone } from '../characters/props'
import { edgeOf } from '../content/topics/colors'
import type { Item } from '../content/types'
import { play, sfx, how } from '../lib/audio'
import { E, RoundDots, type StepProps, mark, reward, shuffle, popOf, skinOf, useAlive, wait } from './shared'

/* "Pop number seven!" Balloons drift up the sky; the child pops the right one. Numbers ride on the balloon as a
   big digit, every other kind of word (animals, actions, body parts…) as its picture. */
type Bal = { it: Item; x: number; dur: number; delay: number }
export function BalloonPop({ items, pool, act, level, onDone, miss }: StepProps) {
  const skin = skinOf(level)
  const pop = popOf(level)
  const what = pop === 'bubble' ? 'bubble' : pop === 'gift' ? 'present' : 'balloon'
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
    play(r === 0 && how(num ? 'pop' : pop === 'bubble' ? 'pop_bubble' : pop === 'gift' ? 'pop_gift' : 'pop_any'), clip)
  }, [r]) // eslint-disable-line

  const tap = async (b: Bal) => {
    if (gone) return
    if (b.it.id === it.id) {
      setGone(b.it.id); sfx.pop(); setTimeout(sfx.ok, 140)
      reward(it, wrong.length === 0)
      await play('e_yes', it.clip.w)
      await wait(120)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else if (!wrong.includes(b.it.id)) {
      setWrong((w) => [...w, b.it.id]); sfx.bad(); miss()
      await play(b.it.clip.w, how('wrong'), clip)
    }
  }
  const mood: Mood = gone ? 'cheer' : wrong.length ? 'oops' : 'idle'

  return (
    <>
      <div className="move">
        <div className={`scene-card wide sky-card ${skin ? `sky-${skin}` : ''}`}>
          <div className="sky-clouds" aria-hidden><i /><i /><i /></div>
          <div className="balloons" key={r}>
            {bals.map((b, bi) => {
              const paint = b.it.topic === 'colors' ? b.it.color : undefined
              const [fill, line] = paint ? [paint, edgeOf(paint)] : tileTone(b.it.n ?? bi + 1)
              const popped = gone === b.it.id
              return (
                <button key={b.it.id} type="button" {...mark(b.it.id === it.id)} className={`balloon ${popped ? 'popped' : ''} ${wrong.includes(b.it.id) ? 'wrong' : ''} ${gone && !popped ? 'fade' : ''}`}
                  style={{ left: `${b.x}%`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }} onClick={() => tap(b)} aria-label={num ? `Balloon number ${b.it.n}` : paint ? `${b.it.en} balloon` : `Balloon ${bi + 1}`}>
                  <svg viewBox="-50 -62 100 170" aria-hidden>
                    {pop === 'bubble' ? (
                      <>
                        <circle r={49} fill="#fff" opacity={0.3} stroke="#fff" strokeWidth={4} />
                        <circle r={49} fill="none" stroke={fill} strokeWidth={3} opacity={0.7} />
                        <path d="M-34 -22 q8 -18 26 -24" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.9} />
                        <circle cx={30} cy={30} r={5} fill="#fff" opacity={0.8} />
                      </>
                    ) : pop === 'hotair' ? (
                      <>
                        <path d="M-30 40 L-13 74 M30 40 L13 74" stroke="#8a5a2c" strokeWidth={3} />
                        <ellipse rx={46} ry={52} fill={fill} stroke={line} strokeWidth={5} />
                        <path d="M-22 -46 q-14 46 0 92 M22 -46 q14 46 0 92" fill="none" stroke="#fff" strokeWidth={9} opacity={0.5} />
                        <rect x={-15} y={72} width={30} height={22} rx={5} fill="#d99a5b" stroke="#8a5a2c" strokeWidth={4} />
                        <path d="M-15 82 h30" stroke="#8a5a2c" strokeWidth={3} opacity={0.6} />
                      </>
                    ) : pop === 'gift' ? (
                      <>
                        <path d="M-46 -6 q-30 -26 -34 4 q10 22 34 12z M46 -6 q30 -26 34 4 q-10 22 -34 12z" fill="#fff" stroke={line} strokeWidth={4} strokeLinejoin="round" />
                        <rect x={-46} y={-44} width={92} height={92} rx={14} fill={fill} stroke={line} strokeWidth={5} />
                        <path d="M0 -44 v92 M-46 2 h92" stroke="#fff" strokeWidth={12} opacity={0.75} />
                        <path d="M0 -44 q-30 -26 -30 -6 q0 12 30 6 q30 6 30 -6 q0 -20 -30 6z" fill="#ffd34d" stroke="#c98a00" strokeWidth={4} strokeLinejoin="round" />
                      </>
                    ) : (
                      <>
                        <path d="M0 52 q-9 16 0 28 t0 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.9} />
                        <ellipse rx={44} ry={52} fill={fill} stroke={line} strokeWidth={5} />
                        <path d="M-8 58 l8 -8 8 8z" fill={fill} stroke={line} strokeWidth={4} strokeLinejoin="round" />
                        <ellipse cx={-18} cy={-22} rx={9} ry={16} fill="#fff" opacity={0.45} transform="rotate(22 -18 -22)" />
                      </>
                    )}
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
        {gone ? <><E>Pop!</E> Yes: <E>{it.en}</E>!</>
          : wrong.length ? <>Not that one. Listen again: <E>{it.en}</E></>
            : <>Listen! {what === 'present' ? 'Tap' : 'Pop'} the {what}: <E>{num ? `number ${it.en}` : it.en.replace(/[.!]$/, '')}</E>.</>}
      </Coach>
    </>
  )
}
