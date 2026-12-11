import { useEffect, useMemo, useRef, useState } from 'react'
import { Art } from '../components/Art'
import { ThingSvg } from '../characters/things'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { E, RoundDots, type StepProps, pick, reward, shuffle, tag, useAlive, wait } from './shared'

/* "Catch the pink stars!" Things fall slowly from the sky; the child slides the basket left and right under the ones
   Foxy names (three per round) and keeps it away from the others.
   Generic: colour words fall as tinted stars, every other topic as its own picture (food, shapes…). */
const NEED = 3
const fast = () => import.meta.env.DEV && location.hash.includes('fast')
const LANES = [14, 38, 62, 86] // two fallers per lane, half a fall apart, so they never overlap
type Faller = { k: number; it: Item; x: number; dur: number; delay: number; gen: number; state: '' | 'caught' | 'wrong' }
const Pic = ({ it, className }: { it: Item; className?: string }) => (it.topic === 'colors'
  ? <ThingSvg id="cstar" color={it.color} className={className} />
  : <Art art={it.art} still className={className} />)
/** the words Foxy says, e.g. "Catch the pink stars!" (must match tools/lines.ts) */
const what = (it: Item) => (it.topic === 'colors' ? `${it.en} stars` : it.topic === 'food' && !/^an? /.test(it.more?.want ?? '') && it.en !== 'grapes' ? it.en : it.plural ?? it.en)

