import { useEffect, useMemo, useState } from 'react'
import { KidFigure, isHeadPart } from '../components/KidFigure'
import { Coach, Icon, type Mood } from '../components/ui'
import { play, sfx, how } from '../lib/audio'
import { E, PRAISE, RoundDots, type StepProps, pick, reward, shuffle, useAlive, wait } from './shared'

/* "Where is your nose?" The child touches the right place on the companion. */
export function WhereIs({ items, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items.filter((i) => i.topic === 'body')).slice(0, act.n ?? 6), [items, act.n])
  const zoom = rounds.every((i) => isHeadPart(i.id.slice(5)))
  const [r, setR] = useState(0)
  const [bad, setBad] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const alive = useAlive()
  const it = rounds[r]
  const part = it.id.slice(5)
  useEffect(() => { setBad([]); setWon(false); play(r === 0 && how('where'), it.clip.f) }, [r]) // eslint-disable-line

  const tap = async (hit: string | undefined) => {
    if (won || !hit) return
    if (hit === part) {
      setWon(true); sfx.pop(); setTimeout(sfx.ok, 120)
      reward(it, bad.length === 0)
      await play(pick(PRAISE), it.clip.s)
      await wait(700)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setBad((b) => [...b, hit]); sfx.bad(); miss()
      play(`part_${hit}`, how('wrong'), it.clip.f)
    }
  }
  const last = bad[bad.length - 1]
  const mood: Mood = won ? 'cheer' : last ? 'oops' : 'idle'

  return (
    <>
      <div className="move">
        <div className="scene-card wide kid-card">
          <KidFigure className="kid-big" zoom={zoom} pad={zoom ? 2 : 5} onPart={tap} target={part} action={won ? `touch:${part}` : 'idle'} actionKey={r}
            glow={won ? undefined : bad.length >= 2 ? part : last} glowTone={bad.length >= 2 ? 'gold' : 'red'} label="Tap your friend" />
          <button type="button" className="prompt on-stage" onClick={() => play(it.clip.f)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>Where {/s$|feet|teeth/.test(part) ? 'are' : 'is'} your <b>{part}</b>?</span>
          </button>
          {(won || last) && <div className={`part-tag ${won ? 'ok' : ''}`} key={won ? 'ok' : last}>{won ? part : last}</div>}
          <RoundDots n={rounds.length} at={r} won={won} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(it.clip.f)}>
        {won ? <><E>{it.sentence}</E> Yes, well done!</>
          : bad.length >= 2 ? <>Look at the <E>glowing</E> part: <E>{part}</E>.</>
            : last ? <>That is <E>{last}</E>. Listen and try again!</>
              : <>Listen: <E>{it.prompt}</E> Tap the right place on your friend.</>}
      </Coach>
    </>
  )
}
