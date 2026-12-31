import { useEffect, useMemo, useRef, useState } from 'react'
import { type AnimalId, CHARS } from '../../characters'
import { type JobId, Person } from '../../characters/people'
import { Thing, ThingSvg } from '../../characters/things'
import { useKid } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import { HELP, JOB_IDS, JOB_KIT } from '../../content/big/jobs'
import { item } from '../../content/islands'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { Rig } from '../../rig/Rig'
import { drag } from '../drag'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive } from '../shared'
import { said } from '../stock'

/* Who can help? A little scene shows a problem (a fire, a sick teddy, a hungry cow…). The voice names the helper:
   "Who can help? The firefighter!" and the child taps that person among three (no names on screen before a wrong try).
   The helper walks into the scene and the child helps with one gesture: HOLD to spray the water or to fly the plane,
   or DRAG the hay to the cow, the bandage to the knee… (a tap on the thing works too). */
type Phase = 'ask' | 'help' | 'won'
const Fig = ({ id, x, y, s, a }: { id: AnimalId; x: number; y: number; s: number; a: string }) => {
  const d = CHARS[id]
  return <g transform={`translate(${x} ${y}) scale(${s})`}><Rig key={id} animator={d.animate} action={a}><d.Art /></Rig></g>
}
const At = ({ id, x, y, s, cls }: { id: string; x: number; y: number; s: number; cls?: string }) => <g transform={`translate(${x} ${y}) scale(${s})`}><g className={cls}><Thing id={id} /></g></g>
const flame = (x: number, y: number, s: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="wh-flame">
      <path d="M0 0 C-26 -16 -12 -36 -6 -58 C8 -40 28 -26 0 0Z" fill="#ff7a2e" stroke="#c9401a" strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M0 -3 C-12 -12 -6 -22 -2 -34 C5 -24 14 -14 0 -3Z" fill="#ffd34d" />
    </g>
  </g>
)
const heart = (x: number, y: number, s: number) => <path key={x} className="wh-heart" transform={`translate(${x} ${y}) scale(${s})`} d="M0 8 c-16 -11 -10 -21 0 -13 c10 -8 16 2 0 13z" fill="#ff6f8f" stroke="#c2334f" strokeWidth={2.4} />
const what = (x: number, y: number) => <text x={x} y={y} className="wh-what" fontSize={34} fontWeight={800} textAnchor="middle" fill="#ff8a2a" stroke="#fff" strokeWidth={5} paintOrder="stroke" fontFamily="'Baloo 2', sans-serif">?</text>