export function Catch({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => {
    const can = shuffle(items.filter((i) => i.more?.catch)), n = act.n ?? 3
    return Array.from({ length: Math.min(n, can.length) }, (_, k) => can[k])
  }, [items, act.n])
  const [r, setR] = useState(0)
  const [got, setGot] = useState(0)
  const [missed, setMissed] = useState<Item | null>(null)
  const [fallers, setFallers] = useState<Faller[]>([])
  const clean = useRef(true)
  const sky = useRef<HTMLDivElement>(null)
  const basket = useRef<HTMLDivElement>(null)
  const seen = useRef(new Set<string>())
  const open = useRef(0) // nothing is caught in the first moments of a round
  const land = useRef<(k: number) => void>(() => {})
  const busy = useRef(false)
  const alive = useAlive()
  const it = rounds[r]
  const won = got >= NEED
  const cue = it?.more?.catch ?? ''
  const others = useMemo(() => (it ? shuffle([...pool, ...items].filter((p, i, a) => p.topic === it.topic && p.id !== it.id && a.findIndex((x) => x.id === p.id) === i)).slice(0, 3) : []), [r]) // eslint-disable-line

  useEffect(() => {
    if (!it) { onDone(); return }
    setGot(0); setMissed(null); clean.current = true; busy.current = false; seen.current.clear(); open.current = performance.now() + (fast() ? 300 : 1800)
    const order = shuffle([0, 1, 2, 3])
    setFallers(Array.from({ length: 8 }, (_, k) => {
      const lane = k % 4, dur = (9 + lane * 0.9 + (order[lane] % 2) * 1.3) / (fast() ? 3 : 1)
      // one target and one other thing per lane to start with
      const target = (k < 4) === (order[lane] % 2 === 0)
      return { k, it: target || !others.length ? it : pick(others), x: LANES[lane], dur, delay: -(order[lane] / 4 + (k < 4 ? 0 : 0.5)) * dur, gen: 0, state: '' as const }
    }))
    play(r === 0 && vi('catch'), cue)
  }, [r]) // eslint-disable-line
  // the basket catches whatever reaches its rim while it is underneath
  useEffect(() => {
    let id = 0
    const tick = () => {
      id = requestAnimationFrame(tick)
      const b = basket.current?.querySelector('svg')?.getBoundingClientRect()
      if (!b || !sky.current) return
      for (const el of sky.current.querySelectorAll<HTMLElement>('.cat-fall:not(.caught):not(.wrong)')) {
        const q = el.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2
        // only the middle of the basket catches, so a basket parked between two lanes catches nothing by accident
        if (performance.now() > open.current && Math.abs(cx - (b.left + b.width / 2)) < b.width * 0.34 && q.bottom > b.top + b.height * 0.35 && cy < b.top + b.height * 0.7) land.current(Number(el.dataset.k))
      }
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [])
  if (!it) return null
  /** the basket follows the finger (or the mouse) anywhere on the card */
  const slide = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect(), b = basket.current
    if (!b || won) return
    const half = (b.offsetWidth / 2 / box.width) * 100
    b.style.left = `${Math.max(half + 1, Math.min(99 - half, ((e.clientX - box.left) / box.width) * 100))}%`
  }

  /** a faller left the bottom of the sky: it comes back as something new (always enough targets in the air) */
  const again = (k: number) => setFallers((fs) => {
    const live = fs.filter((f) => f.k !== k && f.it.id === it.id && f.state === '').length
    const target = !others.length || live < 4 || (live < 5 && Math.random() < 0.4)
    return fs.map((f) => (f.k === k ? { ...f, it: target ? it : pick(others), gen: f.gen + 1, state: '' } : f))
  })
  const tap = async (f: Faller) => {
    if (won || f.state || busy.current) return
    if (f.it.id === it.id) {
      const n = got + 1
      setFallers((fs) => fs.map((x) => (x.k === f.k ? { ...x, state: 'caught' } : x)))
      setGot(n); setMissed(null); sfx.pop()
      if (n < NEED) return
      busy.current = true; setTimeout(sfx.ok, 140)
      reward(it, clean.current)
      await play('e_yes', it.clip.w)
      await wait(600)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setFallers((fs) => fs.map((x) => (x.k === f.k ? { ...x, state: 'wrong' } : x)))
      setMissed(f.it); clean.current = false; sfx.bad(); miss()
      play(f.it.clip.w, cue)
    }
  }
  land.current = (k) => {
    const f = fallers.find((x) => x.k === k)
    if (!f || seen.current.has(`${k}-${f.gen}`)) return
    seen.current.add(`${k}-${f.gen}`)
    tap(f)
  }
  const mood: Mood = won ? 'cheer' : missed ? 'oops' : 'idle'

  return (
    <>
      <div className="move">
        <div className={`scene-card wide sky-card cat-card ${won ? 'cat-won' : ''}`} onPointerDown={slide} onPointerMove={slide}>
          <div className="sky-clouds" aria-hidden><i /><i /><i /></div>
          <div className="cat-sky" key={r} ref={sky}>
            {fallers.map((f) => (
              <div key={f.k} data-k={f.k} {...(f.state || won ? {} : tag(f.it.id === it.id))} className={`cat-fall ${f.state}`}
                style={{ left: `${f.x}%`, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s` }}
                onAnimationIteration={(e) => { if (e.target === e.currentTarget) again(f.k) }}>
                <span className="cat-pic" style={{ animationDelay: `${-f.k * 0.7}s` }}><Pic it={f.it} /></span>
                {f.state === 'caught' && <span className="cat-ring" aria-hidden />}
                {f.state === 'wrong' && <span className="tag">{f.it.en}</span>}
              </div>
            ))}
          </div>
          <button type="button" className="prompt on-stage" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span className="cat-q">Catch the <b>{what(it)}</b>!</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div ref={basket} className={`cat-basket ${won ? 'full' : ''}`} aria-label={`Đã bắt ${got} trên ${NEED}`}>
            <div className="cat-slots">
              {Array.from({ length: NEED }, (_, k) => <span key={`${r}-${k}`} className={k < got ? 'in' : ''}>{k < got && <Pic it={it} />}</span>)}
            </div>
            <svg viewBox="0 0 200 70" preserveAspectRatio="none" aria-hidden>
              <path d="M8 8 H192 L174 58 Q172 66 162 66 H38 Q28 66 26 58z" fill="#d99a4e" stroke="#9a5f24" strokeWidth={5} strokeLinejoin="round" />
              <path d="M22 28 H178 M30 46 H170 M56 12 L64 62 M100 12 V62 M144 12 L136 62" fill="none" stroke="#9a5f24" strokeWidth={3} strokeLinecap="round" opacity={0.55} />
              <rect x={3} y={3} width={194} height={14} rx={7} fill="#f0b76a" stroke="#9a5f24" strokeWidth={4} />
            </svg>
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(vi('catch'), cue)}>
        {won ? <><E>Yes!</E> Bé bắt đủ {NEED} rồi: <E>{it.en}</E> ({it.vi})!</>
          : missed ? <>Đó là <E>{missed.en}</E>. Foxy cần <E>{what(it)}</E> cơ, bé né thứ khác ra nhé!</>
            : got ? <>Giỏi lắm! Được {got} rồi, hứng thêm {NEED - got} nữa nhé: <E>{what(it)}</E>.</>
              : <>Nghe Foxy nhé: <E>Catch the {what(it)}!</E> Bé kéo cái giỏ qua lại để hứng {NEED} thứ đó, né những thứ khác nhé.</>}
      </Coach>
    </>
  )
}
