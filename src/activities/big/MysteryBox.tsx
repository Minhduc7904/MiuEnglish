import { useEffect, useMemo, useRef, useState } from 'react'
import { ThingSvg } from '../../characters/things'
import { Coach, Icon, type Mood } from '../../components/ui'
import { BOX_THINGS } from '../../content/big/senses'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { useStore } from '../../lib/store'
import { drag } from '../drag'
import { E, RoundDots, type StepProps, reward, shuffle, useAlive, wait } from '../shared'
import { ms, said } from '../stock'

/* Mystery box: something pops out of the box and the voice says what the friend does with it ("I smell a flower!").
   The child drags the thing to the right place on the big face: eyes, ears, nose, tongue (and hands). The place reacts.
   With `hard` the voice says only the verb ("Smell!") and the hands are there to choose too. */

export type FacePart = 'eyes' | 'ears' | 'nose' | 'tongue' | 'hands'
export const PART_OF: Record<string, FacePart> = { see: 'eyes', hear: 'ears', smell: 'nose', taste: 'tongue', touch: 'hands' }
/** the clip that names a place on the face */
export const partClip = (p: FacePart) => (p === 'tongue' ? 'w_sense_tongue' : `part_${p}`)
const CENTRES: Record<FacePart, [number, number][]> = {
  eyes: [[0, -22], [-28, -22], [28, -22]], ears: [[-82, -6], [82, -6]], nose: [[0, 15]], tongue: [[0, 56]], hands: [[-80, 114], [80, 114]],
}
const RINGS: Record<FacePart, [number, number, number, number][]> = {
  eyes: [[-28, -22, 20, 23], [28, -22, 20, 23]], ears: [[-82, -6, 20, 25], [82, -6, 20, 25]], nose: [[0, 15, 17, 15]], tongue: [[0, 55, 23, 23]], hands: [[-80, 112, 27, 30], [80, 112, 27, 30]],
}
/** which place of the face is at a screen point (the nearest one, if it is close enough) */
export function faceAt(svg: SVGSVGElement | null, x: number, y: number, parts: FacePart[], reach = 36): FacePart | undefined {
  const m = svg?.getScreenCTM()
  if (!m) return
  const p = new DOMPoint(x, y).matrixTransform(m.inverse())
  let best: FacePart | undefined, d = reach
  for (const part of parts) for (const [cx, cy] of CENTRES[part]) { const k = Math.hypot(p.x - cx, p.y - cy); if (k < d) { d = k; best = part } }
  return best
}
/** where a place of the face is on screen */
export function faceSpot(svg: SVGSVGElement | null, part: FacePart) {
  const m = svg?.getScreenCTM()
  const [cx, cy] = CENTRES[part][0]
  return m ? new DOMPoint(cx, cy).matrixTransform(m) : null
}

const S = '#ffd3ad', SL = '#c17a4a', HAIR = '#3d2b27', HL = '#231815', INK = '#2a2236', LIP = '#b0573c'
const st = (c: string, w = 4) => ({ stroke: c, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })
const HAND = 'M-22 30 v-34 q0 -7 6 -7 q5 0 6 6 v-24 q0 -7 6 -7 q6 0 6 7 v-6 q0 -7 6 -7 q6 0 6 7 v8 q0 -6 6 -6 q6 0 6 7 v22 l7 -10 q5 -6 10 -2 q4 4 0 10 l-16 30 q-6 12 -20 12 h-14 q-15 0 -15 -6z'