/** the problem, drawn in a box 400 × 250 with the ground at y = 218; k = how far the holding has got (0…1) */
function Scene({ job, won, k, spray, kid }: { job: JobId; won: boolean; k: number; spray: boolean; kid: AnimalId }) {
  switch (job) {
    case 'firefighter': return (
      <>
        <path d="M205 124 L275 68 L345 124Z" fill="#c9573f" stroke="#8f2a20" strokeWidth={4} strokeLinejoin="round" />
        <rect x={217} y={122} width={116} height={96} fill="#ffe1b8" stroke="#b97a4a" strokeWidth={4} />
        <rect x={262} y={166} width={28} height={52} rx={4} fill="#b9743a" stroke="#7a4520" strokeWidth={3.5} />
        <rect x={228} y={138} width={26} height={24} rx={3} fill="#cfeeff" stroke="#b97a4a" strokeWidth={3.5} /><rect x={298} y={138} width={26} height={24} rx={3} fill="#cfeeff" stroke="#b97a4a" strokeWidth={3.5} />
        <g transform="translate(275 100)"><g style={{ transform: `scale(${Math.max(0, 1 - k)})` }}>{flame(-44, 34, 0.8)}{flame(0, -18, 1.25)}{flame(44, 30, 0.9)}{flame(-18, 62, 0.7)}</g></g>
        {spray && <path className="wh-water" d="M118 132 Q200 30 270 84" fill="none" stroke="#58b8ff" strokeWidth={10} strokeLinecap="round" strokeDasharray="3 16" />}
        {won && <>{[[240, 96], [275, 70], [310, 98]].map(([x, y]) => <circle key={x} className="wh-puff" cx={x} cy={y} r={13} fill="#fff" opacity={0.85} />)}</>}
      </>
    )
    case 'doctor': return (
      <>
        <rect x={196} y={96} width={18} height={122} rx={7} fill="#b9743a" stroke="#7a4520" strokeWidth={3.5} />
        <rect x={204} y={160} width={150} height={44} rx={10} fill="#fff" stroke="#9aa5b8" strokeWidth={3.5} />
        <rect x={214} y={132} width={56} height={34} rx={14} fill="#fff7e3" stroke="#c99a3a" strokeWidth={3.5} />
        <At id="jb_teddy" x={258} y={136} s={0.78} cls={won ? 'wh-happy' : 'wh-sick'} />
        <path d="M236 162 H354 V204 Q354 212 346 212 H236Z" fill="#8cc8ff" stroke="#4a8fd8" strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M236 174 H354" stroke="#fff" strokeWidth={5} opacity={0.7} />
        <rect x={344} y={196} width={12} height={22} rx={4} fill="#b9743a" stroke="#7a4520" strokeWidth={3.5} />
        {won ? <>{heart(300, 110, 1)}{heart(326, 86, 0.7)}{heart(232, 92, 0.8)}</> : (
          <>
            <circle cx={244} cy={131} r={5.5} fill="#ff6b5e" opacity={0.7} /><circle cx={272} cy={131} r={5.5} fill="#ff6b5e" opacity={0.7} />
            <At id="jb_thermo" x={280} y={118} s={0.34} />
            {what(318, 112)}
          </>
        )}
      </>
    )
    case 'farmer': return (
      <>
        <path d="M-800 176 H1200 M-800 196 H1200" stroke="#d9a05a" strokeWidth={6} /><path d="M-170 164 V218 M-70 164 V218 M30 164 V218 M130 164 V218 M370 164 V218 M470 164 V218 M570 164 V218" stroke="#b9743a" strokeWidth={8} strokeLinecap="round" />
        <Fig id="cow" x={292} y={218} s={0.6} a={won ? 'cheer' : 'talk'} />
        <path d="M158 190 H222 L214 218 H166Z" fill="#b9743a" stroke="#7a4520" strokeWidth={4} strokeLinejoin="round" />
        {won ? <At id="jb_hay" x={190} y={178} s={0.56} cls="wh-drop" /> : what(190, 176)}
      </>
    )
    case 'teacher': return (
      <>
        <rect x={196} y={52} width={156} height={88} rx={8} fill="#2f6b4f" stroke="#8a5a2c" strokeWidth={7} />
        {won
          ? <text x={274} y={112} className="wh-chalk" fontSize={44} fontWeight={800} textAnchor="middle" fill="#fff" fontFamily="'Baloo 2', sans-serif">A B C</text>
          : what(274, 112)}
        <Fig id="boy" x={238} y={218} s={0.5} a={won ? 'clap' : 'idle'} />
        <Fig id="girl" x={318} y={218} s={0.5} a={won ? 'cheer' : 'idle'} />
      </>
    )
    case 'pilot': return (
      <>
        <rect x={-800} y={196} width={2000} height={22} fill="#8a93a8" /><path d="M-790 207 H1200" stroke="#fff" strokeWidth={4} strokeDasharray="22 18" />
        <g className={won ? 'wh-flyoff' : ''}>
          <g transform={`translate(${244 + k * 70} ${172 - k * 104}) rotate(${-20 * k}) scale(1.2)`} className={k > 0 ? 'jb-go' : ''}><Thing id="ride_plane" /></g>
        </g>
        {!won && k === 0 && what(246, 124)}
      </>
    )
    case 'police': return (
      <>
        <path d="M150 218 q6 -34 34 -30 q10 -22 34 -8 q24 -6 24 38z" fill="#5fc86a" stroke="#2f8f37" strokeWidth={4} strokeLinejoin="round" />
        <Fig id="girl" x={306} y={218} s={0.6} a={won ? 'cheer' : 'feel:sad'} />
        {won ? <>{<At id="jb_kitten" x={236} y={188} s={0.6} cls="wh-drop" />}{heart(270, 120, 0.9)}</> : what(196, 176)}
      </>
    )
    case 'chef': return (
      <>
        <rect x={176} y={166} width={96} height={12} rx={5} fill="#d9a05a" stroke="#7a4520" strokeWidth={3.5} />
        <path d="M190 178 V218 M258 178 V218" stroke="#7a4520" strokeWidth={8} strokeLinecap="round" />
        <Fig id="boy" x={316} y={218} s={0.6} a={won ? 'cheer' : 'feel:hungry'} />
        {won ? <At id="jb_soup" x={224} y={146} s={0.52} cls="wh-drop" /> : <><ellipse cx={224} cy={162} rx={30} ry={7} fill="#fff" stroke="#9aa5b8" strokeWidth={3.5} />{what(224, 146)}</>}
      </>
    )
    default: return (
      <>
        <path d="M176 218 q4 -26 26 -24 q20 -2 24 24z" fill="#5fc86a" stroke="#2f8f37" strokeWidth={4} strokeLinejoin="round" />
        <Fig id={kid} x={290} y={218} s={0.8} a={won ? 'clap' : 'feel:sad'} />
        {won
          ? <At id="jb_bandage" x={280.4} y={200} s={0.24} cls="wh-drop" />
          : <g transform="translate(280.4 200)"><g className="wh-ouch"><circle r={9} fill="#ff5a4a" stroke="#fff" strokeWidth={2} /><path d="M-4.5 -3.5 l9 7 M-4.5 3.5 l9 -7" stroke="#8f1d14" strokeWidth={2.6} strokeLinecap="round" /></g>{what(246, 176)}</g>}
      </>
    )
  }
}
const SKY: Record<JobId, string> = { firefighter: 'out', doctor: 'room', farmer: 'out', teacher: 'room', pilot: 'out', police: 'out', chef: 'room', nurse: 'out' }

