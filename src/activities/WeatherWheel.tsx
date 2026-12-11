import { type CSSProperties, useEffect, useMemo, useState } from 'react'
import { CHARS } from '../characters'
import { Wearing, holdAnim } from '../characters/Kid'
import { Thing, ThingSvg } from '../characters/things'
import { useKid } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { Rig } from '../rig/Rig'
import { E, RoundDots, type StepProps, options, reward, shuffle, tag, useAlive, wait } from './shared'

const fast = () => import.meta.env.DEV && location.hash.includes('fast')
export const wxMs = (n: number) => (fast() ? n / 5 : n)
const N = (n: number) => Array.from({ length: n }, (_, i) => i)
const CLOUD = 'M-32 14 a13 13 0 0 1 0 -26 a19 19 0 0 1 36 -8 a15 15 0 0 1 24 12 a11 11 0 0 1 2 22z'

/** How the companion feels in each weather: a rig action. */
export const WX_REACT: Record<string, string> = {
  wx_sunny: 'feel:happy', wx_rainy: 'touch:head', wx_windy: 'wiggle', wx_snowy: 'feel:scared', wx_cloudy: 'wave', wx_hot: 'feel:tired', wx_cold: 'feel:scared',
}

/** The weather itself, as a backdrop filling its parent: sky, ground, and what falls or blows (CSS in weather.css). */
export function WxScene({ wx }: { wx?: string | null }) {
  const k = wx ? wx.replace('wx_', '') : 'none'
  const at = (i: number, a: number, b = 0) => (i * a + b) % 100
  const bit = (i: number, x: number, d: number, t: number): CSSProperties => ({ '--x': `${x}%`, '--d': `${-d.toFixed(2)}s`, '--t': `${t.toFixed(2)}s`, '--i': i } as CSSProperties)
  const cloud = (cls: string) => <svg className={`wx-cloud ${cls}`} viewBox="-50 -38 100 58"><path d={CLOUD} /></svg>
  return (
    <div className={`wx-scene wx-${k}`} aria-hidden>
      <div className="wx-layer" key={k}>
        {(k === 'sunny' || k === 'hot') && (
          <svg className="wx-sun" viewBox="-60 -60 120 120">
            <g className="wx-rays">{N(12).map((i) => <path key={i} d="M-5 -36 L0 -54 L5 -36Z" transform={`rotate(${i * 30})`} />)}</g>
            <circle r={31} />
          </svg>
        )}
        {k === 'hot' && N(4).map((i) => <i key={i} className="wx-heat" style={bit(i, 12 + i * 24, i * 0.7, 3.2)} />)}
        {(k === 'rainy' || k === 'cloudy' || k === 'snowy' || k === 'windy') && <>{cloud('c1')}{cloud('c2')}{cloud('c3')}</>}
        {k === 'rainy' && N(26).map((i) => <i key={i} className="wx-drop" style={bit(i, at(i, 37, 3), i * 0.137, 0.62 + (i % 4) * 0.08)} />)}
        {(k === 'snowy' || k === 'cold') && N(k === 'cold' ? 10 : 26).map((i) => <i key={i} className="wx-flake" style={bit(i, at(i, 41, 5), i * 0.41, 4.2 + (i % 5) * 0.7)} />)}
        {k === 'windy' && N(5).map((i) => <i key={i} className="wx-gust" style={{ ...bit(i, 0, i * 0.5, 1.9 + (i % 3) * 0.4), top: `${12 + i * 13}%` }} />)}
        {k === 'windy' && N(9).map((i) => (
          <svg key={i} className={`wx-leaf l${i % 3}`} viewBox="-13 -10 26 20" style={{ ...bit(i, 0, i * 0.47, 2.6 + (i % 4) * 0.5), top: `${10 + at(i, 23) * 0.58}%` }}><path d="M-11 0 Q0 -11 11 0 Q0 11 -11 0Z" /></svg>
        ))}
        <div className="wx-ground">
          {k === 'rainy' && <><i className="wx-puddle p1" /><i className="wx-puddle p2" /></>}
        </div>
      </div>
    </div>
  )
}

