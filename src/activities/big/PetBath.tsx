import { useEffect, useMemo, useRef, useState } from 'react'
import { Animal, type AnimalId } from '../../characters'
import { ThingSvg } from '../../characters/things'
import { Coach, Icon, type Mood } from '../../components/ui'
import { how, play, sfx } from '../../lib/audio'
import { E, RoundDots, type StepProps, mark, reward, shuffle } from '../shared'
import { said } from '../stock'
import { type Gesture, Meter, type Tool, Tray, cap, useSpeak, useWork } from './Germs'

/* Pet bath: a muddy friend sits in the tub. The voice calls soap, scrub, rinse, then dry or towel; the child picks the
   right thing and uses it on the pet with her finger: rub the soap on, scrub the mud off with the sponge, hold the
   shower over the pet, rub it dry with the towel. */
const PETS: AnimalId[] = ['pig', 'dog', 'hippo', 'bear', 'cow', 'elephant']
const TOOLS: (Tool & { word: string })[] = [
  { id: 'soap', art: 'clean_soap', en: 'soap', word: 'soap' }, { id: 'sponge', art: 'cl_sponge', en: 'scrub', word: 'scrub' },
  { id: 'shower', art: 'cl_shower', en: 'rinse', word: 'rinse' }, { id: 'towel', art: 'clean_towel', en: 'towel', word: 'towel' },
]
const STEPS: { tool: string; mode: Gesture; len: number; text: string }[] = [
  { tool: 'soap', mode: 'rub', len: 1.5, text: 'Rub the soap on!' }, { tool: 'sponge', mode: 'rub', len: 2.6, text: 'Scrub, scrub, scrub!' },
  { tool: 'shower', mode: 'hold', len: 1, text: 'Press and hold!' }, { tool: 'towel', mode: 'rub', len: 2.2, text: 'Rub, rub, rub!' },
]
const MUD = [[38, 62, 17], [52, 54, 14], [66, 64, 18], [46, 74, 15], [74, 56, 11], [60, 49, 10]]
const FOAM = [[36, 56, 15], [50, 46, 17], [64, 52, 15], [32, 68, 13], [48, 66, 16], [66, 70, 13], [76, 60, 10], [56, 40, 10]]
const WET = [[38, 58], [52, 50], [66, 60], [44, 70], [60, 72], [74, 52], [30, 64]]
const SHINE = [[18, 42, 1.2], [86, 40, 1], [50, 28, 1.4], [12, 66, 0.9], [92, 64, 1.1]]
type Phase = 'pick' | 'do' | 'shine'