type FaceProps = {
  parts: FacePart[]
  mood?: 'idle' | 'yum' | 'sour'
  /** this place is doing its thing (sniffing, wiggling…) */
  react?: FacePart | null
  glow?: FacePart | null
  bad?: FacePart | null
  /** dev marks for the robot */
  target?: FacePart | null
  onPart?: (p: FacePart) => void
  svgRef?: React.Ref<SVGSVGElement>
  /** leave room under the face even when the hands are not drawn, and keep the face at the top of its place */
  tall?: boolean
  className?: string
}
/** The companion's face, very big, with the five places we sense with. Each place can react on its own. */
export function SenseFace({ parts, mood = 'idle', react, glow, bad, target, onPart, svgRef, tall, className = '' }: FaceProps) {
  const kid = useStore().kid
  const hands = parts.includes('hands')
  const cloth = kid === 'girl' ? ['#ff7fb0', '#d14d85'] : ['#5aa9ff', '#2f6fd0']
  const wrong = import.meta.env.DEV && target ? parts.find((p) => p !== target && p !== 'ears') ?? parts.find((p) => p !== target) : null
  return (
    <svg viewBox={hands || tall ? '-122 -112 244 262' : '-122 -112 244 196'} preserveAspectRatio={tall ? 'xMidYMin meet' : undefined} className={`sense-face mood-${mood} ${react ? `re-${react}` : ''} ${className}`} role="img" aria-label="Your friend"
      onClick={(e) => { const p = faceAt(e.currentTarget, e.clientX, e.clientY, parts); if (p) onPart?.(p) }} ref={svgRef} style={{ overflow: 'visible', cursor: onPart ? 'pointer' : undefined }}>
      {kid === 'girl' && [-1, 1].map((k) => (
        <g key={k} transform={`translate(${k * 74} -74) scale(${k} 1)`}>
          <path d="M-4 6 q34 -22 44 6 q6 26 -20 32 q-26 -2 -24 -38z" fill={HAIR} {...st(HL)} />
          <circle cx={-2} cy={8} r={7} fill="#ffd34d" {...st('#d99a00', 3)} />
        </g>
      ))}
      <g className="sf-ear l"><ellipse cx={-80} cy={-6} rx={15} ry={19} fill={S} {...st(SL)} /><path d="M-84 -14 q-6 8 2 16" fill="none" {...st(SL, 3)} /></g>
      <g className="sf-ear r"><ellipse cx={80} cy={-6} rx={15} ry={19} fill={S} {...st(SL)} /><path d="M84 -14 q6 8 -2 16" fill="none" {...st(SL, 3)} /></g>
      <ellipse cy={-8} rx={76} ry={78} fill={S} {...st(SL)} />
      {kid === 'girl'
        ? <path d="M-77 -14 C-92 -122 92 -122 77 -14 C72 -48 48 -72 14 -68 C-14 -42 -54 -36 -77 -14Z" fill={HAIR} {...st(HL)} />
        : <><path d="M-77 -20 C-90 -124 90 -124 77 -20 C70 -46 50 -60 28 -52 C12 -68 -16 -68 -30 -50 C-50 -58 -68 -42 -77 -20Z" fill={HAIR} {...st(HL)} /><path d="M-6 -94 q6 -24 30 -20 q-14 8 -10 24z" fill={HAIR} {...st(HL)} /></>}
      <path d="M-46 -78 q22 -16 50 -13" fill="none" stroke="#5a433d" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={-36} cy={-34} rx={16} ry={7} fill="#fff" opacity={0.3} transform="rotate(-20 -36 -34)" />
      <ellipse cx={-50} cy={22} rx={13} ry={8} fill="#ff8fa3" opacity={0.55} /><ellipse cx={50} cy={22} rx={13} ry={8} fill="#ff8fa3" opacity={0.55} />
      <g className="sf-brows" fill="none" {...st(HL, 4.5)}><path className="sf-brow l" d="M-42 -47 q14 -9 26 -2" /><path className="sf-brow r" d="M42 -47 q-14 -9 -26 -2" /></g>
      <g className="sf-eyes">
        {mood === 'yum' ? <path d="M-41 -18 q13 -15 26 0 M15 -18 q13 -15 26 0" fill="none" {...st(INK, 6)} />
          : mood === 'sour' ? <path d="M-41 -31 l22 9 l-22 9 M41 -31 l-22 9 l22 9" fill="none" {...st(INK, 6)} />
            : [-28, 28].map((x) => (
              <g key={x} className="sf-eye">
                <ellipse cx={x} cy={-22} rx={12.5} ry={15} fill={INK} />
                <circle cx={x - 4} cy={-28} r={5} fill="#fff" /><circle cx={x + 4} cy={-16} r={2.2} fill="#fff" opacity={0.8} />
              </g>
            ))}
      </g>
      <g className="sf-nose"><path d="M-8 8 q8 -7 16 0 q6 12 -8 15 q-14 -3 -8 -15z" fill="#f7bd92" {...st(SL, 3.4)} /><ellipse cx={-3} cy={12} rx={2.4} ry={3.4} fill="#fff" opacity={0.55} /></g>
      <g className="sf-mouth">
        {mood === 'sour' ? <path d="M-24 44 q8 -9 16 0 q8 9 16 0 q8 -9 16 0" fill="none" {...st(LIP, 5)} />
          : <><path d="M-28 36 q28 12 56 0 q-3 28 -28 28 q-25 0 -28 -28z" fill="#7a2335" {...st(LIP, 3.6)} /><path d="M-20 41 q20 6 40 0 v5 q-20 5 -40 0z" fill="#fff" /></>}
        <g className="sf-tongue">
          <path d="M-14 50 q14 -5 28 0 v10 q0 15 -14 15 q-14 0 -14 -15z" fill="#ff8fa8" {...st('#d6476a', 3.4)} />
          <path d="M0 52 v14" fill="none" {...st('#d6476a', 2.6)} />
        </g>
      </g>
      {hands && [-1, 1].map((k) => (
        <g key={k} className={`sf-hand ${k < 0 ? 'l' : 'r'}`}>
          <g transform={`translate(${k * 80} 112) scale(${k * 0.62} 0.62)`}>
            <path d="M-26 34 h44 v40 h-44z" fill={cloth[0]} {...st(cloth[1], 6)} />
            <path d={HAND} fill={S} {...st(SL, 6)} />
            <path d="M-10 -5 v12 M2 -12 v18 M14 -10 v16" fill="none" {...st(SL, 4)} />
          </g>
        </g>
      ))}
      {/* what each place does when it is used */}
      <g className="sf-fx fx-eyes" fill="none" {...st('#ffb800', 5)}><path d="M-28 -50 v-9 M-52 -40 l-7 -6 M-6 -42 l5 -7 M28 -50 v-9 M52 -40 l7 -6 M6 -42 l-5 -7" /></g>
      <g className="sf-fx fx-ears" fill="none" {...st('#3d9bff', 5)}><path d="M-100 -18 q-10 12 0 24 M-110 -28 q-18 22 0 44 M100 -18 q10 12 0 24 M110 -28 q18 22 0 44" /></g>
      <g className="sf-fx fx-nose" fill="none" {...st('#7bc8ff', 4.5)}><path d="M-22 30 q-10 -6 -4 -14 M22 30 q10 -6 4 -14 M-30 20 q-8 -8 0 -14 M30 20 q8 -8 0 -14" /></g>
      <g className="sf-fx fx-tongue" fill="#ff8fc0"><path d="M-36 60 l3 6 l6 1 l-5 4 l1 7 l-5 -4 l-6 3 l2 -6 l-4 -5 l6 0z" /><path d="M36 54 l3 6 l6 1 l-5 4 l1 7 l-5 -4 l-6 3 l2 -6 l-4 -5 l6 0z" /></g>
      {hands && <g className="sf-fx fx-hands" fill="none" {...st('#ff8a2a', 5)}><path d="M-110 92 q-8 10 -4 22 M-50 92 q8 10 4 22 M110 92 q8 10 4 22 M50 92 q-8 10 -4 22" /></g>}
      {glow && <g className="part-glow gold">{RINGS[glow].map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} />)}</g>}
      {bad && bad !== glow && <g className="part-glow red" key={bad}>{RINGS[bad].map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} />)}</g>}
      {import.meta.env.DEV && target && <circle data-correct cx={CENTRES[target][0][0]} cy={CENTRES[target][0][1]} r={2} fill="transparent" />}
      {wrong && <circle data-wrong cx={CENTRES[wrong][0][0]} cy={CENTRES[wrong][0][1]} r={2} fill="transparent" />}
    </svg>
  )
}

