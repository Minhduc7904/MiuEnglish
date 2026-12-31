import { useEffect, useMemo, useRef, useState } from 'react'
import { Art } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import { how, play, sfx } from '../../lib/audio'
import { E, RoundDots, type StepProps, mark, options, reward, shuffle, tag } from '../shared'
import { said } from '../stock'
import { useSpeak } from './Germs'

/* Foggy mirror: the bathroom mirror is steamed up. The child rubs the glass with her finger, the fog goes where the
   finger went, and a thing shows behind it. Then she reads: three word cards, each with a speaker that says the word.
   This is the reading game of the island, so here the picture is the clue. */
const G = 6 // the glass is watched as G×G cells: wiped cells are counted, not pixels
const CLEAR = 0.5
type Phase = 'fog' | 'pick' | 'won'
const size = (en: string) => (en.length > 9 ? 'xlong' : en.length > 6 ? 'long' : '')

export default function FoggyMirror({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items).slice(0, act.n ?? 4), [items, act.n])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<Phase>('fog')
  const [wrong, setWrong] = useState<string[]>([])
  const [heard, setHeard] = useState<string | null>(null)
  const [touched, setTouched] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const st = useRef({ cells: new Array<boolean>(G * G).fill(false), down: false, x: 0, y: 0, far: 0, open: false })
  const { speak, alive } = useSpeak()
  const it = rounds[r]
  const opts = useMemo(() => options(it, pool), [it, pool])

  useEffect(() => {
    const c = canvas.current, s = st.current
    s.cells.fill(false); s.down = false; s.open = false; s.far = 0
    setWrong([]); setHeard(null); setPhase('fog'); setTouched(false)
    if (c) {
      const k = Math.min(2, window.devicePixelRatio || 1)
      c.width = Math.max(40, Math.round(c.clientWidth * k)); c.height = Math.max(40, Math.round(c.clientHeight * k))
      const g = c.getContext('2d')
      if (g) {
        g.globalCompositeOperation = 'source-over'
        const sky = g.createLinearGradient(0, 0, c.width, c.height)
        sky.addColorStop(0, '#f4f9fd'); sky.addColorStop(0.5, '#dfeaf4'); sky.addColorStop(1, '#eef4fa')
        g.fillStyle = sky; g.fillRect(0, 0, c.width, c.height)
        // soft clouds of steam, and a few drops that ran down the glass
        for (let i = 0; i < 9; i++) {
          const x = ((i * 37) % 100) / 100 * c.width, y = ((i * 61 + 13) % 100) / 100 * c.height, rad = c.width * (0.16 + (i % 3) * 0.05)
          const cloud = g.createRadialGradient(x, y, 0, x, y, rad)
          cloud.addColorStop(0, 'rgba(255, 255, 255, 0.9)'); cloud.addColorStop(1, 'rgba(255, 255, 255, 0)')
          g.fillStyle = cloud; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill()
        }
        g.strokeStyle = 'rgba(160, 190, 215, 0.55)'; g.lineCap = 'round'; g.lineWidth = c.width * 0.012
        for (const [x, y, l] of [[0.2, 0.18, 0.2], [0.72, 0.3, 0.26], [0.45, 0.55, 0.16], [0.86, 0.62, 0.2]]) { g.beginPath(); g.moveTo(x * c.width, y * c.height); g.lineTo(x * c.width, (y + l) * c.height); g.stroke() }
      }
    }
    speak(r === 0 && how('foggy'))
  }, [r]) // eslint-disable-line

  const wipe = (e: React.PointerEvent<HTMLCanvasElement>, tapped: boolean) => {
    const c = canvas.current, s = st.current
    if (!c || s.open) return
    const b = c.getBoundingClientRect(), k = c.width / b.width
    const x = e.clientX - b.left, y = e.clientY - b.top
    const rad = b.width * (tapped ? 0.24 : 0.13)
    const g = c.getContext('2d')
    if (g) {
      g.globalCompositeOperation = 'destination-out'
      g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = rad * 2 * k
      g.beginPath(); g.moveTo((tapped ? x : s.x) * k, (tapped ? y : s.y) * k); g.lineTo(x * k + 0.01, y * k); g.stroke()
    }
    // the cells under the finger, along the way it came
    const steps = tapped ? 1 : Math.max(1, Math.ceil(Math.hypot(x - s.x, y - s.y) / (rad * 0.5)))
    for (let i = 1; i <= steps; i++) {
      const px = tapped ? x : s.x + ((x - s.x) * i) / steps, py = tapped ? y : s.y + ((y - s.y) * i) / steps
      for (let cy = 0; cy < G; cy++) for (let cx = 0; cx < G; cx++) {
        if (Math.hypot(((cx + 0.5) / G) * b.width - px, ((cy + 0.5) / G) * b.height - py) < rad * 1.05) s.cells[cy * G + cx] = true
      }
    }
    s.far += tapped ? 0 : Math.hypot(x - s.x, y - s.y)
    if (s.far > 90) { s.far = 0; sfx.flip() }
    s.x = x; s.y = y
    if (s.cells.filter(Boolean).length / (G * G) >= CLEAR) {
      s.open = true; s.down = false
      setPhase('pick'); sfx.ok()
      speak(r === 0 && how('foggy_pick'), 'q_what')
    }
  }
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'fog') return
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* a synthetic pointer */ }
    st.current.down = true
    setTouched(true); sfx.tap()
    wipe(e, true)
  }
  const hear = (o: typeof it) => { if (phase !== 'pick') return; sfx.tap(); setHeard(o.id); play(o.clip.w) }
  const choose = async (o: typeof it) => {
    if (phase !== 'pick' || wrong.includes(o.id)) return
    if (o.id !== it.id) {
      setWrong((x) => [...x, o.id]); setHeard(null); sfx.bad(); miss()
      speak(o.clip.w, how('wrong'), 'q_what')
      return
    }
    setPhase('won'); sfx.pop(); setTimeout(sfx.ok, 120)
    reward(it, wrong.length === 0)
    await said(play('e_yes', it.clip.w), 1000, 2200)
    if (!alive.current) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }
  const mood: Mood = phase === 'won' ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = opts.find((o) => o.id === wrong[wrong.length - 1])
  const again = () => { if (phase === 'fog') speak(how('foggy')); else if (phase === 'pick') speak('q_what') }

  return (
    <>
      <div className="fm">
        <div className={`scene-card cl-card fm-card ph-${phase}`}>
          <div className="fm-wall">
            <div className="fm-mirror" key={r}>
              <span className="fm-glass">
                <Art art={it.art} still className="fm-pic" />
                <canvas ref={canvas} className="fm-fog" {...mark(phase === 'fog')} onPointerDown={down} onPointerMove={(e) => { if (st.current.down) wipe(e, false) }}
                  onPointerUp={() => { st.current.down = false }} onPointerCancel={() => { st.current.down = false }} />
                <span className="fm-gleam" aria-hidden />
                {phase === 'fog' && !touched && <span className="fm-finger" aria-hidden><i /></span>}
              </span>
              <span className="fm-lamp" aria-hidden><i /><i /><i /></span>
            </div>
            <span className="fm-sink" aria-hidden><i /></span>
          </div>
          <button type="button" className="prompt on-stage cl-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'fog' ? <b>Rub the mirror!</b> : <b>What is it?</b>}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={phase === 'won'} onStage />
        </div>
        <div className={`fm-words ${phase === 'fog' ? 'wait' : ''}`} key={r}>
          {opts.map((o) => {
            const hit = phase === 'won' && o.id === it.id
            const bad = wrong.includes(o.id)
            return (
              <div key={o.id} className={`rp-word ${hit ? 'right' : ''} ${bad ? 'wrong' : ''} ${phase === 'won' && !hit ? 'fade' : ''} ${heard === o.id ? 'heard' : ''}`}>
                <button type="button" className="rp-say" disabled={phase === 'fog'} onClick={() => hear(o)} aria-label="Listen to the word"><Icon name="speaker" size={26} /></button>
                <button type="button" className="rp-pick" disabled={phase === 'fog'} {...(phase === 'pick' ? tag(o.id === it.id) : {})} onClick={() => choose(o)} aria-label={phase === 'fog' ? 'A word' : `Pick: ${o.en}`}>
                  <b className={size(o.en)}>{phase === 'fog' ? '?' : o.en}</b>
                  {hit && <span className="rp-ok"><Icon name="check" size={26} /></span>}
                </button>
              </div>
            )
          })}
        </div>
      </div>
      <Coach mood={mood} onTap={again}>
        {phase === 'won' ? <><E>Yes!</E> This word is <E>{it.en}</E>.</>
          : phase === 'fog' ? <>The mirror is foggy. <E>Rub it</E> with your finger!</>
            : last ? <>That word is <E>{last.en}</E>. Try a new word!</>
              : <>What is it? Tap the right <E>word</E>. Tap the speaker to hear it.</>}
      </Coach>
    </>
  )
}