export default function PetBath({ items, pool, act, onDone, miss }: StepProps) {
  const n = act.n ?? 2
  const word = (w: string) => [...items, ...pool].find((i) => i.id === `clean_${w}`)!
  const pets = useMemo(() => [PETS[0], ...shuffle(PETS.slice(1))], [])
  const [r, setR] = useState(0)
  const [s, setS] = useState(0)
  const [phase, setPhase] = useState<Phase>('pick')
  const [wrong, setWrong] = useState<string[]>([])
  const { speak, talk, alive } = useSpeak()
  const tools = useMemo(() => shuffle(TOOLS), [r]) // eslint-disable-line
  const step = STEPS[s]
  // the last step is called "dry" for one pet and "towel" for the next
  const it = word(s < 3 ? TOOLS[s].word : r % 2 ? 'towel' : 'dry')
  const tool = TOOLS.find((t) => t.id === step.tool)!
  const pet = pets[r % pets.length]
  const oops = useRef(0)
  const [, tick] = useState(0)

  useEffect(() => {
    setWrong([]); setPhase('pick')
    if (s === 0) sfx.pop()
    speak(r === 0 && s === 0 && how('petbath'), it.clip.w)
  }, [r, s]) // eslint-disable-line

  const stepDone = async () => {
    sfx.ok()
    if (s < STEPS.length - 1) {
      await said(play(it.clip.w), 300, 1300)
      if (alive.current) setS(s + 1)
      return
    }
    setPhase('shine'); sfx.win()
    await said(play('cl_clean'), 1200, 2300)
    if (!alive.current) return
    if (r + 1 < n) { setR(r + 1); setS(0) } else onDone()
  }
  const pick = (t: Tool) => {
    if (phase !== 'pick') return
    if (t.id !== tool.id) {
      if (wrong.includes(t.id)) return
      setWrong((w) => [...w, t.id]); sfx.bad(); miss()
      oops.current = Date.now(); setTimeout(() => tick((k) => k + 1), 900)
      speak(word(TOOLS.find((x) => x.id === t.id)!.word).clip.w, how('wrong'), it.clip.w)
      return
    }
    reward(it, wrong.length === 0)
    sfx.ok(); setPhase('do')
    if (r === 0 && s === 0) speak(how('petbath_do'))
    else if (r === 0 && step.mode === 'hold') speak('cl_do_hold')
    else play()
  }
  const work = useWork(`${r}-${s}`, phase === 'do', step.mode, stepDone, step.len)
  const p = phase === 'do' ? work.p : 0

  const mud = s === 0 ? 1 : s === 1 ? 1 - p : 0
  const suds = s === 0 ? Math.floor(p * FOAM.length + 0.01) : s < 3 ? FOAM.length : 0
  const sudsFade = s === 2 ? 1 - p : 1
  const wet = phase === 'shine' ? 0 : s === 2 ? p : s === 3 ? 1 - p : 0
  const shaking = Date.now() - oops.current < 850
  const action = phase === 'shine' ? 'cheer' : work.held ? 'talk' : shaking ? 'stomp' : talk && phase === 'pick' ? 'idle' : 'idle'
  const mood: Mood = phase === 'shine' ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const again = () => { if (phase === 'pick') speak(it.clip.w) }

  return (
    <>
      <div className="move">
        <div className={`scene-card wide cl-card pb-card ph-${phase}`}>
          <div className="cl-stage pb-stage" data-drop="pet">
            <span className="pb-shelf" aria-hidden><i /><i /><i /></span>
            <div className={`pb-zone ${work.held ? 'held' : ''} tool-${phase === 'do' ? tool.id : 'none'}`} key={r} {...mark(phase === 'do')} {...work.bind}>
              <Animal id={pet} action={action} className="pb-pet" />
              <span className="pb-fx" aria-hidden>
                {MUD.map(([x, y, w], i) => <i key={i} className="pb-mud" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, opacity: mud, rotate: `${i * 53}deg` }} />)}
                {WET.map(([x, y], i) => <i key={i} className="pb-drop" style={{ left: `${x}%`, top: `${y}%`, opacity: wet }} />)}
                {FOAM.slice(0, suds).map(([x, y, w], i) => <i key={i} className="pb-foam" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, opacity: sudsFade }} />)}
                {phase === 'shine' && SHINE.map(([x, y, k], i) => <i key={i} className="cl-star" style={{ left: `${x}%`, top: `${y}%`, scale: `${k}`, animationDelay: `${i * 0.08}s` }} />)}
              </span>
              <span className="pb-tub" aria-hidden><b /><i /><i /></span>
              {phase === 'do' && (
                <span ref={work.cursor} className={`cl-cursor ${work.held ? 'held' : ''}`} aria-hidden>
                  <ThingSvg id={tool.art} />
                  {tool.id === 'shower' && work.held && <span className="pb-rain">{[0, 1, 2, 3, 4, 5].map((k) => <i key={k} />)}</span>}
                </span>
              )}
            </div>
            {phase === 'do' && <Meter p={work.p} />}
          </div>
          <Tray tools={tools} live={phase === 'pick'} wrong={wrong} want={tool.id} zone="pet" hint={wrong.length > 1} used={phase === 'do' ? tool.id : undefined} onPick={pick} />
          <button type="button" className="prompt on-stage cl-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'shine' ? <b>Nice and clean!</b> : phase === 'do' ? <b>{step.text}</b> : wrong.length ? <><b>{cap(it.en)}</b>!</> : <>Listen! <b>What now?</b></>}</span>
          </button>
          <RoundDots n={n} at={r} won={phase === 'shine'} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => { if (phase === 'pick') speak(how('petbath'), it.clip.w) }}>
        {phase === 'shine' ? <>The {pet} is <E>nice and clean</E>!</>
          : phase === 'do' ? <><E>{cap(it.en)}</E>! {step.text}</>
            : wrong.length ? <>Not that one. Listen again: <E>{it.en}</E>.</>
              : <>The {pet} is muddy! <E>Listen</E>, then pick the right thing.</>}
      </Coach>
    </>
  )
}
