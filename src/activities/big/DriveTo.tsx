import { useEffect, useMemo, useRef, useState } from 'react'
import { CHARS } from '../../characters'
import { Thing, ThingSvg } from '../../characters/things'
import { Coach, Icon, type Mood } from '../../components/ui'
import { JOB_KIT, RIDES } from '../../content/big/jobs'
import { item } from '../../content/islands'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { Rig } from '../../rig/Rig'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive } from '../shared'
import { ms, said } from '../stock'

/* Drive there. A little town from above: four roads lead from the middle to the fire station, the airport, the farm
   and the hospital, and the firefighter, the pilot, the farmer and the nurse wait there. The voice says "The firefighter
   needs the fire truck!". The child first picks the right ride in the garage (only heard), then DRAGS it along a road
   to the person who needs it; the wheels turn while it moves. A tap on a place drives there too.
   A wrong place: "Who, me? Not me!", and the ride rolls back to the middle. */
type Phase = 'pick' | 'drive' | 'won'
type P2 = [number, number]
const HUB: P2 = [200, 208], N = 40, CAR = 0.62
/* corners: top left, top right, bottom left, bottom right; each road is a curve hub → control → end */
const SPOT: { end: P2; ctl: P2; place: P2; who: P2 }[] = [
  { end: [96, 150], ctl: [188, 132], place: [62, 86], who: [142, 116] },
  { end: [304, 150], ctl: [212, 132], place: [338, 86], who: [258, 116] },
  { end: [96, 296], ctl: [188, 300], place: [62, 346], who: [142, 392] },
  { end: [304, 296], ctl: [212, 300], place: [338, 346], who: [258, 392] },
]
const curve = (s: (typeof SPOT)[number], t: number): P2 => [(1 - t) ** 2 * HUB[0] + 2 * t * (1 - t) * s.ctl[0] + t * t * s.end[0], (1 - t) ** 2 * HUB[1] + 2 * t * (1 - t) * s.ctl[1] + t * t * s.end[1]]
const ROAD = SPOT.map((s) => Array.from({ length: N + 1 }, (_, i) => curve(s, i / N)))
const D = SPOT.map((s) => `M${HUB[0]} ${HUB[1]} Q${s.ctl[0]} ${s.ctl[1]} ${s.end[0]} ${s.end[1]}`)

