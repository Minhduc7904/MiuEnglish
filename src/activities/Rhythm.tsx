import { useEffect, useMemo, useState } from 'react'
import { useKid } from '../components/Art'
import { Btn, Coach, Icon, type Mood } from '../components/ui'
import { BEATS, BEATS_BIG, NUM } from '../content/topics/actions'
import { play, sfx, how } from '../lib/audio'
import { actions } from '../lib/store'
import { Stage } from '../scenes/Stage'
import { E, RoundDots, type StepProps, shuffle, useAlive, wait } from './shared'

/* "Clap three times!": every tap on the drum makes the companion do the action once and counts aloud. */
const HIT: Record<string, () => void> = { clap: sfx.clap, stomp: sfx.stomp, jump: sfx.drum, nod: () => sfx.tick(3) }
export function Rhythm({ level, onDone, miss }: StepProps) {
  const big = level.id.startsWith('numbers')
  const kid = useKid()
  const rounds = useMemo(() => {
    if (big) return shuffle(BEATS_BIG).slice(0, 3).sort((a, b) => a.n - b.n)
    const easy = shuffle(BEATS.filter((b) => b.n <= 3)).slice(0, 2)
    const hard = shuffle(BEATS.filter((b) => b.n >= 3 && !easy.includes(b))).slice(0, 2)
    return [...easy, ...hard]
  }, [big])
  const [r, setR] = useState(0)
  const [count, setCount] = useState(0)
  const [state, setState] = useState<'play' | 'won' | 'oops'>('play')
  const alive = useAlive()
  const b = rounds[r]
  const guided = r < (big ? 1 : 2) // the first rounds show how many taps are left

  useEffect(() => {
    setCount(0); setState('play')
    play(r === 0 && 'e_count', r === 0 && how('rhythm'), b.clip)
  }, [r]) // eslint-disable-line

  const win = async () => {
    setState('won'); sfx.ok(); actions.addStars(2)
    await wait(650)
    await play('e_great')
    if (!alive.current) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }
  const tap = () => {
    if (state === 'won' || count >= 12) return
    const n = count + 1
    setCount(n); setState('play')
    HIT[b.action]()
    play(`num_${n}`)
    if (guided && n === b.n) win()
  }
  const check = () => {
    if (count === b.n) return win()
    setState('oops'); setCount(0); sfx.bad(); miss()
    play(how('rhythm_no'), b.clip)
  }
  const mood: Mood = state === 'won' ? 'cheer' : state === 'oops' ? 'oops' : 'idle'

  return (
    <>
      <div className="move">
        <div className="scene-card wide">
          <Stage animal={kid} scene="playground" action={state === 'won' ? 'cheer' : count ? `${b.action}!` : 'idle'} actionKey={count} k={1.3} className="stage" label={b.en} />
          <button type="button" className="prompt on-stage" onClick={() => play(b.clip)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{b.en}</span>
          </button>
          <div className="beat-count" aria-live="polite">
            {guided
              ? Array.from({ length: b.n }, (_, i) => <i key={i} className={i < count ? 'on' : ''}>{i < count ? i + 1 : ''}</i>)
              : <b className={count ? 'pop' : ''} key={count}>{count}</b>}
          </div>
          <div className="move-ctl side">
            <button type="button" className={`drum ${state === 'play' && !count ? 'pulse' : ''}`} data-drum onClick={tap} disabled={state === 'won'} aria-label="Tap the drum">
              <svg viewBox="-60 -50 120 100" aria-hidden>
                <ellipse cy={26} rx={50} ry={16} fill="#b53a30" />
                <rect x={-50} y={-14} width={100} height={40} fill="#e8574a" />
                <path d="M-50 -14 L-30 26 L-10 -14 L10 26 L30 -14 L50 26" fill="none" stroke="#ffd34d" strokeWidth={4} strokeLinejoin="round" />
                <ellipse cy={-14} rx={50} ry={16} fill="#fff6e4" stroke="#ffd34d" strokeWidth={6} />
                <ellipse cx={-14} cy={-18} rx={18} ry={5} fill="#fff" opacity={0.7} />
              </svg>
            </button>
            {!guided && <Btn tone="leaf" size="lg" icon="check" disabled={!count || state === 'won'} data-check data-need={import.meta.env.DEV ? b.n : undefined} onClick={check}>Done!</Btn>}
          </div>
          <RoundDots n={rounds.length} at={r} won={state === 'won'} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(b.clip)}>
        {state === 'won' ? <><E>{NUM[b.n]}!</E> Great counting!</>
          : state === 'oops' ? <>Not quite. Listen again: <E>{b.en}</E></>
            : guided ? <><E>{b.en}</E> Tap the drum to fill all the dots!</>
              : <><E>{b.en}</E> Tap the drum that many times. Then tap <E>Done!</E></>}
      </Coach>
    </>
  )
}
