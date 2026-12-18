import { useEffect, useMemo, useState } from 'react'
import { useKid } from '../components/Art'
import { Btn, Coach, Icon, type Mood } from '../components/ui'
import { play, sfx, how } from '../lib/audio'
import { Stage } from '../scenes/Stage'
import { E, RoundDots, type StepProps, mark, reward, shuffle, useAlive, wait } from './shared'

/* Simon says: copy the action only when the command starts with "Simon says". */
export function SimonSays({ items, onDone, miss }: StepProps) {
  const kid = useKid()
  const rounds = useMemo(() => {
    const list = shuffle(items).slice(0, 6)
    const trick = new Set(shuffle(list.map((_, i) => i).slice(1)).slice(0, 2))
    return list.map((it, i) => ({ it, simon: !trick.has(i) }))
  }, [items])
  const [r, setR] = useState(0)
  const [state, setState] = useState<'ask' | 'do' | 'still' | 'oops'>('ask')
  const [tries, setTries] = useState(0)
  const alive = useAlive()
  const { it, simon } = rounds[r]
  const cue = simon ? `ss_${it.id.slice(4)}` : it.clip.w

  useEffect(() => {
    setState('ask'); setTries(0)
    play(r === 0 && 'e_simon', r === 0 && how('simon'), cue)
  }, [r]) // eslint-disable-line

  const answer = async (doIt: boolean) => {
    if (state !== 'ask' && state !== 'oops') return
    if (doIt === simon) {
      setState(simon ? 'do' : 'still'); sfx.ok()
      reward(it, tries === 0)
      await play(simon ? it.clip.w : 'e_listen', 'e_great')
      await wait(simon ? 1700 : 500)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setState('oops'); setTries(tries + 1); sfx.bad(); miss()
      await play(simon ? how('simon_yes') : 'e_nosimon', !simon && how('simon_no'), cue)
    }
  }
  const mood: Mood = state === 'oops' ? 'oops' : state === 'ask' ? 'idle' : 'cheer'
  const shown = state === 'do' || state === 'still'

  return (
    <>
      <div className="move">
        <div className="scene-card wide">
          <Stage animal={kid} scene="playground" action={state === 'do' ? it.move!.action : state === 'still' ? 'freeze' : state === 'oops' ? 'oops' : 'idle'} actionKey={r} k={1.3} className="stage" label={it.en} />
          <button type="button" className="prompt on-stage" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{shown ? <>{simon && <b>Simon says: </b>}{it.en}</> : 'Listen!'}</span>
          </button>
          <div className="move-ctl two">
            <Btn tone="leaf" size="lg" icon="run" {...mark(simon)} disabled={shown} onClick={() => answer(true)}>Do it!</Btn>
            <Btn tone="sea" size="lg" icon="snow" {...mark(!simon)} disabled={shown} onClick={() => answer(false)}>Stay still!</Btn>
          </div>
          <RoundDots n={rounds.length} at={r} won={shown} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(cue)}>
        {state === 'do' ? <>Yes! <E>Simon says: {it.en}</E> Now you do it too!</>
          : state === 'still' ? <><E>Good listening!</E> No Simon says, so we stay still.</>
            : state === 'oops' ? (simon ? <>I said <E>Simon says</E>. Listen again!</> : <>Oops, I did not say <E>Simon says</E>!</>)
              : <><E>Simon says</E>? Tap <E>Do it</E>. No Simon says? Tap <E>Stay still</E>!</>}
      </Coach>
    </>
  )
}
