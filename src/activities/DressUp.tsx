import { useEffect, useMemo, useState } from 'react'
import { ThingSvg } from '../characters/things'
import { Coach, Icon, type Mood } from '../components/ui'
import { WEAR_FOR } from '../content/topics/weather'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { drag } from './drag'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive, wait } from './shared'
import { KID_ROOMY, WX_REACT, WxKid, WxScene, wxMs } from './WeatherWheel'

type Round = { clo: Item; wx?: Item; opts: Item[] }
const HAPPY = ['cheer', 'clap', 'dance', 'jump', 'wave', 'cheer']
const uniq = (a: Item[]) => a.filter((x, i) => a.findIndex((y) => y.id === x.id) === i)
const artId = (i: Item) => (i.art.k === 'prop' ? i.art.id : i.id)

/** Wardrobe: one garment per round; the wrong choices are clothes not worn yet while there are enough of them. */
function wardrobe(items: Item[], pool: Item[], n: number): Round[] {
  const mine = items.filter((i) => i.topic === 'clothes')
  const all = uniq([...mine, ...pool.filter((i) => i.topic === 'clothes')])
  const order = shuffle(mine.length ? mine : all).slice(0, n)
  return order.map((clo, r) => {
    const later = shuffle(order.slice(r + 1)), rest = shuffle(all.filter((c) => c.id !== clo.id && !later.includes(c)))
    return { clo, opts: shuffle([clo, ...[...later, ...rest].slice(0, 2)]) }
  })
}
/** By weather: pairs from WEAR_FOR, new words first, each weather and each garment once while that is possible. */
function byWeather(items: Item[], pool: Item[], n: number): Round[] {
  const all = uniq([...items, ...pool]), find = (id: string) => all.find((i) => i.id === id)
  const fresh = (i: Item) => (items.some((x) => x.id === i.id) ? 1 : 0)
  const clothes = all.filter((i) => i.topic === 'clothes')
  const pairs = shuffle(Object.entries(WEAR_FOR).flatMap(([w, cs]) => cs.map((c) => ({ wx: find(w), clo: find(c) }))).filter((p): p is { wx: Item; clo: Item } => !!p.wx && !!p.clo))
    .sort((a, b) => fresh(b.wx) + fresh(b.clo) - fresh(a.wx) - fresh(a.clo))
  const out: { wx: Item; clo: Item }[] = []
  for (const strict of [2, 1, 0]) for (const p of pairs) {
    if (out.length >= n || out.includes(p)) continue
    if (strict >= 1 && out.some((o) => o.clo.id === p.clo.id)) continue
    if (strict === 2 && out.some((o) => o.wx.id === p.wx.id)) continue
    out.push(p)
  }
  return shuffle(out).map(({ wx, clo }) => {
    const no = clothes.filter((c) => !WEAR_FOR[wx.id].includes(c.id))
    const far = shuffle(no.filter((c) => c.wear !== clo.wear)), near = shuffle(no.filter((c) => c.wear === clo.wear))
    return { wx, clo, opts: shuffle([clo, ...[...far, ...near].slice(0, 2)]) }
  })
}

/* "Put on your hat!" The child taps the right garment in the wardrobe and the companion really wears it (the clothes are
   part of the rig, see Kid.tsx). Plain: the clothes pile up until the kid is fully dressed.
   act.set === 'weather': each round shows a weather first ("It's cold. Put on your coat!") and the kid dresses for it. */
