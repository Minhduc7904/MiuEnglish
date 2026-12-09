import { useEffect, useMemo, useState } from 'react'
import { useKid } from '../components/Art'
import { Btn, Coach, Icon, type Mood } from '../components/ui'
import { play, sfx, vi } from '../lib/audio'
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
    play(r === 0 && 'e_simon', r === 0 && vi('simon'), cue)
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
      await play(simon ? vi('simon_yes') : 'e_nosimon', !simon && vi('simon_no'), cue)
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
            <span>{shown ? <>{simon && <b>Simon says: </b>}{it.en}</> : 'Nghe kỹ nhé!'}</span>
          </button>
          <div className="move-ctl two">
            <Btn tone="leaf" size="lg" icon="run" {...mark(simon)} disabled={shown} onClick={() => answer(true)}>Làm theo!</Btn>
            <Btn tone="sea" size="lg" icon="snow" {...mark(!simon)} disabled={shown} onClick={() => answer(false)}>Đứng im!</Btn>
          </div>
          <RoundDots n={rounds.length} at={r} won={shown} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(cue)}>
        {state === 'do' ? <>Đúng rồi! <E>Simon says: {it.en}</E> Bé làm theo bạn nào!</>
          : state === 'still' ? <><E>Good listening!</E> Foxy không nói Simon says nên mình đứng im.</>
            : state === 'oops' ? (simon ? <>Có <E>Simon says</E> đó. Bé nghe lại nhé!</> : <>Ơ, Foxy chưa nói <E>Simon says</E> mà!</>)
              : <>Có <E>Simon says</E> thì bấm <E>Làm theo</E>. Không có thì bấm <E>Đứng im</E>!</>}
      </Coach>
    </>
  )
}
