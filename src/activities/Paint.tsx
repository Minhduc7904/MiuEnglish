import { useEffect, useMemo, useState } from 'react'
import { ThingSvg } from '../characters/things'
import { Coach, Icon, type Mood } from '../components/ui'
import { play, sfx, vi } from '../lib/audio'
import { E, RoundDots, type StepProps, options, reward, shuffle, tag, useAlive, wait } from './shared'

/* "Color it red!" A white thing waits on the easel; the child taps the pot of the colour Foxy names and
   the thing is painted with a splash. A different thing every round. */
const CANVAS: [id: string, vi: string][] = [['paint_butterfly', 'bạn bướm'], ['paint_shirt', 'cái áo'], ['paint_balloon', 'quả bóng bay'], ['paint_fish', 'bạn cá'], ['paint_car', 'chiếc ô tô']]
const DROPS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

export function Paint({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => {
    const n = act.n ?? 4, s = shuffle(items)
    return Array.from({ length: n }, (_, k) => s[k % s.length])
  }, [items, act.n])
  const things = useMemo(() => shuffle(CANVAS), [])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const alive = useAlive()
  const it = rounds[r]
  const [thing, thingVi] = things[r % things.length]
  const opts = useMemo(() => options(it, pool, 3), [r]) // eslint-disable-line
  const cue = it.more?.paint ?? it.clip.f

  useEffect(() => {
    setWrong([]); setWon(false)
    play(r === 0 && vi('paint'), cue)
  }, [r]) // eslint-disable-line

  const choose = async (o: typeof it) => {
    if (won || wrong.includes(o.id)) return
    if (o.id === it.id) {
      setWon(true); sfx.pop(); setTimeout(sfx.ok, 140)
      reward(it, wrong.length === 0)
      await play('e_splash', it.clip.w)
      await wait(650)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      await play(o.clip.w, vi('wrong'), cue)
    }
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = opts.find((o) => o.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="move">
        <div className="scene-card wide pnt-card">
          <button type="button" className="prompt on-stage" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>Color it <b>{it.en}</b>!</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div className="pnt-easel" key={r}>
            <svg className="pnt-legs" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden>
              <path d="M66 0 L22 94 M134 0 L178 94 M100 0 V88" fill="none" stroke="#a8672f" strokeWidth={13} strokeLinecap="round" />
              <path d="M66 0 L22 94 M134 0 L178 94 M100 0 V88" fill="none" stroke="#c98a4b" strokeWidth={6} strokeLinecap="round" />
            </svg>
            <div className={`pnt-board ${won ? 'done' : ''}`}>
              {won && <span className="pnt-splash" aria-hidden><ThingSvg id="splat" color={it.color} /></span>}
              <ThingSvg id={thing} color={won ? it.color : undefined} className="pnt-thing" />
              {won && <span className="pnt-drops" aria-hidden>{DROPS.map((k) => <i key={k} style={{ rotate: `${k * 36}deg`, background: it.color, animationDelay: `${(k % 3) * 0.04}s` }} />)}</span>}
              {won && <span className="tag">{it.en}</span>}
            </div>
          </div>
          <div className={`pnt-pots n${opts.length}`}>
            {opts.map((o) => (
              <button key={o.id} type="button" {...tag(o.id === it.id)} className={`pnt-pot ${won && o.id === it.id ? 'right' : ''} ${wrong.includes(o.id) ? 'wrong' : ''} ${won && o.id !== it.id ? 'fade' : ''}`} onClick={() => choose(o)} aria-label={`Hũ sơn ${o.vi}`}>
                <ThingSvg id="pot" color={o.color} />
                {wrong.includes(o.id) && <span className="tag">{o.en}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(cue)}>
        {won ? <><E>Splash!</E> {thingVi} thành <E>{it.en}</E> ({it.vi}) rồi!</>
          : last ? <>Đó là <E>{last.en}</E>. Bé nghe lại rồi chọn hũ sơn khác nhé!</>
            : <>Tô màu cho {thingVi} nào! Nghe Foxy: <E>Color it {it.en}!</E> rồi chạm vào hũ sơn đúng màu.</>}
      </Coach>
    </>
  )
}