export default function WhoHelps({ items, pool, act, level, onDone, miss }: StepProps) {
  const rounds = useMemo(() => {
    const mine = items.filter((i) => JOB_KIT[i.id])
    const all = mine.length >= 3 ? mine : JOB_IDS.map(item)
    const fresh = (i: Item) => (level.newItems.includes(i.id) ? 0 : 1)
    const order = shuffle(all).sort((a, b) => fresh(a) - fresh(b)).slice(0, act.n ?? 5)
    return shuffle(order).map((job) => ({ job, opts: shuffle([job, ...shuffle(all.filter((o) => o.id !== job.id)).slice(0, 2)]) }))
  }, [items, pool, act.n, level]) // eslint-disable-line
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<Phase>('ask')
  const [wrong, setWrong] = useState<string[]>([])
  const [k, setK] = useState(0)
  const [spray, setSpray] = useState(false)
  const [shook, setShook] = useState({ id: '', k: 0 })
  const ph = useRef<Phase>('ask')
  const kk = useRef(0)
  const timer = useRef(0)
  const turn = useRef(0)
  const kid = useKid()
  const alive = useAlive()
  const { job, opts } = rounds[r]
  const who = JOB_KIT[job.id].who
  const help = HELP[who]
  const go = (p: Phase) => { ph.current = p; setPhase(p) }
  const ask = () => play(`jb_help_${who}`)

  useEffect(() => {
    turn.current++
    kk.current = 0
    setWrong([]); setK(0); setSpray(false); go('ask'); sfx.pop()
    play(r === 0 && how('whoHelps'), `jb_help_${who}`)
    return () => clearInterval(timer.current)
  }, [r]) // eslint-disable-line

  const choose = (o: Item) => {
    if (ph.current !== 'ask' || wrong.includes(o.id)) return
    if (o.id !== job.id) {
      setWrong((w) => [...w, o.id]); setShook((s) => ({ id: o.id, k: s.k + 1 })); sfx.bad(); miss()
      play(o.clip.w, how('wrong'), `jb_help_${who}`)
      return
    }
    reward(job, wrong.length === 0)
    go('help'); sfx.ok()
    play(`jb_do_${who}`)
  }
  const solved = async () => {
    if (ph.current !== 'help') return
    const t = ++turn.current
    clearInterval(timer.current); setSpray(false)
    go('won'); sfx.win()
    await said(play(`jb_thanks_${who}`), 1300, 2800)
    if (!alive.current || turn.current !== t) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }
  const add = (d: number) => {
    kk.current = Math.min(1, kk.current + d); setK(kk.current)
    if (kk.current >= 1) solved()
  }
  /* holding: the water sprays (the plane climbs) for as long as the finger stays down; a short tap moves it on a little too */
  const down = (e: React.PointerEvent) => {
    if (ph.current !== 'help' || help.kind !== 'hold') return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    clearInterval(timer.current)
    setSpray(true); sfx.tap(); add(0.12)
    timer.current = window.setInterval(() => add(0.04), 50)
  }
  const up = () => { clearInterval(timer.current); setSpray(false) }

  const peek = wrong.length > 0
  const mood: Mood = phase === 'won' ? 'cheer' : peek && phase === 'ask' ? 'oops' : 'idle'
  const last = opts.find((o) => o.id === wrong[wrong.length - 1])

  return (
    <>
      <div className="move">
        <div className={`scene-card wide wh-card ph-${phase} sky-${SKY[who]}`}>
          <div className="wh-stage" data-drop="scene" onPointerDown={down} onPointerUp={up} onPointerCancel={up}>
            <svg viewBox="38 50 324 200" preserveAspectRatio="xMidYMax meet" className="wh-svg" role="img" aria-label={help.problem}>
              <rect x={-800} y={218} width={2000} height={60} className="wh-ground" />
              <rect x={-800} y={218} width={2000} height={5} fill="#fff" opacity={0.3} />
              <Scene job={who} won={phase === 'won'} k={k} spray={spray} kid={kid} />
              {phase !== 'ask' && (
                <g className="wh-helper" key={r}>
                  <Fig id={who} x={84} y={218} s={0.66} a={phase === 'won' ? 'cheer' : spray ? 'talk' : 'wave'} />
                </g>
              )}
            </svg>
          </div>
          <button type="button" className="prompt on-stage wh-prompt" onClick={() => (phase === 'help' ? play(`jb_do_${who}`) : ask())}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'won' ? <>Thank you, <b>{job.en}</b>!</> : phase === 'help' ? <b>{help.todo}</b> : peek ? <>The <b>{job.en}</b> can help!</> : <>Listen! <b>Who can help?</b></>}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={phase === 'won'} onStage />
          <div className="wh-row" key={`${r}${phase === 'ask' ? 'a' : 'h'}`}>
            {phase === 'ask' ? opts.map((o, i) => {
              const bad = wrong.includes(o.id)
              return (
                <button key={o.id} type="button" {...tag(o.id === job.id)} className={`wh-who ${bad ? 'wrong' : ''}`} style={{ animationDelay: `${i * 0.06}s` }} aria-label={`Helper ${i + 1}`} onClick={() => choose(o)}>
                  <Person id={JOB_KIT[o.id].who} action={shook.id === o.id && bad ? 'shake' : 'idle'} actionKey={shook.k} className="wh-fig" />
                  {bad && <span className="tag">{o.en}</span>}
                </button>
              )
            }) : phase === 'won' ? (
              <span className="wh-thanks"><Icon name="sparkle" size={34} /> Thank you!</span>
            ) : help.kind === 'hold' ? (
              <button type="button" className={`wh-tool hold ${spray ? 'down' : ''}`} {...(phase === 'help' ? tag(true) : {})} data-hold="" aria-label="Hold"
                onPointerDown={down} onPointerUp={up} onPointerCancel={up} onPointerLeave={up} onContextMenu={(e) => e.preventDefault()}>
                <svg className="wh-ring" viewBox="-50 -50 100 100" aria-hidden><circle r={45} fill="none" stroke="#fff" strokeWidth={8} opacity={0.6} /><circle r={45} fill="none" stroke="#37cf7b" strokeWidth={8} strokeLinecap="round" pathLength={100} strokeDasharray={`${k * 100} 100`} transform="rotate(-90)" /></svg>
                <ThingSvg id={help.tool} />
                <b>Hold!</b>
              </button>
            ) : (
              <button type="button" className="wh-tool" {...(phase === 'help' ? tag(true) : {})} aria-label="Help" onClick={solved}
                {...drag({ part: 'svg', off: phase !== 'help', onStart: sfx.tap, onDrop: ({ zone }) => { if (zone === 'scene') { solved(); return 'keep' } } })}>
                <ThingSvg id={help.tool} />
                <b>Drag!</b>
              </button>
            )}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(phase === 'help' ? `jb_do_${who}` : how('whoHelps'), phase === 'ask' && `jb_help_${who}`)}>
        {phase === 'won' ? <><E>Thank you, {job.en}!</E></>
          : phase === 'help' ? <>The {job.en} is here! <E>{help.todo}</E></>
            : last ? <>That is the <E>{last.en}</E>. The <E>{job.en}</E> can help!</>
              : <>{help.problem} <E>Listen:</E> who can help? Tap the right helper.</>}
      </Coach>
    </>
  )
}
