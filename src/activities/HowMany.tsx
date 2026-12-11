import { useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { KidFigure } from '../components/KidFigure'
import { Coach, Icon, type Mood } from '../components/ui'
import { Hands, Thing } from '../characters/props'
import { ThingSvg } from '../characters/things'
import { COUNT_FOOD } from '../content/topics/food'
import { spotsOf } from '../characters/kidParts'
import { hasItem, item } from '../content/islands'
import { NUM_EN, THINGS } from '../content/topics/numbers'
import { play, sfx, vi } from '../lib/audio'
import { actions } from '../lib/store'
import { E, RoundDots, type StepProps, mark, pick, reward, shuffle, useAlive, wait } from './shared'

/* "How many apples?" Tap each thing to count it aloud, then choose the number. */
type Round = { n: number; what: string; kind: 'thing' | 'part' | 'fingers'; thing?: string }
const ANIMAL: Record<string, 'duck' | 'cat'> = { ducks: 'duck', cats: 'cat' }
const near = (n: number, max: number) => {
  const c = shuffle([n - 2, n - 1, n + 1, n + 2].filter((x) => x >= 1 && x <= Math.max(max, 3))).slice(0, 2)
  return shuffle([n, ...c])
}
export function HowMany({ items, act, onDone, miss }: StepProps) {
  const rounds = useMemo<Round[]>(() => {
    if (act.set === 'body') {
      const parts: Round[] = shuffle([{ n: 2, what: 'eyes', kind: 'part' as const }, { n: 1, what: 'nose', kind: 'part' as const }, { n: 2, what: 'ears', kind: 'part' as const }, { n: 2, what: 'hands', kind: 'part' as const }]).slice(0, 3)
      return [...parts, { n: pick([3, 4, 5]), what: 'fingers', kind: 'fingers' }, { n: pick([6, 7, 8, 9, 10]), what: 'fingers', kind: 'fingers' }]
    }
    if (act.set === 'food') {
      const food = shuffle(COUNT_FOOD.map(item))
      return shuffle([1, 2, 3, 4, 5]).slice(0, act.n ?? 4).map((n, i) => ({ n, what: food[i % food.length].plural!, kind: 'thing' as const, thing: food[i % food.length].id }))
    }
    const kinds = shuffle([...THINGS])
    return shuffle(items).slice(0, act.n ?? 5).map((it, i) => ({ n: it.n!, what: kinds[i % kinds.length], kind: 'thing' as const }))
  }, [items, act])
  const [r, setR] = useState(0)
  const [counted, setCounted] = useState<number[]>([])
  const [wrong, setWrong] = useState<number[]>([])
  const [won, setWon] = useState(false)
  const alive = useAlive()
  const q = rounds[r]
  const max = act.set === 'body' ? 10 : act.set === 'food' ? 5 : Math.max(...items.map((i) => i.n ?? 0))
  const opts = useMemo(() => near(q.n, max), [r]) // eslint-disable-line
  const tilt = useMemo(() => Array.from({ length: 12 }, () => Math.round(Math.random() * 16 - 8)), [r])
  const clip = `hm_${q.what}`
  const name = q.what === 'nose' ? 'noses' : q.what

  useEffect(() => {
    setCounted([]); setWrong([]); setWon(false)
    play(r === 0 && vi(act.set === 'body' ? 'howmany_body' : act.set === 'food' ? 'howmany_food' : 'howmany'), clip)
  }, [r]) // eslint-disable-line

  const count = (i: number) => {
    if (won || counted.includes(i)) return
    const c = [...counted, i]
    setCounted(c); sfx.pop()
    play(`num_${c.length}`)
  }
  const countNext = () => { if (!won && counted.length < q.n) count(counted.length) }
  const choose = async (n: number) => {
    if (won || wrong.includes(n)) return
    if (n === q.n) {
      setWon(true); sfx.ok()
      setCounted(Array.from({ length: q.n }, (_, i) => i))
      if (hasItem(`num_${n}`) && act.set !== 'body') reward(item(`num_${n}`), wrong.length === 0)
      else actions.addStars(wrong.length ? 1 : 2)
      await play('e_yes', `num_${n}`)
      await wait(500)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((w) => [...w, n]); sfx.bad(); miss(); setCounted([])
      await play(`num_${n}`, vi('count_again'), clip)
    }
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const badge = (i: number) => counted.includes(i) && <b className="count-badge">{counted.indexOf(i) + 1}</b>

  return (
    <>
      <div className="howmany">
        <div className="scene-card count-card">
          <button type="button" className="prompt on-stage" onClick={() => play(clip)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>How many <b>{name}</b>?</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          {q.kind === 'thing' && (
            <div className={`things n${q.n > 6 ? 'many' : 'few'}`} key={r}>
              {Array.from({ length: q.n }, (_, i) => (
                <button key={i} type="button" className={`thing ${counted.includes(i) ? 'on' : ''}`} style={{ rotate: `${tilt[i]}deg` }} onClick={() => count(i)} aria-label={`${q.what} ${i + 1}`}>
                  {ANIMAL[q.what] ? <Art art={{ k: 'animal', id: ANIMAL[q.what] }} still={!counted.includes(i)} action={counted.includes(i) ? 'cheer' : undefined} /> : q.thing ? <ThingSvg id={q.thing} /> : <svg viewBox="-32 -34 64 78" aria-hidden><Thing kind={q.what} tone={i} /></svg>}
                  {badge(i)}
                </button>
              ))}
            </div>
          )}
          {q.kind === 'fingers' && (
            <svg className="big-hands" viewBox="-84 -78 168 136" key={r} role="img" aria-label="Bàn tay">
              <Hands n={q.n} lit={counted.length} onFinger={countNext} />
            </svg>
          )}
          {q.kind === 'part' && (
            <KidFigure key={r} className="count-kid" zoom={q.what === 'hands' ? false : true} action={won ? `touch:${q.what}` : 'idle'}>
              {!won && spotsOf(q.what).map((s, i) => (
                <g key={i} onClick={() => count(i)} style={{ cursor: 'pointer' }}>
                  <ellipse cx={s.cx} cy={s.cy} rx={s.rx + 5} ry={s.ry + 5} fill="transparent" data-spot />
                  {counted.includes(i) && <g className="spot-badge" transform={`translate(${s.cx} ${s.cy})`}><circle r={8} /><text y={4.5}>{counted.indexOf(i) + 1}</text></g>}
                </g>
              ))}
            </KidFigure>
          )}
          {counted.length > 0 && !won && <div className="count-now" key={counted.length}>{counted.length}</div>}
        </div>
        <div className="num-opts">
          {opts.map((n) => (
            <button key={n} type="button" {...mark(n === q.n)} className={`num-opt ${wrong.includes(n) ? 'wrong' : ''} ${won && n === q.n ? 'right' : ''} ${won && n !== q.n ? 'fade' : ''}`} onClick={() => choose(n)} aria-label={`Số ${n}`}>
              <Art art={{ k: 'number', n }} />
              {(won && n === q.n) && <span className="tag">{NUM_EN[n]}</span>}
            </button>
          ))}
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(clip)}>
        {won ? <><E>Yes! {NUM_EN[q.n]} {q.n === 1 ? name.replace(/e?s$/, '') : name}!</E> Bé đếm giỏi quá!</>
          : wrong.length ? <>Chưa đúng rồi. Bé chạm vào từng {q.kind === 'thing' ? 'hình' : 'chỗ'} để <E>đếm lại</E> nhé!</>
            : <><E>How many {name}?</E> Chạm vào từng {q.kind === 'fingers' ? 'ngón tay' : q.kind === 'part' ? 'chỗ trên bạn nhỏ' : 'hình'} để đếm, rồi <E>chọn số đúng</E>.</>}
      </Coach>
    </>
  )
}