type Round = { item: Item; sense: string; part: FacePart; pic: string; clip: string; text: string }

export default function MysteryBox({ items, act, onDone, miss }: StepProps) {
  const hard = !!act.hard
  const verbs = useMemo(() => items.filter((i) => PART_OF[i.id.replace('sense_', '')]), [items])
  const parts = useMemo<FacePart[]>(() => (hard || verbs.some((v) => v.id === 'sense_touch') ? ['eyes', 'ears', 'nose', 'tongue', 'hands'] : ['eyes', 'ears', 'nose', 'tongue']), [hard, verbs])
  const rounds = useMemo<Round[]>(() => {
    const n = act.n ?? (hard ? 6 : 5)
    const out: Round[] = []
    const order = [...shuffle(verbs), ...shuffle(verbs), ...shuffle(verbs)]
    for (const item of order) {
      if (out.length === n) break
      const sense = item.id.replace('sense_', '')
      const prev = out[out.length - 1]
      if (prev?.sense === sense) continue
      const free = shuffle(BOX_THINGS.filter(([s, t]) => s === sense && !out.some((o) => o.clip === `sn_${s}_${t}`) && prev?.pic !== BOX_THINGS.find((b) => b[0] === s && b[1] === t)![2]))
      const [, thing, pic, text] = free[0] ?? BOX_THINGS.find(([s]) => s === sense)!
      out.push({ item, sense, part: PART_OF[sense], pic, clip: `sn_${sense}_${thing}`, text })
    }
    return out
  }, [verbs, act.n, hard])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [bad, setBad] = useState<FacePart | null>(null)
  const [won, setWon] = useState(false)
  const busy = useRef(false)
  const face = useRef<SVGSVGElement>(null)
  const thing = useRef<HTMLButtonElement>(null)
  const alive = useAlive()
  const now = rounds[r]
  const cue = hard ? now.item.clip.f : now.clip
  const intro = how(hard ? 'mysterybox_hard' : 'mysterybox')

  useEffect(() => {
    busy.current = false
    setWrong(0); setBad(null); setWon(false); sfx.pop()
    play(r === 0 && intro, cue)
  }, [r]) // eslint-disable-line

  const judge = (p: FacePart, dragged: boolean): boolean => {
    if (busy.current) return false
    if (p !== now.part) {
      setWrong((w) => w + 1); setBad(p); sfx.bad(); miss()
      play(partClip(p), how('wrong'), cue)
      return false
    }
    busy.current = true
    const el = thing.current, to = faceSpot(face.current, p)
    if (el) el.style.zIndex = '6'
    if (el && to && !dragged) {
      const b = el.getBoundingClientRect()
      el.style.transition = 'translate 0.32s cubic-bezier(0.4, 0, 0.3, 1)'
      el.style.translate = `${to.x - (b.left + b.width / 2)}px ${to.y - (b.top + b.height / 2)}px`
    }
    finish(dragged ? 0 : 300)
    return true
  }
  const finish = async (delay: number) => {
    reward(now.item, wrong === 0)
    await wait(ms(delay))
    if (!alive.current) return
    setWon(true); setBad(null); sfx.ok()
    await said(play(hard ? now.clip : now.item.clip.s ?? now.item.clip.w), 1100, 1900)
    if (!alive.current) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }
  const mood: Mood = won ? 'cheer' : wrong ? 'oops' : 'idle'
  const verb = now.item.en

  return (
    <>
      <div className="move">
        <div className={`scene-card wide mb-card ${won ? 'won' : ''} p${parts.length}`}>
          <span className="mb-wall" aria-hidden />
          <div className="mb-face">
            <SenseFace parts={parts} svgRef={face} react={won ? now.part : null} mood={won && now.part === 'tongue' ? (now.pic === 'sn_lemon' ? 'sour' : 'yum') : 'idle'} bad={won ? null : bad} glow={!won && wrong >= 2 ? now.part : null}
              tall target={won ? null : now.part} onPart={(p) => { judge(p, false) }} />
          </div>
          <div className="mb-box" key={r}>
            <span className="mb-box-back" aria-hidden />
            <button type="button" ref={thing} className={`mb-thing ${won ? 'gone' : ''}`} aria-label="The thing from the box" onClick={() => play(cue)}
              {...drag({
                off: won, onStart: () => sfx.tap(),
                onDrop: ({ el }) => {
                  const b = el.getBoundingClientRect()
                  const p = faceAt(face.current, b.left + b.width / 2, b.top + b.height / 2, parts, 44)
                  return p && judge(p, true) ? 'keep' : undefined
                },
              })}>
              <ThingSvg id={now.pic} />
            </button>
            <span className="mb-box-front" aria-hidden><i /><b>?</b></span>
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{won ? <>I <b>{verb}</b> with my <b>{now.part}</b>.</> : !wrong ? <>Listen! <b>Where does it go?</b></> : hard ? <b>{now.item.prompt}</b> : <>{now.text.split(verb)[0]}<b>{verb}</b>{now.text.split(verb)[1]}</>}</span>
          </button>
          {bad && !won && <div className="part-tag" key={`${bad}${wrong}`}>{bad}</div>}
          <RoundDots n={rounds.length} at={r} won={won} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(intro, cue)}>
        {won ? <><E>{now.text}</E> Yes!</>
          : wrong >= 2 ? <>Look at the <E>glowing</E> place: we <E>{verb}</E> with our <E>{now.part}</E>.</>
            : bad ? <>{/s$/.test(bad) ? 'Those are the' : 'That is the'} <E>{bad}</E>. Listen again: <E>{verb}</E>!</>
              : <><E>Listen!</E> Then drag the thing to the right place on the face.</>}
      </Coach>
    </>
  )
}
