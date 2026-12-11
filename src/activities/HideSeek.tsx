import { useEffect, useMemo, useState } from 'react'
import { Thing } from '../characters/things'
import { ToyBox } from '../characters/things/toys'
import { Coach, Icon, type Mood } from '../components/ui'
import { hasItem, item } from '../content/islands'
import { HIDERS, PLACES } from '../content/topics/toys'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { drag } from './drag'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive, wait } from './shared'

/* "Put the teddy bear on the box!" in / on / under. A big toy box (open at the front, standing on legs) in the playroom;
   the toy waits beside it; the child drags the toy to one of three glowing spots (or taps the spot and the toy hops there). */
type Spot = 'in' | 'on' | 'under'
const BX = 162, BW = 150, TOP = 96, BH = 112, LEGS = 74, FLOOR = TOP + BH + LEGS
const S = 0.6 // toys are drawn in a ±48 box
/** where a toy stands in each spot (centre), and where it waits */
const AT: Record<Spot, [number, number]> = { on: [BX, TOP - 48 * S - 1], in: [BX, TOP + BH - 11 - 48 * S], under: [BX, FLOOR - 48 * S - 2] }
const HOME: [number, number] = [40, FLOOR - 48 * S - 2]
/** tap areas: generous, they cover the whole region */
const ZONE: Record<Spot, [x: number, y: number, w: number, h: number]> = {
  on: [BX - BW / 2 - 6, TOP - 78, BW + 12, 78],
  in: [BX - BW / 2, TOP, BW, BH],
  under: [BX - BW / 2 - 6, TOP + BH, BW + 12, LEGS + 8],
}
const spotOf = (i: Item) => i.id.replace('place_', '') as Spot

export function HideSeek({ items, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => {
    const own = items.filter((i) => i.topic === 'places')
    const places = own.length ? own : PLACES
    const n = act.n ?? 6
    let seq: Item[] = []
    while (seq.length < n) {
      const next = shuffle(places)
      if (seq.length && next[0].id === seq[seq.length - 1].id) next.push(next.shift()!)
      seq = [...seq, ...next]
    }
    let toys: string[] = []
    while (toys.length < n) toys = [...toys, ...shuffle(HIDERS)]
    return seq.slice(0, n).map((place, k) => ({ place, toy: toys[k] }))
  }, [items, act.n])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<Spot[]>([])
  const [won, setWon] = useState(false)
  const alive = useAlive()
  const { place, toy } = rounds[r]
  const goal = spotOf(place)
  const toyId = `toy_${toy}`
  const toyEn = hasItem(toyId) ? item(toyId).en : toy
  const cue = `put_${toy}_${goal}`
  const text = `Put the ${toyEn} ${goal} the box!`
  const spots: Spot[] = ['on', 'in', 'under']

  useEffect(() => {
    setWrong([]); setWon(false); sfx.pop()
    play(r === 0 && vi('hideseek'), cue)
  }, [r]) // eslint-disable-line

  const choose = async (s: Spot) => {
    if (won || wrong.includes(s)) return
    if (s === goal) {
      setWon(true); sfx.pop(); setTimeout(sfx.ok, 420)
      reward(place, wrong.length === 0)
      await wait(520)
      await play('e_yes', toy === 'ball' ? place.clip.s : place.clip.w)
      await wait(700)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((w) => [...w, s]); sfx.bad(); miss()
      await play(`w_place_${s}`, vi('wrong'), cue)
    }
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = wrong[wrong.length - 1]
  const [tx, ty] = won ? AT[goal] : HOME

  return (
    <>
      <div className="move">
        <div className="scene-card wide hs-card">
          <button type="button" className="prompt on-stage" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span><b>{text}</b></span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <svg className="hs-room" viewBox={`0 0 250 ${FLOOR + 22}`} preserveAspectRatio="xMidYMax meet" key={r}>
            {/* floor and skirting run past the picture so the card is filled at any width */}
            <rect x={-900} y={FLOOR - 16} width={2080} height={400} fill="#f1c27d" />
            <rect x={-900} y={FLOOR - 24} width={2080} height={9} fill="#fff7e6" />
            <ellipse cx={BX - 30} cy={FLOOR + 3} rx={150} ry={15} fill="#ff9ec4" /><ellipse cx={BX - 30} cy={FLOOR + 3} rx={132} ry={10.500} fill="none" stroke="#fff" strokeWidth={2.5} strokeDasharray="2 9" strokeLinecap="round" opacity={0.8} />
            <g transform={`translate(${BX} ${TOP})`}><ToyBox w={BW} h={BH} legs={LEGS} t={11} /></g>
            {spots.map((s) => {
              const [x, y, w, h] = ZONE[s], [cx, cy] = AT[s]
              const hit = won && s === goal, bad = wrong.includes(s)
              return (
                <g key={s} {...tag(s === goal)} data-drop={s} className={`hs-spot ${hit ? 'right' : ''} ${bad ? 'wrong' : ''} ${won && !hit ? 'off' : ''}`} role="button" tabIndex={0} aria-label={`Chỗ ${s === 'on' ? 'ở trên' : s === 'in' ? 'ở trong' : 'ở dưới'} cái hộp`}
                  onClick={() => choose(s)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && choose(s)}>
                  <rect x={x} y={y} width={w} height={h} fill="transparent" />
                  <g className="hs-ring" style={{ transformOrigin: `${cx}px ${cy}px` }}>
                    <circle cx={cx} cy={cy} r={27} className="hs-glow" />
                    <circle cx={cx} cy={cy} r={27} className="hs-dash" />
                  </g>
                  {bad && <g className="hs-no"><rect x={cx - (s === 'under' ? 33 : 21)} y={cy - 14} width={s === 'under' ? 66 : 42} height={28} rx={14} /><text x={cx} y={cy + 6.5}>{s}</text></g>}
                </g>
              )
            })}
            <g className={`hs-toy ${won ? 'go' : ''}`} style={{ transform: `translate(${tx}px, ${ty}px)` }}
              {...drag({ off: won, onStart: sfx.tap, onDrop: ({ zone }) => { if (zone !== 'on' && zone !== 'in' && zone !== 'under') return; choose(zone); return zone === goal ? 'glide' : undefined } })}>
              <circle r={34} fill="transparent" />
              <g className="hs-hop"><g transform={`scale(${S})`}><Thing id={toyId} /></g></g>
            </g>
            {won && (
              <g className={`hs-word ${goal}`} transform={`translate(${HOME[0] + 6} ${TOP + 34})`}>
                <rect x={-41} y={-30} width={82} height={66} rx={20} />
                <text y={8}>{goal}</text><text y={27} className="sub">the box</text>
              </g>
            )}
          </svg>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(vi('hideseek'), cue)}>
        {won ? <>Đúng rồi! <E>{toy === 'ball' ? place.sentence : `The ${toyEn} is ${goal} the box.`}</E></>
          : last ? <>Đó là <E>{last}</E> ({last === 'on' ? 'ở trên' : last === 'in' ? 'ở trong' : 'ở dưới'}). Bé nghe lại rồi chọn chỗ khác nhé!</>
            : <>Nghe kỹ nhé: <E>{text}</E> Bé kéo đồ chơi tới chỗ đang sáng: trong hộp, trên hộp hay dưới hộp.</>}
      </Coach>
    </>
  )
}
