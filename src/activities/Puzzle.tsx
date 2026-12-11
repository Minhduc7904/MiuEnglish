import { type CSSProperties, useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { drag } from './drag'
import { E, RoundDots, type StepProps, reward, shuffle, useAlive, wait } from './shared'

/* "Puzzle": the picture of a word is cut into 2 × 2 pieces. The board shows a faint copy of the picture; the pieces wait
   in a tray outside it and the child drags each one into its place (or taps a piece, then its place). A piece that is
   home gets a green edge; when all four are home the picture comes alive and its word is spoken. */
const fast = () => import.meta.env.DEV && location.hash.includes('fast')
const ms = (n: number) => (fast() ? n / 4 : n)
const SOLVED = [0, 1, 2, 3]
const Picture = ({ it, live }: { it: Item; live?: boolean }) => (
  <span className={`pz-art ${it.art.k === 'animal' ? '' : 'pz-thing'} ${live ? 'live' : ''}`}>
    {live ? <Art art={it.art} action={it.art.k === 'animal' ? 'cheer' : undefined} /> : <Art art={it.art} still />}
  </span>
)

export function Puzzle({ items, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => {
    const ok = items.filter((i) => i.topic !== 'places')
    return shuffle(ok.length ? ok : items).slice(0, act.n ?? 3)
  }, [items, act.n])
  const [r, setR] = useState(0)
  /** the pieces already in their place (a piece is named after its home slot) */
  const [placed, setPlaced] = useState<number[]>([])
  /** the order of the pieces in the tray */
  const [tray, setTray] = useState(() => shuffle(SOLVED))
  const [sel, setSel] = useState<number | null>(null)
  const [bad, setBad] = useState<number | null>(null)
  const [phase, setPhase] = useState<'play' | 'done' | 'live'>('play')
  const alive = useAlive()
  const it = rounds[r]
  const help = () => play(vi('puzzle'), it.clip.w)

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
    if (r + 1 < rounds.length) { setPlaced([]); setTray(shuffle(SOLVED)); setSel(null); setPhase('play'); setR(r + 1) }
    else onDone()
  }
  /** piece `home` was let go over `slot` */
  const put = (home: number, slot: number | null) => {
    if (phase !== 'play' || slot === null || placed.includes(home)) return false
    if (slot !== home) {
      sfx.bad(); miss(); setBad(slot); setSel(null)
      setTimeout(() => alive.current && setBad((b) => (b === slot ? null : b)), 450)
      return false
    }
    const next = [...placed, home]
    setPlaced(next); setSel(null); sfx.pop()
    if (next.length === 4) finish()
    return true
  }
  const slotOf = (zone: string | null) => (zone?.startsWith('slot-') ? Number(zone.slice(5)) : null)
  const mood: Mood = phase === 'live' ? 'cheer' : bad !== null ? 'oops' : 'idle'
  const style = (home: number) => ({ '--c': home % 2, '--r': home >> 1 }) as CSSProperties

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
                {phase === 'live' ? <Picture it={it} live /> : (
                  <>
                    <span className="pz-ghost" aria-hidden><Picture it={it} /></span>
                    {SOLVED.map((slot) => {
                      const full = placed.includes(slot)
                      return (
                        <button
                          key={slot} type="button" data-drop={`slot-${slot}`} data-slot={slot} aria-label={`Ô ghép ${slot + 1}`}
                          className={`pz-tile ${full ? 'home' : 'empty'} ${bad === slot ? 'bad' : ''}`}
                          style={{ left: `${(slot % 2) * 50}%`, top: `${(slot >> 1) * 50}%`, ...style(slot) }}
                          onClick={() => { if (sel !== null) put(sel, slot) }}
                        >
                          {full && <span className="pz-face"><span className="pz-pic"><Picture it={it} /></span></span>}
                        </button>
                      )
                    })}
                  </>
                )}
                {phase === 'live' && <i className="pz-burst" aria-hidden />}
              </div>
            </div>
            <div className="pz-tray" key={`t${r}`}>
              {tray.map((home) => (placed.includes(home) || phase !== 'play' ? <span key={home} className="pz-gap" /> : (
                <button
                  key={home} type="button" data-home={home} aria-label={`Mảnh ghép ${home + 1}`}
                  className={`pz-loose ${sel === home ? 'sel' : ''}`} style={style(home)}
                  onClick={() => { setSel(sel === home ? null : home); sfx.tap() }}
                  {...drag({ onStart: () => { setSel(null); sfx.tap() }, onDrop: ({ zone }) => (put(home, slotOf(zone)) ? 'keep' : undefined) })}
                >
                  <span className="pz-face"><span className="pz-pic"><Picture it={it} /></span></span>
                </button>
              )))}
            </div>
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={help}>
        {phase !== 'play' ? <><E>{it.en}</E>! {it.sentence && <E>{it.sentence}</E>} Bé ghép giỏi quá!</>
          : bad !== null ? <>Chưa đúng chỗ rồi. Bé nhìn hình mờ trên bảng rồi thử ô khác nhé!</>
            : sel !== null ? <>Giờ bé chạm vào ô của mảnh đó trên bảng nhé.</>
              : placed.length ? <>Giỏi lắm! Còn {4 - placed.length} mảnh nữa, bé kéo tiếp vào bảng nhé.</>
                : <>Ghép hình bạn <E>{it.en}</E> nào! Bé kéo từng mảnh ở ngoài vào đúng chỗ trên bảng nhé.</>}
      </Coach>
    </>
  )
}
