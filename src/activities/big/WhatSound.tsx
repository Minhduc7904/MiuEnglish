import { useEffect, useMemo, useRef, useState } from 'react'
import { Animal, type AnimalId } from '../../characters'
import { ThingSvg } from '../../characters/things'
import { Coach, Icon, type Mood } from '../../components/ui'
import { item } from '../../content/islands'
import { how, play, sfx } from '../../lib/audio'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive } from '../shared'
import { said } from '../stock'

/* What is that sound? Three animals hide (behind a bush, in a box, in a basket); only the top of each head shows.
   One of them makes its noise: the child taps where that animal hides. Then: is it loud or quiet? (two big buttons) */
const LOUD: AnimalId[] = ['lion', 'tiger', 'bear', 'elephant', 'cow', 'dog']
const QUIET: AnimalId[] = ['mouse', 'bird', 'cat']
type Round = { who: AnimalId; loud: boolean; spots: AnimalId[] }
const COVERS = ['bush', 'box', 'basket'] as const
/** how tall each animal stands (rig units), so every one peeks out of its hiding place by the same amount */
const TALL: Record<string, number> = { lion: 176, tiger: 159, bear: 169, elephant: 171, cow: 176, dog: 159, mouse: 113, bird: 119, cat: 166 }

const Cover = ({ kind }: { kind: (typeof COVERS)[number] }) => (
  <svg className={`ws-cover ws-${kind}`} viewBox="-60 -50 120 100" preserveAspectRatio="none" aria-hidden>
    {kind === 'bush' ? (
      <>
        <path d="M-58 50 v-40 q-4 -26 20 -26 q4 -28 30 -22 q16 -22 36 -4 q28 -6 26 24 q8 8 4 28 v40z" fill="#4fbf63" stroke="#2a8a3e" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-34 8 q8 -10 18 -2 M6 -8 q10 -8 18 2 M-10 26 q10 -8 20 0" fill="none" stroke="#2a8a3e" strokeWidth={4} strokeLinecap="round" />
        <circle cx={-30} cy={30} r={5} fill="#ff6b8a" /><circle cx={34} cy={18} r={5} fill="#ffd34d" /><circle cx={2} cy={-22} r={4.5} fill="#ff6b8a" />
      </>
    ) : kind === 'box' ? (
      <>
        <path d="M-54 -30 h108 v80 h-108z" fill="#d9a05c" stroke="#8a5a2a" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-54 -30 l-6 -16 h34 l6 16z M54 -30 l6 -16 h-34 l-6 16z" fill="#e9b877" stroke="#8a5a2a" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-12 -30 v22 h24 v-22" fill="#f2d6a8" stroke="#8a5a2a" strokeWidth={4} strokeLinejoin="round" />
        <path d="M-36 20 h30 M-36 32 h18" stroke="#8a5a2a" strokeWidth={4} strokeLinecap="round" />
      </>
    ) : (
      <>
        <path d="M-56 -42 h112 l-10 84 q-2 8 -10 8 h-72 q-8 0 -10 -8z" fill="#e8b45a" stroke="#9a6a1e" strokeWidth={5} strokeLinejoin="round" />
        <path d="M-53 -18 h106 M-50 6 h100 M-47 30 h94 M-30 -42 l8 92 M0 -42 v92 M30 -42 l-8 92" fill="none" stroke="#9a6a1e" strokeWidth={3.5} strokeLinecap="round" />
        <path d="M-58 -42 h116" stroke="#9a6a1e" strokeWidth={10} strokeLinecap="round" /><path d="M-58 -42 h116" stroke="#f6cf82" strokeWidth={5} strokeLinecap="round" />
      </>
    )}
  </svg>
)

