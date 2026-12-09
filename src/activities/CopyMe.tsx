import { useEffect, useMemo, useState } from 'react'
import { ItemStage } from '../components/Art'
import { Btn, Coach, Icon } from '../components/ui'
import { play, sfx, vi } from '../lib/audio'
import { actions } from '../lib/store'
import { E, RoundDots, type StepProps, shuffle } from './shared'

/* Total Physical Response: the character really performs the movement, the child copies it. */
const SECS = 6
export function CopyMe({ items, act, onDone }: StepProps) {
  const list = useMemo(() => shuffle(items).slice(0, act.n ?? 3), [items, act.n])
  const [k, setK] = useState(0)
  const [phase, setPhase] = useState<'ready' | 'go' | 'done'>('ready')
  const [left, setLeft] = useState(SECS)
  const it = list[k]
  const mv = it.move!
  const body = it.topic !== 'animals'

  useEffect(() => {
    setPhase('ready'); setLeft(SECS)
    play(k === 0 && vi(it.topic === 'body' ? 'touch' : body ? 'copy' : 'go'), mv.clip)
  }, [k]) // eslint-disable-line

  useEffect(() => {
    if (phase !== 'go') return
    if (left <= 0) {
      setPhase('done'); sfx.win()
      play('e_super', k === 0 && vi('move_done'))
      actions.addStars(1)
      actions.addSticker(it.id)
      return
    }
    const id = setTimeout(() => { sfx.tick(SECS - left); setLeft(left - 1) }, 1000)
    return () => clearTimeout(id)
  }, [phase, left]) // eslint-disable-line

  const start = () => {
    if (phase === 'go') return
    setLeft(SECS); setPhase('go')
    play(mv.action === 'roar' ? it.clip.n : 'e_go', mv.clip)
  }
  const action = phase === 'go' ? mv.action : phase === 'done' ? 'cheer' : 'idle'

  return (
    <>
      <div className="move">
        <div className="scene-card wide">
          <ItemStage item={it} action={action} actionKey={k} onTap={start} k={body ? 1.3 : 1.15} />
          <button type="button" className="prompt on-stage" onClick={() => play(mv.clip)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{mv.en}</span>
          </button>
          <div className="move-ctl">
            {phase === 'ready' && <Btn size="lg" icon="play" pulse onClick={start}>Go!</Btn>}
            {phase === 'go' && (
              <div className="count" aria-live="polite">
                <svg viewBox="0 0 80 80"><circle cx={40} cy={40} r={34} className="ring-bg" /><circle cx={40} cy={40} r={34} className="ring" style={{ strokeDashoffset: 214 * (1 - left / SECS) }} /></svg>
                <b>{left}</b>
              </div>
            )}
            {phase === 'done' && (
              <>
                <Btn tone="paper" icon="replay" onClick={start}>Lần nữa</Btn>
                <Btn tone="leaf" size="lg" icon="check" pulse onClick={() => (k + 1 < list.length ? setK(k + 1) : onDone())}>Xong rồi!</Btn>
              </>
            )}
          </div>
          <RoundDots n={list.length} at={k} won={phase === 'done'} onStage />
        </div>
      </div>
      <Coach mood={phase === 'done' ? 'cheer' : 'idle'} onTap={() => play(mv.clip)}>
        {phase === 'done' ? <><E>Super!</E> Bé vận động giỏi lắm!</>
          : phase === 'go' ? <>Đứng dậy làm theo nào! {mv.vi}</>
            : <><E>{mv.en}</E> Bấm <E>Go!</E> rồi làm theo bạn ấy nhé.</>}
      </Coach>
    </>
  )
}
