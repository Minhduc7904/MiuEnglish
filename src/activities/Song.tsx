import { useEffect, useRef, useState } from 'react'
import { useKid } from '../components/Art'
import { Btn, Coach, Icon } from '../components/ui'
import { SONGS } from '../content/songs'
import { play, sfx, stop, vi } from '../lib/audio'
import { music, tune } from '../lib/music'
import { actions } from '../lib/store'
import { Stage } from '../scenes/Stage'
import { E, type StepProps } from './shared'

/* Karaoke: the melody plays, the words light up, the companion does the actions on the beat. */
const HIT: Record<string, () => void> = { clap: sfx.clap, stomp: sfx.stomp, nod: () => sfx.tick(4) }
export function Song({ act, onDone }: StepProps) {
  const kid = useKid()
  const song = SONGS[act.song ?? 'happy']
  const [li, setLi] = useState(-1) // -1 ready, lines.length finished
  const [wi, setWi] = useState(0)
  const [hit, setHit] = useState<{ a: string; k: number } | null>(null)
  const timers = useRef<number[]>([])
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => { play('e_sing', vi('song')); return () => { clear(); music.hold(false) } }, [])

  useEffect(() => {
    if (li < 0 || li >= song.lines.length) return
    const line = song.lines[li]
    const beat = 60 / song.bpm
    const fast = import.meta.env.DEV && location.hash.includes('fast') ? 0.05 : 1
    const len = fast === 1 ? tune(line.notes, song.bpm) : line.notes.reduce((a, n) => a + n[1], 0) * beat
    if (fast === 1) play(line.clip)
    setWi(0); setHit(null)
    const at = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms * fast))
    line.words.forEach((_, i) => at(((line.sing * beat * 1000) / line.words.length) * i, () => setWi(i + 1)))
    line.hits?.forEach((h, i) => at(h.beat * beat * 1000, () => { setHit({ a: h.action, k: li * 10 + i }); HIT[h.action]?.() }))
    at(len * 1000, () => {
      if (li + 1 === song.lines.length) { sfx.win(); actions.addStars(3); music.hold(false); play('e_hooray') }
      setLi(li + 1)
    })
    return clear
  }, [li]) // eslint-disable-line

  const start = () => { stop(); music.hold(true); setLi(0) }
  const line = song.lines[Math.max(0, Math.min(li, song.lines.length - 1))]
  const singing = li >= 0 && li < song.lines.length
  const done = li >= song.lines.length
  const action = done ? 'cheer' : !singing ? 'idle' : hit ? `${hit.a}!` : line.during ?? 'walk'

  return (
    <>
      <div className="move">
        <div className="scene-card wide">
          <Stage animal={kid} scene="playground" action={action} actionKey={hit?.k ?? -li} k={1.25} className="stage" label={song.title} />
          <div className="lyrics" aria-live="off">
            <small><Icon name="note" size={18} /> {song.title}</small>
            <p>{singing ? line.words.map((w, i) => <span key={i} className={i < wi ? 'sung' : ''}>{w} </span>) : done ? 'Hooray!' : 'Ready to sing?'}</p>
          </div>
          <div className={`move-ctl ${singing ? 'side' : 'two'}`}>
            {li < 0 && <Btn size="lg" icon="note" pulse onClick={start}>Hát nào!</Btn>}
            {singing && <Btn tone="paper" icon="right" onClick={() => { clear(); stop(); music.hold(false); onDone() }}>Bỏ qua</Btn>}
            {done && (
              <>
                <Btn tone="paper" icon="replay" onClick={start}>Hát lại</Btn>
                <Btn tone="leaf" size="lg" icon="check" pulse onClick={onDone}>Xong rồi!</Btn>
              </>
            )}
          </div>
          {singing && <div className="round-dots on-stage low">{[0, 1, 2].map((v) => <i key={v} className={Math.floor(li / 4) > v ? 'ok' : Math.floor(li / 4) === v ? 'now' : ''} />)}</div>}
        </div>
      </div>
      <Coach mood={done ? 'cheer' : 'idle'}>
        {done ? <>Bé hát hay quá! <E>Hooray!</E></> : singing ? <>Hát theo và <E>làm động tác</E> cùng bạn nào!</> : <>Mình cùng hát bài <E>If You're Happy</E> nhé. Bấm <E>Hát nào!</E></>}
      </Coach>
    </>
  )
}
