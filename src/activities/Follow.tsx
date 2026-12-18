import { useEffect, useMemo, useRef, useState } from 'react'
import { CHARS } from '../characters'
import { tileTone } from '../characters/props'
import { Coach, Icon, type Mood } from '../components/ui'
import { play, sfx, how } from '../lib/audio'
import { Rig } from '../rig/Rig'
import { lerp, seg } from '../rig/core'
import { E, type StepProps, mark, reward, shuffle, useAlive, wait } from './shared'

/* Number path: the frog leaps from lily pad to lily pad in counting order. */
type P = [number, number]
/* two layouts: a wide pond for tablets, a tall one for phones held upright */
const WIDE = { w: 800, h: 500, start: [684, 112] as P, pads: [[105, 418], [228, 318], [118, 222], [262, 150], [392, 240], [352, 402], [512, 424], [548, 292], [668, 200], [700, 372]] as P[] }
const TALL = { w: 500, h: 780, start: [400, 128] as P, pads: [[110, 238], [300, 262], [190, 362], [390, 402], [90, 482], [270, 512], [420, 582], [150, 632], [320, 702], [86, 732]] as P[] }
const S = 0.5
export function Follow({ items, onDone, miss }: StepProps) {
  const L = useMemo(() => (window.innerWidth < window.innerHeight * 0.85 ? TALL : WIDE), [])
  const PADS = L.pads, START = L.start
  const seq = useMemo(() => [...items].filter((i) => i.n).sort((a, b) => a.n! - b.n!).slice(0, PADS.length), [items])
  const where = useMemo(() => shuffle(PADS.map((_, i) => i)), [PADS]) // seq[k] sits on pad where[k]
  const [at, setAt] = useState(0)
  const [busy, setBusy] = useState(false)
  const [bad, setBad] = useState(-1)
  const [jump, setJump] = useState({ action: 'idle', key: 0 })
  const frog = useRef<SVGGElement>(null)
  const pos = useRef<P>(START)
  const face = useRef(1)
  const raf = useRef(0)
  const alive = useAlive()
  const d = CHARS.frog
  const done = at === seq.length
  const next = seq[Math.min(at, seq.length - 1)]
  useEffect(() => { play(how('follow'), next.clip.w); return () => cancelAnimationFrame(raf.current) }, []) // eslint-disable-line

  const leap = (to: P) => new Promise<void>((res) => {
    const from = pos.current, t0 = performance.now()
    if (Math.abs(to[0] - from[0]) > 8) face.current = to[0] > from[0] ? 1 : -1
    setJump((j) => ({ action: 'jump', key: j.key + 1 }))
    const step = (now: number) => {
      const a = (now - t0) / 1000, s = seg(a, 0.35, 1)
      frog.current?.setAttribute('transform', `translate(${lerp(from[0], to[0], s).toFixed(1)} ${lerp(from[1], to[1], s).toFixed(1)}) scale(${face.current * S} ${S})`)
      if (a < 1.4) raf.current = requestAnimationFrame(step)
      else { pos.current = to; setJump((j) => ({ action: 'idle', key: j.key })); res() }
    }
    raf.current = requestAnimationFrame(step)
  })
  const tap = async (k: number) => {
    if (busy || done || k < at) return
    if (k !== at) {
      setBad(k); sfx.bad(); miss()
      play(seq[k].clip.w, how('wrong'), next.clip.w)
      return
    }
    setBusy(true); setBad(-1); sfx.tap()
    const [x, y] = PADS[where[k]]
    await leap([x, y - 4])
    if (!alive.current) return
    sfx.pop(); reward(seq[k], true)
    setAt(k + 1); setBusy(false)
    if (k + 1 < seq.length) { play(seq[k].clip.w, seq[k + 1].clip.w); return }
    sfx.win()
    setJump((j) => ({ action: 'jump', key: j.key + 1 }))
    await play(seq[k].clip.w, 'e_hooray')
    await wait(900)
    if (alive.current) onDone()
  }
  const mood: Mood = done ? 'cheer' : bad >= 0 ? 'oops' : 'idle'

  return (
    <>
      <div className="move">
        <div className="scene-card wide">
          <svg viewBox={`0 0 ${L.w} ${L.h}`} preserveAspectRatio="xMidYMid meet" className="stage pond-board" role="img" aria-label="Number path on the pond">
            <defs><linearGradient id="pondw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fdcf2" /><stop offset="1" stopColor="#3fa9dc" /></linearGradient></defs>
            <rect x={-800} y={-400} width={L.w + 1600} height={L.h + 800} fill="url(#pondw)" />
            <path d="M-800 -400 h2400 v486 h-400 q-120 34 -260 10 t-270 6 t-270 -8 t-270 8 t-270 -6 t-260 -4 h-400z" fill="#8fdf74" /><path d="M-800 80 h400 M-400 82 q130 26 260 4 t270 -8 t270 16 t270 -6 t270 -6 t260 -8 h400" fill="none" stroke="#5cbf4f" strokeWidth={8} strokeLinecap="round" />
            {[[60, 300], [470, 150], [L.w - 190, L.h - 30], [250, L.h - 40], [L.w - 60, 110], [40, L.h - 200]].map(([x, y], i) => <path key={i} className="ripple" d={`M${x - 26} ${y} q13 -7 26 0 t26 0`} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.45} />)}
            <g transform={`translate(${START[0]} ${START[1]})`}><ellipse cy={8} rx={62} ry={24} fill="#6d7f94" /><ellipse rx={62} ry={24} fill="#aab8c8" stroke="#6d7f94" strokeWidth={4} /><ellipse cx={-18} cy={-8} rx={20} ry={6} fill="#fff" opacity={0.4} /></g>
            {seq.map((it, k) => {
              const [x, y] = PADS[where[k]], [fill, line] = tileTone(it.n!)
              return (
                <g key={it.id} transform={`translate(${x} ${y})`} {...mark(k === at)} data-wrong={import.meta.env.DEV && k === at + 1 ? '' : undefined} className={`pad ${k < at ? 'ok' : ''} ${k === bad ? 'bad' : ''}`} onClick={() => tap(k)}>
                  <ellipse cy={7} rx={64} ry={32} fill="#2f8f4a" />
                  <path d="M0 0 L58 -14 A64 31 0 1 1 46 -22Z" fill="#59c865" stroke="#2f8f4a" strokeWidth={4} strokeLinejoin="round" />
                  <path d="M0 0 L-52 10 M0 0 L-30 -22 M0 0 L10 28 M0 0 L44 16" stroke="#3aa552" strokeWidth={3} strokeLinecap="round" />
                  <circle className="pad-n" cx={0} cy={16} r={21} fill={k < at ? '#37cf7b' : fill} stroke={k < at ? '#1b9a54' : line} strokeWidth={4} />
                  <text y={26} fontSize={26}>{it.n}</text>
                </g>
              )
            })}
            <g ref={frog} transform={`translate(${START[0]} ${START[1]}) scale(${S})`} style={{ pointerEvents: 'none' }}>
              <Rig animator={d.animate} action={jump.action} actionKey={jump.key}><d.Art /></Rig>
            </g>
          </svg>
          <button type="button" className="prompt on-stage" onClick={() => play(next.clip.w)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{done ? <b>Hooray!</b> : <>Hop to <b>{next.en}</b>!</>}</span>
          </button>
          <div className="path-count">{at} / {seq.length}</div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(next.clip.w)}>
        {done ? <><E>Hooray!</E> The frog crossed the pond!</>
          : bad >= 0 ? <>Not that lily pad. Listen again: <E>{next.en}</E></>
            : <>Help the frog jump in order! Tap the lily pad with number <E>{next.en}</E>.</>}
      </Coach>
    </>
  )
}