export function DressUp({ items, pool, act, onDone, miss }: StepProps) {
  const weather = act.set === 'weather'
  const rounds = useMemo(() => (weather ? byWeather(items, pool, act.n ?? 5) : wardrobe(items, pool, act.n ?? 6)), [items, pool, act.n, weather])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const [end, setEnd] = useState(false)
  const [move, setMove] = useState({ a: 'idle', k: 0 })
  const alive = useAlive()
  const { clo, wx, opts } = rounds[r]
  const cue = [wx?.clip.s, clo.more?.puton ?? clo.clip.f]
  const say = `Put on your ${clo.en}!`
  const calm = wx ? WX_REACT[wx.id] ?? 'idle' : 'idle'
  const worn = weather ? (won ? [clo.id] : []) : rounds.slice(0, won ? r + 1 : r).map((x) => x.clo.id)
  const roomy = useMemo(() => rounds.some((x) => x.clo.id === 'clo_umbrella'), [rounds])

  useEffect(() => {
    setWrong([]); setWon(false); setMove((m) => ({ a: calm, k: m.k + 1 }))
    play(r === 0 && (weather ? vi('dressup_weather') : vi('dressup')), ...cue)
  }, [r]) // eslint-disable-line

  const choose = async (o: Item) => {
    if (won || wrong.includes(o.id)) return
    if (o.id === clo.id) {
      setWon(true); setMove((m) => ({ a: clo.id === 'clo_umbrella' || worn.includes('clo_umbrella') ? 'cheer' : HAPPY[r % HAPPY.length], k: m.k + 1 })); sfx.pop(); setTimeout(sfx.ok, 120)
      reward(clo, wrong.length === 0)
      await play('e_yes', clo.clip.s ?? clo.clip.w)
      await wait(wxMs(900))
      if (!alive.current) return
      if (r + 1 < rounds.length) return setR(r + 1)
      setEnd(true); setMove((m) => ({ a: 'dance', k: m.k + 1 })); sfx.win()
      await play('e_lookgood')
      await wait(wxMs(1500))
      if (alive.current) onDone()
    } else {
      setWrong((w) => [...w, o.id]); setMove((m) => ({ a: 'oops', k: m.k + 1 })); sfx.bad(); miss()
      await play(o.clip.w, vi('wrong'), ...cue)
      if (alive.current) setMove((m) => (m.a === 'oops' ? { a: calm, k: m.k + 1 } : m))
    }
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = opts.find((o) => o.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="move">
        <div className={`scene-card wide du-card ${weather ? 'by-weather' : 'room'}`}>
          {weather ? <WxScene wx={wx?.id} /> : (
            <div className="du-room" aria-hidden>
              <i className="du-window" /><i className="du-rug" />
            </div>
          )}
          <button type="button" className="prompt on-stage du-prompt" onClick={() => play(...cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{wx && <small>{wx.sentence}</small>}<b>{say}</b></span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} />
          <div className="du-stage" data-drop="kid">
            {wx && <span className="du-sign" key={wx.id}><ThingSvg id={artId(wx)} /><b>{wx.en}</b></span>}
            <WxKid className="du-kid" worn={worn} action={move.a} actionKey={move.k} box={roomy ? KID_ROOMY : '-80 -204 160 216'} />
            {won && <span className="du-sparks" key={r} aria-hidden>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <i key={i} style={{ rotate: `${i * 45}deg` }} />)}</span>}
          </div>
          <div className="du-rail" key={r}>
            {opts.map((o, k) => {
              const hit = won && o.id === clo.id, bad = wrong.includes(o.id)
              return (
                <button key={o.id} type="button" {...tag(o.id === clo.id)} className={`du-opt ${hit ? 'right' : ''} ${bad ? 'wrong' : ''} ${won && !hit ? 'fade' : ''}`} style={{ animationDelay: `${k * 0.08}s` }} onClick={() => choose(o)} aria-label={`Món đồ ${k + 1}`}
                  {...drag({ part: 'svg', off: won || bad, onStart: sfx.tap, onDrop: ({ zone }) => { if (zone === 'kid') choose(o) } })}>
                  <ThingSvg id={artId(o)} />
                  {(hit || bad) && <span className="tag">{o.en}</span>}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(weather ? vi('dressup_weather') : vi('dressup'), ...cue)}>
        {end ? <><E>You look great!</E> Bạn mặc đẹp quá!</>
          : won ? <>Đúng rồi: <E>{clo.en}</E> là {clo.vi}. Đẹp quá!</>
            : last ? <>Đó là <E>{last.en}</E>. Bé nghe lại rồi chọn nhé!</>
              : wx ? <><E>{wx.sentence}</E> {wx.vi[0].toUpperCase() + wx.vi.slice(1)} rồi. <E>{say}</E> Bé kéo món đồ đúng lên người bạn nhé.</>
                : <>Nghe kỹ nhé: <E>{say}</E> Bé kéo món đồ đúng lên người bạn để mặc nhé.</>}
      </Coach>
    </>
  )
}
