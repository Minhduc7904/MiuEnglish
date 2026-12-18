import { useEffect, useMemo, useRef, useState } from 'react'
import { Thing, THING_BOX, ThingSvg } from '../characters/things'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { how, play, sfx } from '../lib/audio'
import { B, Rig } from '../rig/Rig'
import { type Animator, clamp, ease, lerp } from '../rig/core'
import { drag } from './drag'
import { E, RoundDots, type StepProps, options, reward, shuffle, tag, useAlive, wait } from './shared'

/* "Put the banana on the train!" A little train pulls into the station with one empty wagon per round. The child
   drags the thing Foxy names from the platform into the wagon (a tap works too); the train then rolls one wagon
   further, and when every wagon is loaded it whistles and drives off with the lot.
   The train is one rig: it travels along the rail, its wheels turn exactly as far as it has rolled, and the coupling
   rod of the engine rides on the crank pins of its two big wheels.
   Generic: colour words travel as tinted stars, every other topic as its own picture (food, shapes, toys…). */
const fast = () => import.meta.env.DEV && location.hash.includes('fast')
const ms = (n: number) => (fast() ? n / 5 : n)
const said = (p: Promise<unknown>, min: number, max: number) => Promise.race([Promise.all([p, wait(ms(min))]), wait(ms(max))])

const GAP = 132 // from one wagon to the next
const MID = 200 // where the wagon being loaded stops (the scene is 400 wide)
const RW = 13, RL = 19, CRANK = 10 // wheel radii (wagon, engine) and how far the crank pin sits from the hub
const TRAVEL = 1.7 // seconds from one stop to the next
/** the engine's x when wagon k stands in the middle */
const stopAt = (k: number) => MID + (k + 1) * GAP
const deg = (rad: number) => (rad * 180) / Math.PI

/** what travels for a word, and what Foxy calls it (must match tools/lines.ts) */
export const cargoName = (it: Item) => (it.topic === 'colors' ? `${it.en} star` : it.en)
const Cargo = ({ it }: { it: Item }) => (it.topic === 'colors' ? <Thing id="cstar" color={it.color} /> : it.art.k === 'prop' ? <Thing id={it.art.id} color={it.art.color} /> : null)
const Pic = ({ it, className }: { it: Item; className?: string }) => (it.topic === 'colors' ? <ThingSvg id="cstar" color={it.color} className={className} /> : <Art art={it.art} still className={className} />)
/** words this game can carry */
export const canRide = (i: Item) => !!i.more?.train

