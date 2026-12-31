import { useEffect, useMemo, useState } from 'react'
import { ThingSvg } from '../../characters/things'
import { KidFigure } from '../../components/KidFigure'
import { Coach, Icon, type Mood } from '../../components/ui'
import { MORNING_ASKS } from '../../content/big/clean'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { E, RoundDots, type StepProps, mark, reward, shuffle } from '../shared'
import { said } from '../stock'
import { type Gesture, Meter, type Tool, Tray, cap, toolOf, useSpeak, useWork } from './Germs'

/* Good morning: the companion gets ready at the bathroom mirror and asks for things ("Toothbrush, please!"). The child
   hands over the right thing from the shelf (drag or tap), then helps with her finger: squeeze the toothpaste, brush
   left and right, comb the hair, rub the mirror until it shines. */
type Job = { mode: Gesture; len: number; text: string; act: string; fx: 'mouth' | 'hair' | 'face'; foam?: boolean }
const JOBS: Record<string, Job> = {
  toothpaste: { mode: 'hold', len: 1, text: 'Press and hold to squeeze!', act: 'idle', fx: 'mouth' },
  toothbrush: { mode: 'rub', len: 2.4, text: 'Brush, brush, brush!', act: 'show:teeth', fx: 'mouth', foam: true },
  comb: { mode: 'rub', len: 2, text: 'Comb, comb, comb!', act: 'idle', fx: 'hair' },
  mirror: { mode: 'rub', len: 1.8, text: 'Rub it! Make it shine!', act: 'idle', fx: 'face' },
  towel: { mode: 'rub', len: 2, text: 'Dry, dry, dry!', act: 'idle', fx: 'face' },
  soap: { mode: 'rub', len: 2, text: 'Wash, wash, wash!', act: 'idle', fx: 'face', foam: true },
}
const SPOTS = {
  mouth: [[40, 66], [58, 68], [49, 74], [34, 72], [64, 74]],
  hair: [[30, 16], [50, 8], [70, 16], [22, 30], [78, 30]],
  face: [[28, 40], [72, 38], [50, 26], [34, 62], [68, 62]],
}
type Phase = 'ask' | 'do' | 'thanks'

export default function Morning({ items, pool, act, onDone, miss }: StepProps) {
  const things = useMemo(() => MORNING_ASKS.map((w) => [...items, ...pool].find((i) => i.id === `clean_${w}`)).filter((i): i is Item => !!i), [items, pool])
  const order = useMemo(() => {
    const mine = shuffle(things.filter((t) => items.includes(t))), old = shuffle(things.filter((t) => !items.includes(t)))
    return [...mine, ...old]
  }, [things, items])
  const n = Math.min(act.n ?? 5, order.length)
  const shelf = useMemo(() => shuffle(things.map(toolOf)), [things])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<Phase>('ask')
  const [wrong, setWrong] = useState<string[]>([])
  const { speak, talk, alive } = useSpeak()
  const it = order[r]
  const key = it.id.replace('clean_', '')
  const job = JOBS[key]
  const ask = `cl_ask_${key}`

  useEffect(() => {
    setWrong([]); setPhase('ask'); sfx.pop()
    speak(r === 0 && how('morning'), ask)
  }, [r]) // eslint-disable-line

  const done = async () => {
    setPhase('thanks'); sfx.win()
    await said(play('pal_thanks'), 1000, 1900)
    if (!alive.current) return
    if (r + 1 < n) setR(r + 1)
    else onDone()
  }
  const pick = (t: Tool) => {
    if (phase !== 'ask') return
    if (t.id !== it.id) {
      if (wrong.includes(t.id)) return
      setWrong((w) => [...w, t.id]); sfx.bad(); miss()
      speak(things.find((x) => x.id === t.id)?.clip.w, 'pal_no', ask)
      return
    }
    reward(it, wrong.length === 0)
    sfx.ok(); setPhase('do')
    if (r === 0) speak(job.mode === 'hold' ? 'cl_do_squeeze' : how('morning_do'))
    else if (job.mode === 'hold') speak('cl_do_squeeze')
    else play()
  }
  const work = useWork(r, phase === 'do', job.mode, done, job.len)
  const p = phase === 'do' ? work.p : phase === 'thanks' ? 1 : 0
  const action = phase === 'thanks' ? 'nod' : phase === 'do' ? job.act : wrong.length && !talk ? 'shake' : talk ? 'talk' : 'idle'
  const mood: Mood = phase === 'thanks' ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = things.find((x) => x.id === wrong[wrong.length - 1])
  const again = () => { if (phase === 'ask') speak(ask) }

  return (
    <>
      <div className="move">
        <div className={`scene-card wide cl-card mo-card ph-${phase}`}>
          <div className="cl-stage mo-stage" data-drop="kid">
            <span className="mo-window" aria-hidden><i /></span>
            <div className={`mo-zone ${work.held ? 'held' : ''}`} {...mark(phase === 'do')} {...work.bind}>
              <span className="mo-glass">
                <KidFigure className="mo-kid" zoom="-84 -200 168 150" action={action} actionKey={r} label="Your friend" />
              </span>
              <span className="mo-fx" key={r} aria-hidden>
                {phase !== 'ask' && key !== 'toothpaste' && SPOTS[job.fx].slice(0, Math.floor(p * 5 + 0.01)).map(([x, y], i) => <i key={i} className={job.foam ? 'pb-foam' : 'cl-star'} style={{ left: `${x}%`, top: `${y}%` }} />)}
                {phase !== 'ask' && key === 'toothpaste' && <span className="mo-brush"><ThingSvg id="clean_toothbrush" /><b style={{ scale: `${0.15 + p * 0.85} 1` }} /></span>}
              </span>
              {phase === 'do' && <span ref={work.cursor} className={`cl-cursor ${work.held ? 'held' : ''} ${key}`} aria-hidden><ThingSvg id={it.id} /></span>}
            </div>
            <button type="button" className={`mo-bubble ${talk ? 'talk' : ''}`} onClick={again} aria-label="Hear it again">
              {phase === 'thanks' ? <b>Thank you!</b> : phase === 'do' ? <ThingSvg id={it.id} /> : wrong.length ? <b>{cap(it.en)}, please!</b> : <b className="q">?</b>}
            </button>
            {phase === 'do' && <Meter p={work.p} />}
          </div>
          <Tray tools={shelf} live={phase === 'ask'} wrong={wrong} want={it.id} zone="kid" hint={wrong.length > 1} used={phase === 'do' ? it.id : undefined} onPick={pick} cls="mo-shelf" />
          <button type="button" className="prompt on-stage cl-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'thanks' ? <b>Thank you!</b> : phase === 'do' ? <b>{job.text}</b> : wrong.length ? <><b>{cap(it.en)}</b>, please!</> : <>Listen! <b>What do I want?</b></>}</span>
          </button>
          <RoundDots n={n} at={r} won={phase === 'thanks'} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => { if (phase === 'ask') speak(how('morning'), ask) }}>
        {phase === 'thanks' ? <><E>Thank you!</E> Your friend is happy.</>
          : phase === 'do' ? <>Help your friend! {job.text}</>
            : last ? <>That is the <E>{last.en}</E>. Your friend wants the <E>{it.en}</E>.</>
              : <><E>Listen</E> to your friend. Give your friend the right thing.</>}
      </Coach>
    </>
  )
}
