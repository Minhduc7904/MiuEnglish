import { useEffect, useMemo, useRef, useState } from 'react'
import { Person } from '../../characters/people'
import { ThingSvg } from '../../characters/things'
import { Coach, Icon, type Mood } from '../../components/ui'
import { JOB_IDS, JOB_KIT } from '../../content/big/jobs'
import { item } from '../../content/islands'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { drag } from '../drag'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive } from '../shared'
import { said } from '../stock'

/* Dress for work. A person in plain clothes says "I am a firefighter." Hats and tools of three jobs lie on the bench:
   the child drags the right hat and the right tool onto the person (a tap works too). With both on, the person stands
   there in full uniform and cheers. Nothing on screen says which job it is until the child has made one wrong try. */
type Piece = { id: string; job: Item; slot: 'hat' | 'tool' }
const pieces = (job: Item): Piece[] => [{ id: JOB_KIT[job.id].hat, job, slot: 'hat' }, { id: JOB_KIT[job.id].tool, job, slot: 'tool' }]

export default function Uniform({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => {
    const mine = items.filter((i) => JOB_KIT[i.id])
    const known = [...new Set([...mine, ...pool.filter((i) => JOB_KIT[i.id])])]
    const all = known.length >= 3 ? known : JOB_IDS.map(item)
    return shuffle(mine.length >= 2 ? mine : all).slice(0, act.n ?? 4).map((job) => ({ job, tray: shuffle([job, ...shuffle(all.filter((o) => o.id !== job.id)).slice(0, 2)].flatMap(pieces)) }))
  }, [items, pool, act.n])
  const [r, setR] = useState(0)
  const [on, setOn] = useState<string[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const [done, setDone] = useState(false)
  const [move, setMove] = useState({ a: 'talk', k: 0 })
  const got = useRef<string[]>([])
  const turn = useRef(0)
  const alive = useAlive()
  const { job, tray } = rounds[r]
  const who = JOB_KIT[job.id].who
  const act1 = (a: string) => setMove((m) => ({ a, k: m.k + 1 }))
  const speak = async (a: string, min: number, max: number, ...clips: Parameters<typeof play>) => {
    const t = ++turn.current
    act1(a)
    await said(play(...clips), min, max)
    if (alive.current && turn.current === t) act1('idle')
  }

  useEffect(() => {
    got.current = []
    setOn([]); setWrong([]); setDone(false); sfx.pop()
    speak('talk', 700, r === 0 ? 9000 : 3500, r === 0 && how('uniform'), job.clip.s)
  }, [r]) // eslint-disable-line

  const give = (p: Piece) => {
    if (done || got.current.includes(p.id) || wrong.includes(p.id)) return
    if (p.job.id !== job.id) {
      setWrong((w) => [...w, p.id]); sfx.bad(); miss()
      speak('shake', 900, 4500, 'jb_notmine', job.clip.s)
      return
    }
    got.current = [...got.current, p.id]
    setOn(got.current); sfx.pop()
    if (got.current.length < 2) { turn.current++; act1('clap!'); return }
    finish()
  }
  const finish = async () => {
    const t = ++turn.current
    setDone(true); act1('cheer'); sfx.win()
    reward(job, wrong.length === 0)
    await said(play('e_yes', job.clip.s), 1300, 3200)
    if (!alive.current || turn.current !== t) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }

  const peek = wrong.length > 0 || done
  const worn = done ? ['tool'] : ['plain', ...tray.filter((p) => on.includes(p.id)).map((p) => p.slot)]
  const mood: Mood = done ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const again = () => { if (!done) speak('talk', 500, 3500, job.clip.s) }

  return (
    <>
      <div className="move">
        <div className={`scene-card wide un-card ${done ? 'done' : ''}`}>
          <div className="un-room" aria-hidden><i className="un-mirror" /><i className="un-hooks" /></div>
          <button type="button" className="prompt on-stage un-prompt" onClick={again}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{peek ? <>I am a <b>{job.en}</b>{done ? '!' : '.'}</> : <>Listen! <b>Who am I?</b></>}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={done} onStage />
          <button type="button" className="un-stage" data-drop="person" onClick={again} aria-label="The person">
            <Person key={job.id} id={who} action={move.a} actionKey={move.k} worn={worn} className="un-person" />
            {done && <span className="un-sparks" key={r} aria-hidden>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <i key={i} style={{ rotate: `${i * 45}deg` }} />)}</span>}
          </button>
          <div className="un-tray" key={r}>
            {tray.map((p, k) => {
              const used = on.includes(p.id), bad = wrong.includes(p.id)
              return (
                <button key={p.id} type="button" {...(done || used ? {} : tag(p.job.id === job.id))} className={`un-thing ${used ? 'used' : ''} ${bad ? 'wrong' : ''} ${done ? 'rest' : ''}`} style={{ animationDelay: `${k * 0.05}s` }}
                  aria-label={`Thing ${k + 1}`} onClick={() => give(p)}
                  {...drag({ part: 'svg', off: done || used || bad, onStart: sfx.tap, onDrop: ({ zone }) => { if (zone === 'person') give(p) } })}>
                  <ThingSvg id={p.id} />
                  {bad && <span className="tag">{p.job.en}</span>}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how('uniform'), job.clip.s)}>
        {done ? <>Yes! <E>I am a {job.en}.</E></>
          : wrong.length ? <>No, that is not mine. <E>I am a {job.en}.</E></>
            : on.length ? <>Good! Now one more thing.</>
              : <><E>Listen!</E> Drag the right hat and the right tool to your friend.</>}
      </Coach>
    </>
  )
}