const INK = '#27305a'
const Wheel = ({ id, x, r, hub }: { id: string; x: number; r: number; hub: string }) => (
  <B id={id} x={x} y={-r}>
    <circle r={r} fill="#3d466e" stroke={INK} strokeWidth={3.5} />
    <circle r={r * 0.62} fill={hub} stroke={INK} strokeWidth={2.5} />
    {[0, 60, 120].map((a) => <path key={a} d={`M${-r * 0.6} 0 H${r * 0.6}`} stroke={INK} strokeWidth={2.5} strokeLinecap="round" transform={`rotate(${a})`} />)}
    <circle r={r * 0.2} fill="#fff" stroke={INK} strokeWidth={2} />
  </B>
)
const WAGON_TONES = [['#ff7d6e', '#c9483b'], ['#5cc8ff', '#1f8fd6'], ['#ffc83a', '#d99400'], ['#5fd08a', '#1b9a54'], ['#b79bff', '#7654e0'], ['#ff9ad8', '#d94fa8']]
function Wagon({ k, load, fresh }: { k: number; load?: Item; fresh: boolean }) {
  const [f, l] = WAGON_TONES[k % WAGON_TONES.length]
  return (
    <g transform={`translate(${-(k + 1) * GAP} 0)`}>
      {/* coupling to whatever rolls in front */}
      <path d={`M48 -22 H${GAP - 62}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M-52 -66 h104 l-7 44 h-90z" fill="#3a2a22" opacity={0.28} />
      {load && (
        <g className={`train-load ${fresh ? 'fresh' : ''}`}>
          <svg x={-36} y={-108} width={72} height={72} viewBox={THING_BOX} overflow="visible"><Cargo it={load} /></svg>
        </g>
      )}
      <path d="M-54 -64 h108 q4 0 3.4 4 l-6 34 q-1 6 -7 6 h-88 q-6 0 -7 -6 l-6 -34 q-0.600 -4 3.400 -4z" fill={f} stroke={l} strokeWidth={4} strokeLinejoin="round" />
      <path d="M-30 -62 l4 40 M0 -62 v40 M30 -62 l-4 40" stroke={l} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      <path d="M-58 -64 h116" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
      <rect x={-50} y={-24} width={100} height={9} rx={4.5} fill="#55648f" stroke={INK} strokeWidth={3} />
      <Wheel id={`w${k}a`} x={-30} r={RW} hub="#ffd34d" />
      <Wheel id={`w${k}b`} x={30} r={RW} hub="#ffd34d" />
    </g>
  )
}
function Engine() {
  const f = '#3ccf7e', l = '#1b9a54'
  return (
    <g>
      {/* smoke: three puffs that rise from the chimney while the train rolls */}
      {[0, 1, 2].map((i) => <B key={i} id={`puff${i}`} x={34} y={-108}><circle r={9} fill="#fff" stroke="#cfd8ea" strokeWidth={2.5} /></B>)}
      <path d="M26 -72 v-22 h-5 v-9 h26 v9 h-5 v22z" fill="#ff6b5e" stroke="#c23b32" strokeWidth={4} strokeLinejoin="round" />
      <rect x={-58} y={-104} width={50} height={78} rx={9} fill={f} stroke={l} strokeWidth={4} />
      <path d="M-66 -104 q0 -9 9 -9 h48 q9 0 9 9z" fill="#ffd34d" stroke="#d99a00" strokeWidth={4} strokeLinejoin="round" />
      <rect x={-48} y={-92} width={30} height={26} rx={6} fill="#d4f0ff" stroke={l} strokeWidth={3.5} />
      <path d="M-42 -72 q6 -12 18 -14" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      <rect x={-12} y={-76} width={78} height={48} rx={20} fill={f} stroke={l} strokeWidth={4} />
      <path d="M10 -74 v44 M36 -74 v44" stroke={l} strokeWidth={3} opacity={0.7} />
      <path d="M-2 -66 h54" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
      <circle cx={8} cy={-80} r={6.5} fill="#ffd34d" stroke="#d99a00" strokeWidth={3} />
      {/* a friendly face on the smokebox */}
      <circle cx={52} cy={-56} r={3.6} fill={INK} /><path d="M46 -44 q7 6 13 -1" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <circle cx={68} cy={-58} r={7} fill="#fff7c2" stroke="#d99a00" strokeWidth={3} />
      <rect x={-62} y={-32} width={130} height={12} rx={6} fill="#ff6b5e" stroke="#c23b32" strokeWidth={3.5} />
      <path d="M68 -30 l12 22 h-18z" fill="#8a93ad" stroke="#55648f" strokeWidth={3} strokeLinejoin="round" />
      <Wheel id="e0" x={-34} r={RL} hub="#ff8fc0" />
      <Wheel id="e1" x={28} r={RL} hub="#ff8fc0" />
      {/* the coupling rod rides on the two crank pins */}
      <B id="rod" x={-34} y={-RL}>
        <rect x={-5} y={-4} width={72} height={8} rx={4} fill="#c9d2e6" stroke={INK} strokeWidth={2.5} />
        <circle r={4} fill="#ffd34d" stroke={INK} strokeWidth={2} /><circle cx={62} r={4} fill="#ffd34d" stroke={INK} strokeWidth={2} />
      </B>
    </g>
  )
}

export function Train({ items, pool, act, level, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items.filter(canRide)).slice(0, act.n ?? 4), [items, act.n])
  const [r, setR] = useState(0)
  const [loaded, setLoaded] = useState(0) // wagons 0…loaded-1 carry their thing
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const [gone, setGone] = useState(false)
  const turn = useRef(0)
  const alive = useAlive()
  const it = rounds[r]
  const opts = useMemo(() => (it ? options(it, [...pool, ...items].filter((p, i, a) => canRide(p) && a.findIndex((x) => x.id === p.id) === i), level.stars >= 3 ? 3 : 2) : []), [r]) // eslint-disable-line
  const cue = it?.more?.train

  /* the journey: the engine's x eases from where it is to the next stop; everything else follows from x */
  const trip = useRef({ from: -420, to: -420, x: -420, t0: -1, dur: TRAVEL })
  const go = (to: number, dur = TRAVEL) => { trip.current = { from: trip.current.x, to, x: trip.current.x, t0: -1, dur: fast() ? dur / 5 : dur } }
  const animator = useMemo<Animator>(() => (t) => {
    const j = trip.current
    if (j.t0 < 0) j.t0 = t
    const s = clamp((t - j.t0) / j.dur)
    const x = lerp(j.from, j.to, ease.inOut(s))
    j.x = x
    const rolling = s > 0 && s < 1
    const pose: Record<string, { r?: number; x?: number; y?: number; sx?: number; sy?: number; o?: number }> = { train: { x: x + 420 } } // the bone rests off stage, at -420
    // rolling without slipping: a wheel of radius R turns x / R
    for (let k = 0; k < rounds.length; k++) { pose[`w${k}a`] = { r: deg(x / RW) }; pose[`w${k}b`] = { r: deg(x / RW) } }
    const a = x / RL
    pose.e0 = { r: deg(a) }; pose.e1 = { r: deg(a) }
    pose.rod = { x: Math.cos(a) * CRANK, y: Math.sin(a) * CRANK }
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.9 + i / 3) % 1
      pose[`puff${i}`] = { x: -p * 46, y: -p * 44, sx: 0.5 + p * 1.1, sy: 0.5 + p * 1.1, o: rolling ? (1 - p) * 0.9 : 0 }
    }
    return pose
  }, [rounds.length])

  const ask = async (intro = false) => {
    const t = ++turn.current
    await said(play(intro && how('train'), cue), 1200, intro ? 9000 : 4500)
    return alive.current && turn.current === t
  }
  useEffect(() => {
    if (!it) { onDone(); return }
    setWrong([]); setWon(false)
    go(stopAt(r))
    sfx.pop()
    ask(r === 0)
  }, [r]) // eslint-disable-line
  if (!it) return null

  const choose = async (o: Item) => {
    if (won || wrong.includes(o.id)) return
    turn.current++
    if (o.id !== it.id) {
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      await said(play(o.clip.w, cue), 1200, 4500)
      return
    }
    setWon(true); setLoaded(r + 1); sfx.ok()
    reward(it, wrong.length === 0)
    await said(play('e_yes', it.clip.w), 1300, 4000)
    if (!alive.current) return
    if (r + 1 < rounds.length) { setWon(false); setWrong([]); setR(r + 1); return }
    // all aboard: off it goes
    sfx.win(); setGone(true)
    go(stopAt(rounds.length) + 1100, 3.6)
    await said(play('e_allaboard'), 2600, 4200)
    if (alive.current) onDone()
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = opts.find((o) => o.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="move">
        <div className="scene-card wide train-card">
          <div className="train-stage" data-drop="wagon">
            {/* the wagon being loaded always fits: the view is the middle of the scene, the rest shows where there is room */}
            <svg viewBox="70 64 260 206" preserveAspectRatio="xMidYMax meet" overflow="visible" className="train-svg" role="img" aria-label="A train at the station">
              <rect x={-1200} y={-1200} width={2800} height={1500} fill="#bfe8ff" />
              {[-520, -180, 160, 500, 840].map((x) => <ellipse key={x} cx={x} cy={262} rx={250} ry={78} fill="#a5e3a0" />)}
              {[-380, 10, 400, 790].map((x) => <ellipse key={x} cx={x} cy={276} rx={260} ry={52} fill="#86d58a" />)}
              <g fill="#fff" opacity={0.92}>
                <path d="M96 150 a14 14 0 0 1 12 -22 a19 19 0 0 1 36 -2 a15 15 0 0 1 16 24z" />
                <path d="M262 122 a11 11 0 0 1 9 -17 a15 15 0 0 1 28 -2 a12 12 0 0 1 13 19z" />
                <path d="M-150 110 a14 14 0 0 1 12 -22 a19 19 0 0 1 36 -2 a15 15 0 0 1 16 24z" />
                <path d="M520 140 a14 14 0 0 1 12 -22 a19 19 0 0 1 36 -2 a15 15 0 0 1 16 24z" />
              </g>
              {/* the little station */}
              <g transform="translate(292 234)">
                <rect x={-42} y={-58} width={84} height={58} rx={6} fill="#fff1d6" stroke="#d9a45c" strokeWidth={4} />
                <path d="M-54 -56 l54 -30 l54 30z" fill="#ff7d6e" stroke="#c9483b" strokeWidth={4} strokeLinejoin="round" />
                <rect x={-12} y={-34} width={24} height={34} rx={5} fill="#8fd0ff" stroke="#3f8fd0" strokeWidth={3.5} />
                <circle cy={-64} r={7} fill="#fff" stroke="#c9483b" strokeWidth={3} /><path d="M0 -68 v4 h3" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
              </g>
              <rect x={-1200} y={248} width={2800} height={200} fill="#e8c79a" />
              <rect x={-1200} y={248} width={2800} height={6} fill="#c9a06a" />
              {/* the track */}
              {Array.from({ length: 70 }, (_, i) => <rect key={i} x={-740 + i * 27} y={240} width={12} height={9} rx={2} fill="#9a6b3f" />)}
              <rect x={-1200} y={236} width={2800} height={5} rx={2.5} fill="#7d88a6" stroke="#55648f" strokeWidth={1.5} />
              <g transform="translate(0 236)">
                <Rig animator={animator}>
                  <B id="train" x={-420} y={0}>
                    {rounds.map((w, k) => <Wagon key={k} k={k} load={k < loaded ? w : undefined} fresh={k === loaded - 1 && !gone} />)}
                    <Engine />
                  </B>
                </Rig>
              </g>
            </svg>
          </div>
          <button type="button" className="prompt on-stage train-prompt" data-drop="wagon" onClick={() => { if (!won) ask() }}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{gone ? <b>All aboard!</b> : <>Put the <b>{cargoName(it)}</b> on the train!</>}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div className={`train-tray n${opts.length}`} key={r}>
            {opts.map((o, k) => {
              const on = won && o.id === it.id
              const no = wrong.includes(o.id)
              return (
                <button key={o.id} type="button" {...tag(o.id === it.id)} className={`train-item ${on ? 'on right' : ''} ${no ? 'wrong' : ''} ${won && !on ? 'rest' : ''}`} style={{ animationDelay: `${k * 0.08}s` }} onClick={() => choose(o)} aria-label={`Thing ${k + 1}`}
                  {...drag({ part: '.train-pic', off: won || no, onStart: sfx.tap, onDrop: ({ zone }) => { if (zone !== 'wagon') return; choose(o); return o.id === it.id ? 'keep' : undefined } })}>
                  <span className="train-crate" aria-hidden />
                  <Pic it={o} className="train-pic" />
                  {no && <span className="tag">{cargoName(o)}</span>}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => { if (!won) ask(true) }}>
        {gone ? <><E>All aboard!</E> Bye-bye, train!</>
          : won ? <>Yes! The <E>{cargoName(it)}</E> is on the train.</>
            : last ? <>{/s$/.test(last.en) ? 'Those are' : 'That is'} the <E>{cargoName(last)}</E>. Listen again!</>
              : <>Drag the <E>{cargoName(it)}</E> to the train.</>}
      </Coach>
    </>
  )
}
