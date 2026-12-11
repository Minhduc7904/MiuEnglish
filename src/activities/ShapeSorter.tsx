import { useEffect, useMemo, useRef, useState } from 'react'
import { ThingSvg } from '../characters/things'
import { ShapeHole } from '../characters/things/toys'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { drag } from './drag'
import { E, RoundDots, type StepProps, options, reward, shuffle, tag, useAlive, wait } from './shared'

/* "Find the circle!" A clay shape-sorter box with ONE hole. Three solid shapes wait below; the child drags one up to
   the box: the right one plops into the hole, a wrong one does not fit and springs back. (A tap sends the shape up too.) */
const HOLE = 0.8 // size of the hole on the lid, relative to a shape drawn in its own 112 box
type Fly = { dx: number; dy: number; sc: number }

export function ShapeSorter({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => {
    const own = items.filter((i) => i.topic === 'shapes')
    const src = own.length ? own : items
    const n = act.n ?? 6
    let out: Item[] = []
    while (out.length < n) out = [...out, ...shuffle(src).filter((x, k) => k > 0 || x.id !== out[out.length - 1]?.id)]
    return out.slice(0, n)
  }, [items, act.n])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [trying, setTrying] = useState<string | null>(null)
  const [fly, setFly] = useState<Fly | null>(null)
  const [won, setWon] = useState(false)
  const [landed, setLanded] = useState(false)
  const [bump, setBump] = useState(0)
  const alive = useAlive()
  const slot = useRef<SVGRectElement>(null)
  const it = rounds[r]
  const opts = useMemo(() => options(it, [...pool, ...items].filter((x, k, a) => a.findIndex((y) => y.id === x.id) === k)), [it, pool, items])
  const cue = it.clip.f

  useEffect(() => {
    setWrong([]); setTrying(null); setFly(null); setWon(false); setLanded(false); setBump(0)
    play(r === 0 && vi('shapes'), cue)
  }, [r]) // eslint-disable-line

  /** how far the piece in this tile must travel (and shrink) to sit exactly in the hole */
  const path = (tile: HTMLElement): Fly => {
    const a = tile.querySelector('.ss-piece')?.getBoundingClientRect(), b = slot.current?.getBoundingClientRect()
    if (!a || !b || !a.width) return { dx: 0, dy: -200, sc: 1 }
    return { dx: b.left + b.width / 2 - (a.left + a.width / 2), dy: b.top + b.height / 2 - (a.top + a.height / 2), sc: b.width / a.width }
  }
  const choose = async (o: Item, tile: HTMLElement, off?: { dx: number; dy: number }) => {
    if (won || wrong.includes(o.id) || trying === o.id) return
    const f = path(tile)
    if (off) { f.dx += off.dx; f.dy += off.dy } // measured while the piece was still under the finger
    if (off && o.id !== it.id) {
      // dragged to the box but it does not fit: the box shakes its head, the piece springs back
      setBump((b) => b + 1); sfx.bad(); miss(); setWrong((w) => [...w, o.id])
      await play(o.clip.w, vi('wrong'), cue)
      return
    }
    if (o.id === it.id) {
      setTrying(null); setFly(f); setWon(true); sfx.tap()
      reward(it, wrong.length === 0)
      await wait(430)
      if (!alive.current) return
      setLanded(true); sfx.pop(); setTimeout(sfx.ok, 140)
      await play('e_yes', it.clip.w, it.clip.s)
      await wait(650)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setFly(f); setTrying(o.id); sfx.tap(); miss()
      setTimeout(() => alive.current && sfx.bad(), 380)
      setTimeout(() => { if (alive.current) { setTrying((t) => (t === o.id ? null : t)); setWrong((w) => (w.includes(o.id) ? w : [...w, o.id])) } }, 1150)
      await play(o.clip.w, vi('wrong'), cue)
    }
  }
  const mood: Mood = won ? 'cheer' : wrong.length || trying ? 'oops' : 'idle'
  const lastId = trying ?? wrong[wrong.length - 1]
  const last = opts.find((o) => o.id === lastId)
  const vars = fly ? ({ '--dx': `${fly.dx}px`, '--dy': `${fly.dy}px`, '--sc': fly.sc } as React.CSSProperties) : undefined

  return (
    <>
      <div className="move">
        <div className="scene-card wide ss-card">
          <button type="button" className="prompt on-stage" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span><b>{it.prompt}</b></span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div className="ss-play" key={r}>
            <div className={`ss-box ${landed ? 'plop' : ''} ${trying ? 'nope' : ''} ${bump && !won && !trying ? 'nope now' : ''}`} key={bump} data-drop="hole">
              <svg viewBox="-100 -84 200 172" aria-hidden>
                <ellipse cy={80} rx={86} ry={7} fill="#1b2a4a" opacity={0.14} />
                {/* body of the box, then the lid with the hole */}
                <rect x={-84} y={-34} width={168} height={110} rx={22} fill="#18a7a0" stroke="#0e6f74" strokeWidth={4} />
                <path d="M-62 52 h124" fill="none" stroke="#0e6f74" strokeWidth={4} strokeLinecap="round" opacity={0.45} />
                <rect x={-92} y={-80} width={184} height={128} rx={26} fill="#34d1c2" stroke="#0e6f74" strokeWidth={4} />
                <ellipse cx={-52} cy={-66} rx={22} ry={5} fill="#fff" opacity={0.35} transform="rotate(-6 -52 -66)" />
                {[[-76, -64], [76, -64], [-76, 32], [76, 32]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={4.5} fill="#0e6f74" opacity={0.5} />)}
                <g transform={`translate(0 -16) scale(${HOLE})`}>
                  <ShapeHole id={it.id} fill="#123c52" rim="#e9fffb" />
                  <rect ref={slot} x={-56} y={-56} width={112} height={112} fill="none" />
                </g>
              </svg>
              {landed && <span className="ss-stars" aria-hidden>{[0, 1, 2, 3, 4, 5].map((k) => <i key={k} style={{ '--a': `${k * 60 + 20}deg` } as React.CSSProperties} />)}</span>}
            </div>
            <div className="ss-tray">
              {opts.map((o, k) => {
                const ok = o.id === it.id
                const hit = won && ok
                const out = wrong.includes(o.id) && trying !== o.id
                return (
                  <button key={o.id} type="button" {...tag(ok)} style={hit || trying === o.id ? vars : undefined}
                    className={`ss-tile ${hit ? 'right' : ''} ${trying === o.id ? 'try' : ''} ${out ? 'out' : ''} ${won && !ok ? 'fade' : ''}`}
                    onClick={(e) => choose(o, e.currentTarget)} aria-label={`Hình thứ ${k + 1}`}
                    {...drag({ part: '.ss-piece', off: won || out || trying === o.id, onStart: sfx.tap, onDrop: ({ zone, el, dx, dy }) => { if (zone !== 'hole') return; choose(o, el as HTMLElement, { dx, dy }); return ok ? 'keep' : undefined } })}>
                    <span className="ss-piece"><ThingSvg id={o.art.k === 'prop' ? o.art.id : o.id} /></span>
                    {(hit && landed || out) && <span className="tag">{o.en}</span>}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(vi('shapes'), cue)}>
        {won ? <>Vừa khít! <E>{it.sentence}</E></>
          : last ? <>Đó là <E>{last.en}</E>, không vừa lỗ này. Bé nghe lại rồi thử hình khác nhé!</>
            : <>Nghe kỹ nhé: <E>{it.prompt}</E> Bé kéo hình vừa với cái lỗ rồi thả vào hộp nhé.</>}
      </Coach>
    </>
  )
}
