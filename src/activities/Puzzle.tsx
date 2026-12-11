import { type CSSProperties, useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { E, RoundDots, type StepProps, reward, shuffle, useAlive, wait } from './shared'

/* "Puzzle": the picture of a word is cut into 2 × 2 pieces and mixed up. The child taps two pieces to swap them;
   a piece in its place gets a green edge. When all four are home the picture comes alive and its word is spoken. */
const fast = () => import.meta.env.DEV && location.hash.includes('fast')
const ms = (n: number) => (fast() ? n / 4 : n)
const SOLVED = [0, 1, 2, 3]
/** a mix-up with at most one piece already in place (so it always takes two swaps or more) */
const mixUp = () => {
  for (;;) {
    const p = shuffle(SOLVED)
    if (p.filter((h, s) => h === s).length <= 1) return p
  }
}
const Picture = ({ it, live }: { it: Item; live?: boolean }) => (
  <span className={`pz-art ${it.art.k === 'animal' ? '' : 'pz-thing'} ${live ? 'live' : ''}`}>
    {live ? <Art art={it.art} action={it.art.k === 'animal' ? 'cheer' : undefined} /> : <Art art={it.art} still />}
  </span>
)

export function Puzzle({ items, act, onDone }: StepProps) {
  const rounds = useMemo(() => {
    const ok = items.filter((i) => i.topic !== 'places')
    return shuffle(ok.length ? ok : items).slice(0, act.n ?? 3)
  }, [items, act.n])
  const [r, setR] = useState(0)
  /** at[slot] = the piece lying there (a piece is named after its home slot) */
  const [at, setAt] = useState(mixUp)
  const [sel, setSel] = useState<number | null>(null)
  const [phase, setPhase] = useState<'play' | 'done' | 'live'>('play')
  const alive = useAlive()
  const it = rounds[r]

  useEffect(() => {
    sfx.pop()
    play(r === 0 && vi('puzzle'), it.clip.w)
  }, [r]) // eslint-disable-line

  const finish = async () => {
    setPhase('done'); sfx.ok()
    reward(it, true)
    await wait(ms(520))
    if (!alive.current) return
    setPhase('live'); sfx.pop(); setTimeout(sfx.win, 100)
    await play(it.clip.w, it.clip.s)
    await wait(ms(1300))
    if (!alive.current) return
    if (r + 1 < rounds.length) { setAt(mixUp()); setSel(null); setPhase('play'); setR(r + 1) }
    else onDone()
  }
  const tap = (slot: number) => {
    if (phase !== 'play') return
    if (sel === null) { setSel(slot); sfx.tap(); return }
    if (sel === slot) { setSel(null); return }
    const next = [...at]
    ;[next[sel], next[slot]] = [next[slot], next[sel]]
    setAt(next); setSel(null); sfx.pop()
    if (next.every((h, s) => h === s)) finish()
  }
  const mood: Mood = phase === 'live' ? 'cheer' : 'idle'
  const left = at.filter((h, s) => h !== s).length

  return (
    <>
      <div className="move">
        <div className="scene-card wide pz-card">
          <button type="button" className="prompt on-stage" onClick={() => play(it.clip.w)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span><b>{it.en}</b></span>
          </button>
          <RoundDots n={rounds.length} at={r} won={phase !== 'play'} onStage />
          <div className="pz-lay">
            <div className="pz-stage">
              <div className={`pz-board ${phase}`} key={r}>
                {phase === 'live' ? <Picture it={it} live /> : SOLVED.map((home) => {
                  const slot = at.indexOf(home)
                  const dev = import.meta.env.DEV ? { 'data-tile-home': home, 'data-tile-at': slot } : {}
                  return (
                    <button
                      key={home} type="button" {...dev} onClick={() => tap(slot)} aria-label={`Mảnh ghép ${slot + 1}`}
                      className={`pz-tile ${sel === slot ? 'sel' : ''} ${home === slot ? 'home' : ''}`}
                      style={{ left: `${(slot % 2) * 50}%`, top: `${(slot >> 1) * 50}%`, '--c': home % 2, '--r': home >> 1 } as CSSProperties}
                    >
                      <span className="pz-face"><span className="pz-pic"><Picture it={it} /></span></span>
                    </button>
                  )
                })}
                {phase === 'live' && <i className="pz-burst" aria-hidden />}
              </div>
            </div>
            <button type="button" className="pz-hint" onClick={() => play(it.clip.w)} aria-label={`Hình mẫu: ${it.vi}`}>
              <Picture it={it} />
            </button>
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(it.clip.w)}>
        {phase !== 'play' ? <><E>{it.en}</E>! {it.sentence && <E>{it.sentence}</E>} Bé ghép giỏi quá!</>
          : sel !== null ? <>Giờ bé chạm mảnh thứ hai để hai mảnh đổi chỗ cho nhau.</>
            : left < 4 && left > 0 ? <>Sắp xong rồi! Mảnh nào có viền xanh là đã đúng chỗ.</>
              : <>Ghép hình bạn <E>{it.en}</E> nào! Chạm hai mảnh để đổi chỗ, nhìn hình mẫu nhỏ để ghép cho đúng.</>}
      </Coach>
    </>
  )
}