export const KID_ROOMY = '-104 -236 208 250'
/** The companion wearing clothes; while it holds the umbrella its right arm keeps the holding pose under any action. */
export function WxKid({ worn = [], action = 'idle', actionKey, className, box = '-76 -190 152 202' }: { worn?: readonly string[]; action?: string; actionKey?: number; className?: string; box?: string }) {
  const d = CHARS[useKid()]
  const holds = worn.includes('clo_umbrella')
  const anim = useMemo(() => (holds ? holdAnim(d.animate) : d.animate), [d, holds])
  return (
    <svg viewBox={box} className={className} role="img" aria-label="Bạn nhỏ" style={{ overflow: 'visible' }}>
      <Rig animator={anim} action={action} actionKey={actionKey}>
        <Wearing items={worn}><d.Art /></Wearing>
      </Rig>
    </svg>
  )
}

const WEDGE: Record<string, string> = { wx_sunny: '#ffe493', wx_rainy: '#a9cdf5', wx_windy: '#b5ecd6', wx_snowy: '#eef4ff', wx_cloudy: '#d5dcea', wx_hot: '#ffc19c', wx_cold: '#c4e6ff' }
function Wheel({ items, done, rot, spinning }: { items: Item[]; done: string[]; rot: number; spinning: boolean }) {
  const n = items.length, seg = 360 / n, R = 96
  const p = (deg: number, r = R) => `${(Math.sin((deg * Math.PI) / 180) * r).toFixed(1)} ${(-Math.cos((deg * Math.PI) / 180) * r).toFixed(1)}`
  const k = n <= 4 ? 0.6 : n <= 5 ? 0.5 : 0.4
  return (
    <svg viewBox="-112 -118 224 232" className="ww-svg" aria-hidden>
      <circle r={108} fill="#e0960c" />
      <circle r={105} cy={-3} fill="#ffc83a" />
      <g className="ww-turn" style={{ rotate: `${rot}deg`, transitionDuration: `${spinning ? wxMs(2600) : 0}ms` }}>
        {items.map((it, i) => (
          <g key={it.id}>
            <path d={`M0 0 L${p(i * seg - seg / 2)} A${R} ${R} 0 0 1 ${p(i * seg + seg / 2)}Z`} fill={WEDGE[it.id] ?? '#fff'} stroke="#fffdf6" strokeWidth={4} strokeLinejoin="round" />
            <g transform={`rotate(${i * seg}) translate(0 ${n <= 4 ? -56 : -64}) scale(${k})`} opacity={done.includes(it.id) ? 0.45 : 1}><Thing id={it.art.k === 'prop' ? it.art.id : it.id} /></g>
            {done.includes(it.id) && (
              <g transform={`rotate(${i * seg}) translate(0 ${n <= 4 ? -56 : -64})`}>
                <circle r={15} fill="#37cf7b" stroke="#1b9a54" strokeWidth={3.5} />
                <path d="M-7 0 l5 5 l9 -10" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        ))}
        {N(n).map((i) => <circle key={i} cx={+p(i * seg - seg / 2, 100).split(' ')[0]} cy={+p(i * seg - seg / 2, 100).split(' ')[1]} r={5} fill="#fffdf6" stroke="#e0960c" strokeWidth={2.5} />)}
        <circle r={24} fill="#ff6fa5" stroke="#d6477f" strokeWidth={3.5} />
        <path d="M0 -14 l4.2 8.700 9.500 1.200 -7 6.500 1.700 9.300 -8.400 -4.600 -8.400 4.600 1.700 -9.300 -7 -6.500 9.500 -1.200z" fill="#fffdf6" />
      </g>
      <path d="M-15 -116 h30 l-15 30z" fill="#ff5d5d" stroke="#b93030" strokeWidth={3.5} strokeLinejoin="round" />
      <circle cy={-108} r={4} fill="#fff" opacity={0.7} />
    </svg>
  )
}

/* "Spin the wheel!" The child taps the wheel; it lands on a weather and the whole scene turns into that weather.
   Then Foxy asks "What's the weather like?" and the child picks one of three signs. */
export function WeatherWheel({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => {
    const n = act.n ?? items.length
    const out: Item[] = []
    while (out.length < n) out.push(...shuffle(items).filter((i) => out[out.length - 1]?.id !== i.id || items.length === 1))
    return out.slice(0, n)
  }, [items, act.n])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<'ready' | 'spin' | 'ask' | 'won'>('ready')
  const [rot, setRot] = useState(0)
  const [sky, setSky] = useState<string | null>(null)
  const [wrong, setWrong] = useState<string[]>([])
  const [cheer, setCheer] = useState(0)
  const alive = useAlive()
  const it = rounds[r]
  const opts = useMemo(() => options(it, pool.some((p) => p.topic === it.topic && p.id !== it.id) ? pool : items), [it, pool, items])
  const done = rounds.slice(0, phase === 'won' ? r + 1 : r).map((x) => x.id)

  useEffect(() => {
    setWrong([]); setPhase('ready')
    play(r === 0 && vi('wheel'), 'e_spin')
  }, [r]) // eslint-disable-line

  const spin = async () => {
    if (phase !== 'ready') return
    const seg = 360 / items.length, i = items.findIndex((x) => x.id === it.id)
    const to = -i * seg + (Math.random() - 0.5) * seg * 0.5
    setRot((x) => x + 1080 + ((((to - x) % 360) + 360) % 360))
    setPhase('spin'); sfx.tap()
    for (let k = 0; k < 7; k++) setTimeout(() => alive.current && sfx.tap(), wxMs(150 + k * k * 42))
    await wait(wxMs(2750))
    if (!alive.current) return
    setSky(it.id); setPhase('ask'); sfx.pop()
    play('q_weather')
  }
  const choose = async (o: Item) => {
    if (phase !== 'ask' || wrong.includes(o.id)) return
    if (o.id === it.id) {
      setPhase('won'); setCheer((c) => c + 1); sfx.pop(); setTimeout(sfx.ok, 120)
      reward(it, wrong.length === 0)
      await play('e_yes', it.clip.s)
      await wait(wxMs(900))
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      await play(o.clip.w, vi('wrong'), 'q_weather')
    }
  }
  const asking = phase === 'ask' || phase === 'won'
  const mood: Mood = phase === 'won' ? 'cheer' : wrong.length && phase === 'ask' ? 'oops' : 'idle'
  const last = opts.find((o) => o.id === wrong[wrong.length - 1])
  const kidAct = phase === 'won' ? 'cheer' : phase === 'spin' ? 'feel:surprised' : sky ? WX_REACT[sky] ?? 'idle' : 'idle'

  return (
    <>
      <div className="move">
        <div className="scene-card wide ww-card">
          <WxScene wx={sky} />
          <button type="button" className="prompt on-stage ww-prompt" onClick={() => play(asking ? 'q_weather' : 'e_spin')}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span><b>{asking ? "What's the weather like?" : 'Spin the wheel!'}</b></span>
          </button>
          <RoundDots n={rounds.length} at={r} won={phase === 'won'} />
          <div className="ww-stage">
            <WxKid className="ww-kid" action={kidAct} actionKey={cheer} />
            <div className="ww-stand">
              <button type="button" className={`ww-wheel ${phase === 'ready' ? 'ready' : ''}`} {...(phase === 'ready' && import.meta.env.DEV ? { 'data-spin': '' } : {})} onClick={spin} disabled={phase !== 'ready'} aria-label="Quay vòng quay thời tiết">
                <Wheel items={items} done={done} rot={rot} spinning={phase === 'spin'} />
              </button>
              <i className="ww-post" />
            </div>
          </div>
          <div className="ww-answers" key={r}>
            {!asking && [0, 1, 2].map((k) => <span key={k} className="ww-ans ghost" aria-hidden>?</span>)}
            {asking && opts.map((o, k) => {
              const hit = phase === 'won' && o.id === it.id
              return (
                <button key={o.id} type="button" {...tag(o.id === it.id)} className={`ww-ans ${hit ? 'right' : ''} ${wrong.includes(o.id) ? 'wrong' : ''} ${phase === 'won' && !hit ? 'fade' : ''}`} style={{ animationDelay: `${k * 0.08}s` }} onClick={() => choose(o)}>
                  <ThingSvg id={o.art.k === 'prop' ? o.art.id : o.id} />
                  <b>{o.en}</b>
                  <small>{o.sentence}</small>
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(asking ? 'q_weather' : 'e_spin')}>
        {phase === 'won' ? <><E>{it.sentence}</E> Đúng rồi, {it.vi}!</>
          : phase === 'ask' && last ? <>Đó là <E>{last.en}</E>. Bé nhìn trời rồi chọn lại nhé!</>
            : phase === 'ask' ? <><E>What's the weather like?</E> Thời tiết thế nào nhỉ? Chạm vào hình đúng.</>
              : phase === 'spin' ? <>Vòng quay đang quay…</>
                : <><E>Spin the wheel!</E> Bé chạm vào vòng quay nhé!</>}
      </Coach>
    </>
  )
}