export default function DriveTo({ items, act, onDone, miss }: StepProps) {
  /* where each ride is needed stays the same for the whole game, like a real town */
  const town = useMemo(() => shuffle(Object.keys(RIDES)).map((id) => ({ ride: item(id), job: item(RIDES[id].job), place: RIDES[id].place })), [])
  const rounds = useMemo(() => {
    const mine = shuffle(items.filter((i) => RIDES[i.id]))
    const all = mine.length >= 2 ? mine : shuffle(town.map((t) => t.ride))
    return Array.from({ length: Math.min(act.n ?? 4, 8) }, (_, k) => all[k % all.length])
  }, [items, act.n, town])
  const garage = useMemo(() => shuffle(town.map((t) => t.ride)), [town])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<Phase>('pick')
  const [wrong, setWrong] = useState<string[]>([])
  const [lost, setLost] = useState(false)
  const [going, setGoing] = useState(false)
  const [no, setNo] = useState({ at: -1, k: 0 })
  const ph = useRef<Phase>('pick')
  const svg = useRef<SVGSVGElement>(null)
  const car = useRef<SVGGElement>(null)
  const pos = useRef({ road: 0, i: 0 })
  const held = useRef(false)
  const busy = useRef(false)
  const anim = useRef(0)
  const turn = useRef(0)
  const alive = useAlive()
  const ride = rounds[r]
  const goal = town.findIndex((t) => t.ride.id === ride.id)
  const job = town[goal].job
  const key = ride.id.slice(5)
  const go = (p: Phase) => { ph.current = p; setPhase(p) }

  const put = () => {
    const { road, i } = pos.current
    const a = ROAD[road][Math.floor(i)], b = ROAD[road][Math.min(N, Math.floor(i) + 1)], f = i - Math.floor(i)
    const left = road % 2 === 0
    car.current?.setAttribute('transform', `translate(${(a[0] + (b[0] - a[0]) * f).toFixed(1)} ${(a[1] + (b[1] - a[1]) * f - 6).toFixed(1)}) scale(${left ? -CAR : CAR} ${CAR})`)
  }
  useEffect(() => {
    turn.current++
    cancelAnimationFrame(anim.current)
    pos.current = { road: goal, i: 0 }; held.current = false; busy.current = false
    setWrong([]); setLost(false); setGoing(false); go('pick'); sfx.pop()
    play(r === 0 && how('driveTo'), `jb_need_${key}`)
    return () => cancelAnimationFrame(anim.current)
  }, [r]) // eslint-disable-line

  const pick = (o: Item) => {
    if (ph.current !== 'pick' || wrong.includes(o.id)) return
    if (o.id !== ride.id) {
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      play(o.clip.w, how('wrong'), `jb_need_${key}`)
      return
    }
    go('drive'); sfx.ok()
    play(`jb_drive_${key}`)
    requestAnimationFrame(put)
  }

  /** roll by itself along a road to sample `to`, then call `then` */
  const roll = (road: number, to: number, time: number, then: () => void) => {
    busy.current = true; setGoing(true)
    pos.current.road = road
    const from = pos.current.i, t0 = performance.now(), T = ms(time)
    const tick = (t: number) => {
      const f = Math.min(1, (t - t0) / T), e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2
      pos.current.i = from + (to - from) * e; put()
      if (f < 1) anim.current = requestAnimationFrame(tick)
      else { busy.current = false; setGoing(false); then() }
    }
    anim.current = requestAnimationFrame(tick)
  }
  const arrive = async (road: number) => {
    if (ph.current !== 'drive') return
    held.current = false; setGoing(false)
    const t = ++turn.current
    if (road !== goal) {
      busy.current = true
      setLost(true); setNo((n) => ({ at: road, k: n.k + 1 })); sfx.bad(); miss()
      play('jb_notme', `jb_drive_${key}`)
      await new Promise((res) => setTimeout(res, ms(450)))
      if (!alive.current || turn.current !== t) return
      roll(road, 0, 550, () => setNo((n) => ({ at: -1, k: n.k })))
      return
    }
    reward(ride, wrong.length === 0 && !lost)
    go('won'); sfx.win()
    await said(play('e_yes', ride.clip.s), 1300, 3000)
    if (!alive.current || turn.current !== t) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }

  /* dragging: the ride stays on the road and follows the finger along it */
  const at = (e: React.PointerEvent): P2 => {
    const m = svg.current!.getScreenCTM()!.inverse()
    return [e.clientX * m.a + e.clientY * m.c + m.e, e.clientX * m.b + e.clientY * m.d + m.f]
  }
  const down = (e: React.PointerEvent) => {
    if (ph.current !== 'drive' || busy.current) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    held.current = true; setGoing(true); sfx.tap()
  }
  const drive = (e: React.PointerEvent) => {
    if (!held.current || busy.current || ph.current !== 'drive') return
    const [x, y] = at(e), cur = pos.current
    const roads = cur.i < 9 ? [0, 1, 2, 3] : [cur.road]
    let best = { d: 78, road: cur.road, i: cur.i }
    for (const road of roads) {
      const lo = road === cur.road ? Math.max(0, Math.floor(cur.i) - 5) : 0, hi = Math.min(N, Math.floor(cur.i) + 6)
      for (let i = lo; i <= hi; i++) { const d = Math.hypot(ROAD[road][i][0] - x, ROAD[road][i][1] - y); if (d < best.d) best = { d, road, i } }
    }
    if (best.road === cur.road && best.i === cur.i) return
    pos.current = { road: best.road, i: best.i }; put()
    if (best.i >= N) arrive(best.road)
  }
  const up = () => { if (held.current) { held.current = false; setGoing(false) } }
  const tapPlace = (road: number) => { if (ph.current === 'drive' && !busy.current && !held.current) { if (pos.current.road !== road) pos.current.i = 0; roll(road, N, 800, () => arrive(road)) } }

  const peek = wrong.length > 0
  const mood: Mood = phase === 'won' ? 'cheer' : (peek && phase === 'pick') || (lost && phase === 'drive') ? 'oops' : 'idle'
  const last = garage.find((o) => o.id === wrong[wrong.length - 1])
  const say = () => play(phase === 'pick' ? `jb_need_${key}` : `jb_drive_${key}`)

  return (
    <>
      <div className="move">
        <div className={`scene-card wide dr-card ph-${phase}`}>
          <button type="button" className="prompt on-stage dr-prompt" onClick={say}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'won' ? <>Here is the <b>{ride.en}</b>!</>
              : phase === 'drive' ? (lost ? <>{RIDES[ride.id].verb} to the <b>{job.en}</b>!</> : <>Listen! <b>Who needs it?</b></>)
                : peek ? <>The {job.en} needs the <b>{ride.en}</b>!</> : <>Listen! <b>Who needs what?</b></>}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={phase === 'won'} onStage />
          <div className="dr-map">
            <svg ref={svg} viewBox="0 22 400 396" className="dr-svg" role="img" aria-label="The town" onPointerMove={drive} onPointerUp={up} onPointerCancel={up}>
              {[[36, 222, 1], [364, 214, 0.9], [200, 60, 0.8], [204, 384, 0.9], [150, 232, 0.6], [262, 190, 0.6]].map(([x, y, s]) => (
                <g key={`${x}`} transform={`translate(${x} ${y}) scale(${s})`}><rect x={-3} y={0} width={6} height={12} rx={2} fill="#8a5a2c" /><circle cy={-8} r={15} fill="#4fb54b" stroke="#2f8f37" strokeWidth={3} /><circle cx={-5} cy={-13} r={4} fill="#fff" opacity={0.25} /></g>
              ))}
              {D.map((d, k) => (
                <g key={k} className={`dr-road ${phase === 'drive' && lost && k === goal ? 'hint' : ''}`}>
                  <path d={d} fill="none" stroke="#6f7890" strokeWidth={48} strokeLinecap="round" />
                  <path d={d} fill="none" stroke="#8d96ad" strokeWidth={40} strokeLinecap="round" />
                  <path d={d} data-road={k} {...(phase === 'drive' ? tag(k === goal) : {})} className="dr-line" fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="12 12" />
                </g>
              ))}
              <circle cx={HUB[0]} cy={HUB[1]} r={34} fill="#8d96ad" stroke="#6f7890" strokeWidth={4} />
              <circle cx={HUB[0]} cy={HUB[1]} r={13} fill="#5fc86a" stroke="#fff" strokeWidth={4} />
              {town.map((t, k) => {
                const s = SPOT[k], d = CHARS[JOB_KIT[t.job.id].who]
                const a = phase === 'won' && k === goal ? 'cheer' : no.at === k ? 'shake' : phase === 'drive' && k === goal && !going ? 'wave' : 'idle'
                return (
                  <g key={t.ride.id} className={`dr-place ${phase === 'won' && k === goal ? 'won' : ''}`} data-place={k} onClick={() => tapPlace(k)}>
                    <rect x={k % 2 ? 236 : 8} y={k < 2 ? 30 : 296} width={156} height={k < 2 ? 106 : 112} fill="transparent" />
                    <g transform={`translate(${s.place[0]} ${s.place[1]}) scale(0.92)`}><Thing id={t.place} /></g>
                    <g transform={`translate(${s.who[0]} ${s.who[1]}) scale(0.4)`}><Rig key={`${k}${no.k}`} animator={d.animate} action={a}><d.Art /></Rig></g>
                    {((lost && phase === 'drive' && k === goal) || (phase === 'won' && k === goal) || no.at === k) && (
                      <g transform={`translate(${s.who[0]} ${s.who[1] + 9})`}><rect x={-44} y={-10} width={88} height={20} rx={10} fill="#fff" stroke="#c3d2e6" strokeWidth={2} /><text y={5} fontSize={13} fontWeight={800} textAnchor="middle" fill="#27305a" fontFamily="'Baloo 2', sans-serif">{t.job.en}</text></g>
                    )}
                  </g>
                )
              })}
              {phase !== 'pick' && (
                <g ref={car} className={`dr-car ${going ? 'jb-go' : ''} ${phase === 'drive' && !going ? 'ready' : ''}`} transform={`translate(${HUB[0]} ${HUB[1] - 6}) scale(${goal % 2 === 0 ? -CAR : CAR} ${CAR})`} onPointerDown={down}>
                  <circle r={62} fill="transparent" />
                  <g className="dr-bob"><Thing id={ride.id} /></g>
                </g>
              )}
            </svg>
          </div>
          <div className="dr-garage">
            {garage.map((o, k) => {
              const bad = wrong.includes(o.id), out = phase !== 'pick' && o.id === ride.id
              return (
                <button key={o.id} type="button" {...(phase === 'pick' ? tag(o.id === ride.id) : {})} className={`dr-ride ${bad ? 'wrong' : ''} ${out ? 'out' : ''} ${phase !== 'pick' && !out ? 'rest' : ''}`} aria-label={`Ride ${k + 1}`} onClick={() => pick(o)}>
                  <ThingSvg id={o.id} />
                  {bad && <span className="tag">{o.en}</span>}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how('driveTo'), phase === 'pick' ? `jb_need_${key}` : `jb_drive_${key}`)}>
        {phase === 'won' ? <>Yes! <E>{ride.sentence}</E></>
          : phase === 'drive' ? (lost ? <>Not there. {RIDES[ride.id].verb} the {ride.en} to the <E>{job.en}</E>!</> : <>Good! Now <E>drag</E> the {ride.en} along the road. Who needs it?</>)
            : last ? <>That is the <E>{last.en}</E>. Find the <E>{ride.en}</E>!</>
              : <><E>Listen!</E> Tap the right one in the garage.</>}
      </Coach>
    </>
  )
}
