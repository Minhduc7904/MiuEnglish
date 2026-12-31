import { useEffect, useMemo, useRef, useState } from 'react'
import { Animal, type AnimalId } from '../../characters'
import { Art } from '../../components/Art'
import { Coach, Icon, type Mood } from '../../components/ui'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { drag } from '../drag'
import { E, type StepProps, RoundDots, mark, pick as any1, reward, shuffle, tag, useAlive, wait } from '../shared'
import { ms, said } from '../stock'

/* Bake a cake: the voice calls what to do ("Mix!", "Roll!", "Pat!", "Bake!"). The four tools lie on the table; the child
   picks the one for the word (no hint before a wrong try) and then really does it: stirs round and round in the bowl,
   swipes the rolling pin left and right, pats the dough, and slides the tray into the oven. Taps work for all of them. */
type Kind = 'mix' | 'roll' | 'pat' | 'bake'
type Phase = 'pick' | 'do' | 'ok' | 'oven' | 'done'
const kindOf = (i: Item) => i.id.replace(/^cook_/, '') as Kind
const CHEFS: AnimalId[] = ['bear', 'rabbit', 'cat', 'pig', 'monkey', 'dog']
const DO: Record<Kind, string> = { mix: 'Stir round and round!', roll: 'Roll left and right!', pat: 'Pat, pat, pat!', bake: 'Put it in the oven!' }
const wood = { stroke: '#9a6130', strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

export default function BakeCake({ items, onDone, miss }: StepProps) {
  /* mix first, bake last; roll and pat in either order */
  const steps = useMemo(() => {
    const by = (k: Kind) => items.find((i) => kindOf(i) === k)
    const mid = shuffle([by('roll'), by('pat')])
    const all = [by('mix'), ...mid, by('bake')].filter(Boolean) as Item[]
    return all.length ? all : items.slice(0, 4)
  }, [items])
  const tools = useMemo(() => shuffle(items.filter((i) => ['mix', 'roll', 'pat', 'bake'].includes(kindOf(i)))), [items])
  const chef = useMemo(() => any1(CHEFS), [])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<Phase>('pick')
  const [prog, setProg] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [ang, setAng] = useState(-40)
  const [px, setPx] = useState(0)
  const [pats, setPats] = useState<[number, number][]>([])
  const st = useRef({ phase: 'pick' as Phase, prog: 0, down: false, x: 0, y: 0, a: 0, spin: -40 })
  const svg = useRef<SVGSVGElement>(null)
  const alive = useAlive()
  const it = steps[r]
  const kind = kindOf(it)
  const prev = r > 0 ? kindOf(steps[r - 1]) : null
  const go = (p: Phase) => { st.current.phase = p; setPhase(p) }

  useEffect(() => {
    st.current = { ...st.current, phase: 'pick', prog: 0, down: false }
    setPhase('pick'); setProg(0); setWrong([]); setPats([])
    play(r === 0 && how('bakeCake'), it.clip.f)
  }, [r]) // eslint-disable-line

  const choose = (o: Item) => {
    if (phase !== 'pick') return
    if (o.id !== it.id) {
      if (wrong.includes(o.id)) return
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      play(o.clip.w, how('wrong'), it.clip.f)
      return
    }
    reward(it, wrong.length === 0)
    sfx.ok(); go('do'); setPx(0)
    play(it.clip.w, how(`bk_${kind}`))
  }
  const add = (d: number) => {
    const s = st.current
    if (s.phase !== 'do' || kind === 'bake') return
    s.prog = Math.min(1, s.prog + d)
    setProg(s.prog)
    if (s.prog >= 1) finish()
  }
  const finish = async () => {
    go('ok'); sfx.win()
    play(it.clip.s ?? it.clip.w)
    await wait(ms(650)); if (!alive.current) return
    go('pick'); setProg(0); setR(r + 1)
  }
  const bake = async () => {
    if (st.current.phase !== 'do' || kind !== 'bake') return false
    go('oven'); sfx.tap()
    const voice = play(it.clip.s ?? it.clip.w)
    for (let k = 0; k < 3; k++) { await wait(ms(330)); if (!alive.current) return true; sfx.tick(k) }
    await said(voice, 0, 400); if (!alive.current) return true
    go('done'); sfx.star(); setTimeout(sfx.win, 200)
    await said(play('bk_ding', 'pal_yum'), 1500, 3400)
    if (alive.current) onDone()
    return true
  }
  /* the gestures, in the units of the drawing (300 × 200, centre 0,0) */
  const at = (e: React.PointerEvent) => {
    const m = svg.current?.getScreenCTM()
    if (!m) return { x: 0, y: 0 }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return { x: p.x, y: p.y }
  }
  const down = (e: React.PointerEvent) => {
    const s = st.current
    if (s.phase !== 'do' || kind === 'bake') return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const p = at(e)
    Object.assign(s, { down: true, x: p.x, y: p.y, a: Math.atan2(p.y, p.x) })
    if (kind === 'mix') { s.spin += 70; setAng(s.spin); sfx.tick(Math.round(s.prog * 5)) }
    if (kind === 'roll') { setPx(Math.max(-100, Math.min(100, p.x))); sfx.tick(Math.round(s.prog * 5)) }
    if (kind === 'pat') { setPats((l) => [...l, [Math.max(-70, Math.min(70, p.x)), Math.max(-34, Math.min(34, p.y))]]); sfx.clap() }
    add(0.2)
  }
  const move = (e: React.PointerEvent) => {
    const s = st.current
    if (!s.down || s.phase !== 'do') return
    const p = at(e)
    if (kind === 'mix' && Math.hypot(p.x, p.y) > 14) {
      const a = Math.atan2(p.y, p.x)
      let d = a - s.a
      if (d > Math.PI) d -= 2 * Math.PI
      if (d < -Math.PI) d += 2 * Math.PI
      s.a = a; s.spin += (d * 180) / Math.PI
      setAng(s.spin); add(Math.abs(d) / (Math.PI * 3.2))
    }
    if (kind === 'roll') {
      const d = Math.abs(p.x - s.x)
      s.x = p.x
      setPx(Math.max(-100, Math.min(100, p.x))); add(d / 520)
    }
  }
  const up = () => { st.current.down = false }

  const doing = phase === 'do'
  const view: Kind = phase !== 'pick' ? kind : prev ?? 'mix'
  const p = doing ? prog : phase === 'ok' || prev ? 1 : 0 // how far the step on screen is
  /* the dough gets flatter with every roll and pat */
  const flat = steps.slice(0, r).filter((s) => kindOf(s) === 'roll' || kindOf(s) === 'pat').length + (phase !== 'pick' && (kind === 'roll' || kind === 'pat') ? (doing ? prog : 1) : 0)
  const rx = 52 + 26 * flat, ry = 48 - 7 * flat
  const mood: Mood = phase === 'done' ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = tools.find((o) => o.id === wrong[wrong.length - 1])
  const kitchen = view === 'bake'

  return (
    <>
      <div className="move">
        <div className={`scene-card wide bake-card ph-${phase} do-${view}`}>
          {kitchen ? (
            <div className="bake-work bake-kitchen">
              <Animal id={chef} action={phase === 'done' ? 'cheer' : phase === 'oven' ? 'talk' : 'idle'} className="bake-chef" />
              <button type="button" className="bake-oven" data-drop="oven" onClick={() => { bake() }} aria-label="Oven">
                <svg viewBox="-60 -70 120 140" aria-hidden>
                  <rect x={-54} y={-64} width={108} height={128} rx={14} fill="#ff8a7a" stroke="#b8402f" strokeWidth={5} />
                  <path d="M-54 -36 h108" stroke="#b8402f" strokeWidth={5} />
                  <circle cx={-32} cy={-50} r={6} fill="#fff" stroke="#b8402f" strokeWidth={3} /><circle cx={-10} cy={-50} r={6} fill="#fff" stroke="#b8402f" strokeWidth={3} />
                  <rect x={14} y={-57} width={30} height={14} rx={7} className="bake-lamp" stroke="#b8402f" strokeWidth={3} />
                  <rect x={-42} y={-24} width={84} height={70} rx={10} fill="#4a2216" stroke="#3a180c" strokeWidth={5} />
                  <ellipse cy={14} rx={34} ry={26} className="bake-glow" />
                  <path d="M-36 34 h72" stroke="#9fb0c8" strokeWidth={5} strokeLinecap="round" />
                  <g className="bake-inside"><ellipse cy={26} rx={26} ry={9} fill="#f6dba6" stroke="#c9a15c" strokeWidth={3.5} /></g>
                  <g className="bake-door">
                    <rect x={-46} y={-28} width={92} height={78} rx={11} fill="#ffb3a8" stroke="#b8402f" strokeWidth={5} />
                    <rect x={-32} y={-12} width={64} height={46} rx={8} fill="#7a3a22" stroke="#b8402f" strokeWidth={4} opacity={0.85} />
                    <path d="M-26 -20 h52" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
                  </g>
                </svg>
                {phase === 'done' && <Art art={{ k: 'prop', id: 'food_cake' }} still className="bake-cake" />}
              </button>
              {phase === 'do' && (
                <button type="button" className="bake-tray" {...mark(true)} onClick={() => { bake() }} aria-label="Tray"
                  {...drag({ onStart: () => sfx.tap(), onDrop: ({ zone }) => (zone === 'oven' ? (bake(), 'keep') : undefined) })}>
                  <svg viewBox="-60 -40 120 70" aria-hidden>
                    <path d="M-54 6 h108 l-8 18 h-92z" fill="#c7d3e6" stroke="#7d8aa3" strokeWidth={5} strokeLinejoin="round" />
                    <ellipse cy={-2} rx={40} ry={16} fill="#f6dba6" stroke="#c9a15c" strokeWidth={4.5} />
                    <path d="M-20 -8 q20 -8 40 0" fill="none" stroke="#fff3d6" strokeWidth={4} strokeLinecap="round" />
                  </svg>
                  <span className="bake-arrow" aria-hidden />
                </button>
              )}
              <span className="bake-floor" aria-hidden />
            </div>
          ) : (
            <div className={`bake-work ${doing ? 'live' : ''}`} {...(doing ? mark(true) : {})} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              <svg ref={svg} viewBox="-150 -100 300 200" className="bake-svg" aria-hidden>
                {view === 'mix' ? (
                  <>
                    <ellipse cy={8} rx={96} ry={92} fill="rgba(90, 50, 10, 0.18)" />
                    <circle r={90} fill="#7fd4ff" stroke="#2f86b8" strokeWidth={6} />
                    <circle r={74} fill="#ffe9a8" stroke="#2f86b8" strokeWidth={4} />
                    <g opacity={1 - p}>
                      <circle cx={-22} cy={-14} r={34} fill="#fff" /><circle cx={26} cy={26} r={22} fill="#fff8e6" />
                      <circle cx={24} cy={20} r={15} fill="#ffc83a" stroke="#e0960c" strokeWidth={3} /><circle cx={-34} cy={30} r={13} fill="#ffc83a" stroke="#e0960c" strokeWidth={3} />
                      <circle cx={30} cy={-34} r={10} fill="#c98636" />
                    </g>
                    <g transform={`rotate(${ang})`}>
                      <path d="M0 0 a8 8 0 0 1 8 8 a16 16 0 0 1 -18 15 a26 26 0 0 1 -24 -28 a36 36 0 0 1 38 -34 a46 46 0 0 1 44 48 a56 56 0 0 1 -30 48" fill="none" stroke="#e8c46a" strokeWidth={6} strokeLinecap="round" opacity={0.25 + p * 0.75} />
                      {doing && (
                        <>
                          <path d="M40 0 h92" fill="none" {...wood} strokeWidth={15} />
                          <path d="M40 0 h92" fill="none" stroke="#e9b877" strokeWidth={8} strokeLinecap="round" />
                          <ellipse cx={34} rx={22} ry={15} fill="#d99a5b" {...wood} />
                        </>
                      )}
                    </g>
                    <path d="M-66 -44 q10 -22 34 -30" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
                  </>
                ) : (
                  <>
                    <rect x={-142} y={-88} width={284} height={176} rx={22} fill="#e9b877" {...wood} />
                    <path d="M-120 -50 h70 M30 -64 h80 M-100 62 h90 M40 50 h70" stroke="#d99a5b" strokeWidth={4} strokeLinecap="round" />
                    {[[-118, 30], [-96, -20], [112, 20], [98, -38], [-60, 70], [70, 72]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={4} fill="#fff" opacity={0.8} />)}
                    <ellipse cy={5} rx={rx + 3} ry={ry + 3} fill="rgba(90, 50, 10, 0.2)" />
                    <ellipse rx={rx} ry={ry} fill="#f6dba6" stroke="#c9a15c" strokeWidth={5} />
                    <path d={`M${-rx * 0.5} ${-ry * 0.5} q${rx * 0.4} ${-ry * 0.3} ${rx * 0.8} 0`} fill="none" stroke="#fff3d6" strokeWidth={5} strokeLinecap="round" />
                    {pats.map(([x, y], k) => <ellipse key={k} cx={x} cy={y} rx={15} ry={11} fill="#e6c88c" opacity={0.7} />)}
                    {doing && view === 'roll' && (
                      <g transform={`translate(${px} 0)`}>
                        <path d="M0 -96 v192" fill="none" {...wood} strokeWidth={13} />
                        <path d="M0 -96 v192" fill="none" stroke="#f0c088" strokeWidth={6} strokeLinecap="round" />
                        <rect x={-17} y={-66} width={34} height={132} rx={15} fill="#d99a5b" {...wood} />
                        <path d="M-7 -50 v96" stroke="#f3c88d" strokeWidth={5} strokeLinecap="round" />
                      </g>
                    )}
                    {doing && view === 'pat' && pats.length > 0 && (
                      <g key={pats.length} transform={`translate(${pats[pats.length - 1][0]} ${pats[pats.length - 1][1]})`}>
                        <g className="bake-hand">
                          <path d="M-24 18 v-22 q0 -7 6 -7 q6 0 6 7 v-12 q0 -7 6 -7 q6 0 6 7 v-3 q0 -7 6 -7 q6 0 6 7 v7 q0 -6 6 -6 q6 0 6 6 v30 q0 16 -18 18 h-12 q-12 -1 -18 -12 l-10 -16 q-3 -7 3 -9 q5 -1 9 4z" fill="#ffd7b3" stroke="#c98a5c" strokeWidth={4} strokeLinejoin="round" />
                        </g>
                      </g>
                    )}
                  </>
                )}
                {doing && prog === 0 && (
                  <g className={`bake-hint h-${view}`}>
                    {view === 'mix' && <><path d="M-46 -30 a55 55 0 1 1 -6 54" fill="none" stroke="#ff8a2a" strokeWidth={9} strokeLinecap="round" /><path d="M-70 14 l17 12 l8 -20" fill="none" stroke="#ff8a2a" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></>}
                    {view === 'roll' && <path d="M-110 0 h220 M-92 -18 l-20 18 l20 18 M92 -18 l20 18 l-20 18" fill="none" stroke="#ff8a2a" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
                    {view === 'pat' && <><circle r={22} fill="none" stroke="#ff8a2a" strokeWidth={7} /><circle r={40} fill="none" stroke="#ff8a2a" strokeWidth={5} opacity={0.5} /></>}
                  </g>
                )}
              </svg>
              {doing && <span className="bake-meter" aria-hidden><i style={{ width: `${prog * 100}%` }} /></span>}
            </div>
          )}
          <div className={`bake-table ${phase === 'pick' ? '' : 'rest'}`}>
            {tools.map((o, k) => (
              <button key={o.id} type="button" {...(phase === 'pick' ? tag(o.id === it.id) : {})} className={`bake-tool ${wrong.includes(o.id) ? 'wrong' : ''} ${phase !== 'pick' && o.id === it.id ? 'on' : ''}`} style={{ animationDelay: `${k * 0.05}s` }} onClick={() => choose(o)} aria-label={`Tool ${k + 1}`}>
                <Art art={o.art} still />
                {(wrong.includes(o.id) || (phase !== 'pick' && o.id === it.id)) && <span className="tag">{o.en}</span>}
              </button>
            ))}
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={() => play(it.clip.f, doing && how(`bk_${kind}`))}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>
              {phase === 'done' ? <b>The cake is ready!</b>
                : phase === 'pick' ? (wrong.length ? <b>{it.prompt}</b> : <>Listen! <b>What do we do?</b></>)
                  : <b>{it.prompt}</b>}
            </span>
          </button>
          <RoundDots n={steps.length} at={r} won={phase === 'done'} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(phase === 'pick' ? how('bakeCake') : how(`bk_${kind}`), phase === 'pick' && it.clip.f)}>
        {phase === 'done' ? <><E>Ding!</E> The cake is ready. Yummy!</>
          : phase === 'oven' && kind === 'bake' ? <><E>Bake</E> the cake! Tick, tick, tick…</>
            : doing ? <><E>{it.prompt}</E> {DO[kind]}</>
              : last ? <>That is <E>{last.en}</E>. Listen: <E>{it.prompt}</E></>
                : <><E>Listen!</E> Tap the right thing on the table.</>}
      </Coach>
    </>
  )
}