export default function WhatSound({ act, onDone, miss }: StepProps) {
  const n = act.n ?? 4
  const plan = useMemo<Round[]>(() => {
    const loud = shuffle(LOUD), quiet = shuffle(QUIET)
    const kinds = shuffle(Array.from({ length: n }, (_, k) => k % 2 === 0))
    return kinds.map((isLoud, k) => {
      const who = isLoud ? loud[k % loud.length] : quiet[k % quiet.length]
      const others = shuffle([...LOUD, ...QUIET].filter((a) => a !== who)).slice(0, 2)
      return { who, loud: isLoud, spots: shuffle([who, ...others]) }
    })
  }, [n])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<'who' | 'loud' | 'won'>('who')
  const [open, setOpen] = useState<AnimalId[]>([])
  const [bad, setBad] = useState<string[]>([])
  const busy = useRef(false)
  const alive = useAlive()
  const { who, loud, spots } = plan[r]
  const word = item(loud ? 'sense_loud' : 'sense_quiet')
  const noise = `n_${who}`

  useEffect(() => {
    busy.current = false
    setPhase('who'); setOpen([]); setBad([]); sfx.pop()
    play(r === 0 && how('whatsound'), noise)
  }, [r]) // eslint-disable-line

  const pick = async (a: AnimalId) => {
    if (phase !== 'who' || busy.current || open.includes(a)) return
    if (a !== who) {
      setOpen((o) => [...o, a]); sfx.bad(); miss()
      play(`w_${a}`, how('wrong'), noise)
      return
    }
    busy.current = true
    setOpen((o) => [...o, a]); sfx.pop(); setTimeout(sfx.ok, 120)
    await said(play(`y_${a}`), 800, 1600)
    if (!alive.current) return
    busy.current = false
    setPhase('loud')
    play(noise, 'q_loudquiet')
  }
  const answer = async (isLoud: boolean) => {
    if (phase !== 'loud' || busy.current) return
    const id = isLoud ? 'loud' : 'quiet'
    if (isLoud !== loud) {
      if (bad.includes(id)) return
      setBad((b) => [...b, id]); sfx.bad(); miss()
      play(item(`sense_${id}`).clip.w, how('wrong'), noise, 'q_loudquiet')
      return
    }
    busy.current = true
    setPhase('won'); sfx.win()
    reward(word, bad.length === 0)
    await said(play(word.clip.w, word.clip.s), 1100, 2000)
    if (!alive.current) return
    if (r + 1 < n) setR(r + 1)
    else onDone()
  }
  const hear = () => { if (phase === 'who') play(noise); else if (phase === 'loud') play(noise, 'q_loudquiet') }
  const missed = open.some((a) => a !== who)
  const mood: Mood = phase === 'won' ? 'cheer' : (phase === 'who' ? missed : bad.length) ? 'oops' : 'idle'
  const found = phase !== 'who'

  return (
    <>
      <div className="move">
        <div className={`scene-card wide ws-card ph-${phase} ${phase === 'won' ? (loud ? 'is-loud' : 'is-quiet') : ''}`}>
          <span className="ws-sky" aria-hidden><i /><i /><i /><b /></span>
          <div className="ws-row" key={r}>
            {spots.map((a, k) => {
              const shown = open.includes(a)
              return (
                <button key={a} type="button" className={`ws-spot ${shown ? 'open' : ''} ${shown && a !== who ? 'no' : ''} ${a === who && found ? 'yes' : ''} ${a === who && missed && !found ? 'hint' : ''}`}
                  style={{ animationDelay: `${k * 0.07}s` }} data-a={import.meta.env.DEV ? a : undefined} aria-label={`Hiding place ${k + 1}`} {...(phase === 'who' && !shown ? tag(a === who) : {})} onClick={() => (found && a === who ? hear() : pick(a))}>
                  <span className="ws-peek" style={{ '--h': TALL[a] ?? 100 } as React.CSSProperties}>
                    <Animal id={a} action={a === who && phase === 'won' ? (loud && (a === 'lion' || a === 'tiger') ? 'roar' : 'cheer') : a === who && found ? 'talk' : 'idle'} className="ws-animal" />
                  </span>
                  <Cover kind={COVERS[k]} />
                  {a === who && phase === 'won' && <span className="ws-waves" aria-hidden><i /><i /><i /></span>}
                  {shown && <span className="tag">{a}</span>}
                </button>
              )
            })}
          </div>
          <div className="ws-ask">
            {phase === 'who' ? (
              <button type="button" className="ws-again" onClick={hear} aria-label="Hear it again"><Icon name="speaker" size={44} /></button>
            ) : (['loud', 'quiet'] as const).map((id) => {
              const mine = (id === 'loud') === loud, no = bad.includes(id), yes = phase === 'won' && mine
              return (
                <button key={id} type="button" className={`ws-btn ws-${id} ${no ? 'wrong' : ''} ${yes ? 'right' : ''} ${phase === 'won' && !mine ? 'fade' : ''}`} aria-label={no || yes ? id : `Answer ${id === 'loud' ? 1 : 2}`}
                  {...(phase === 'loud' ? tag(mine) : {})} onClick={() => answer(id === 'loud')}>
                  <ThingSvg id={`sense_${id}`} />
                  {(no || yes) && <span className="tag">{id}</span>}
                </button>
              )
            })}
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={hear}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'who' ? <>Listen! <b>Who is it?</b></> : phase === 'loud' ? <>Is it <b>loud</b> or <b>quiet</b>?</> : <b>{word.sentence}</b>}</span>
          </button>
          <RoundDots n={n} at={r} won={phase === 'won'} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => { if (phase === 'who') play(how('whatsound'), noise); else hear() }}>
        {phase === 'won' ? <>The {who}: <E>{word.sentence}</E></>
          : phase === 'loud' ? (bad.length ? <>Listen again. Is the {who} <E>loud</E> or <E>quiet</E>?</> : <>It is the <E>{who}</E>! Is it <E>loud</E> or <E>quiet</E>?</>)
            : missed ? <>Not that one. <E>Listen</E> again and look for the wiggle!</>
              : <><E>Listen!</E> Who makes that sound? Tap where it hides.</>}
      </Coach>
    </>
  )
}
