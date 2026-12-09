import { useEffect, useRef, useState } from 'react'
import { useKid } from '../components/Art'
import { Btn, Coach, Icon } from '../components/ui'
import { SongSound, type YouTubeHandle } from '../components/YouTube'
import { play, sfx, stop, vi } from '../lib/audio'
import { SONGS, layout } from '../content/songs'
import { type SongRun, music, startSong } from '../lib/music'
import { actions } from '../lib/store'
import { Stage } from '../scenes/Stage'
import { E, RoundDots, type StepProps, shuffle } from './shared'

/* Freeze dance: dance while the song plays; when it stops, freeze like a statue and tap the snowflake. */
const TUNE = SONGS.skip
const TUNE_MAP = layout(TUNE)
const ROUNDS = 3
const FREEZE_MS = 4500
/* With a connection the dance music is a real sung song (Miu sings along only when she hears the words): the video
   sounds (kept out of sight under the app's own dancing friend), and the game pauses it at a surprise moment. Offline it falls back to the built-in tune below. */
const SUNG = SONGS.walking
const fast = () => import.meta.env.DEV && location.hash.includes('fast')
export function FreezeDance(p: StepProps) {
  const [video] = useState(() => !!SUNG.video && navigator.onLine && !fast())
  return video ? <VideoFreeze {...p} /> : <TuneFreeze {...p} />
}
function VideoFreeze({ onDone }: StepProps) {
  const kid = useKid()
  const moves = useRef(shuffle(['dance', 'wiggle', 'jump', 'march', 'hop'])).current
  const yt = useRef<YouTubeHandle>(null)
  const [r, setR] = useState(0)
  // wait: the song is not playing yet (the child taps Go) · dance · freeze · ok / late
  const [phase, setPhase] = useState<'wait' | 'dance' | 'freeze' | 'ok' | 'late'>('wait')
  const ph = useRef(phase)
  ph.current = phase
  const timer = useRef(0)
  useEffect(() => { music.hold(true); play(vi('freeze')); return () => { clearTimeout(timer.current); music.hold(false) } }, [])
  const onState = (st: number) => {
    if (st === 0) { yt.current?.restart(); return }
    if (st === 1 && ph.current === 'wait') {
      stop(); setPhase('dance')
      clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        yt.current?.pause(); sfx.freeze()
        setPhase('freeze'); play('act_freeze')
        timer.current = window.setTimeout(() => setPhase('late'), FREEZE_MS)
      }, 6000 + Math.random() * 4000)
    }
    if (st === 2 && ph.current === 'dance') { clearTimeout(timer.current); setPhase('wait') } // stopped by the system
  }
  const froze = () => {
    if (phase !== 'freeze') return
    clearTimeout(timer.current)
    setPhase('ok'); sfx.star(); actions.addStars(2); play('e_great')
  }
  const next = () => {
    if (r + 1 >= ROUNDS) { onDone(); return }
    stop(); setR(r + 1); setPhase('wait'); yt.current?.play() // if the phone refuses, the Go button is there to tap
  }
  const frozen = phase === 'freeze' || phase === 'ok' || phase === 'late'
  return (
    <>
      <div className="move">
        <div className={`scene-card wide sung ${frozen ? 'frozen' : ''}`}>
          <Stage animal={kid} scene="playground" action={phase === 'dance' ? moves[r] : frozen ? 'freeze' : 'idle'} actionKey={r} k={1.3} className="stage" label="Freeze dance" />
          <div className={`prompt on-stage ${frozen ? 'ice' : ''}`}>
            <span className="say"><Icon name={frozen ? 'snow' : 'note'} size={28} /></span>
            <span>{frozen ? 'Freeze!' : phase === 'dance' ? <>Dance! <small className="tune">{SUNG.title}</small></> : 'Freeze dance'}</span>
          </div>
          {phase === 'wait' && <div className="tap-cta" aria-hidden><Btn size="lg" icon="play" pulse tabIndex={-1}>Go!</Btn></div>}
          <SongSound ref={yt} armed={phase === 'wait'} id={SUNG.video!} title="Bật nhạc để nhảy" onState={onState} />
          <div className="move-ctl two">
            {phase === 'freeze' && (
              <button type="button" className="snowflake" onClick={froze} aria-label="Bé đã đứng im">
                <svg viewBox="0 0 80 80" aria-hidden><circle cx={40} cy={40} r={36} className="ring-bg" /><circle cx={40} cy={40} r={36} className="ring melt" style={{ animationDuration: `${FREEZE_MS}ms` }} /></svg>
                <Icon name="snow" size={54} />
              </button>
            )}
            {(phase === 'ok' || phase === 'late') && <Btn tone="leaf" size="lg" icon={r + 1 < ROUNDS ? 'note' : 'check'} pulse onClick={next}>{r + 1 < ROUNDS ? 'Nhảy tiếp!' : 'Xong rồi!'}</Btn>}
            {phase === 'wait' && <Btn tone="paper" icon="right" onClick={onDone}>Bỏ qua</Btn>}
          </div>
          <RoundDots n={ROUNDS} at={r} won={phase === 'ok' || phase === 'late'} onStage />
        </div>
      </div>
      <Coach mood={phase === 'ok' ? 'cheer' : 'idle'}>
        {phase === 'wait' ? <>Bấm <E>Go!</E> để bật nhạc rồi <E>nhảy</E> nào! Nhạc dừng thì <E>đứng im như tượng</E> nhé.</>
          : phase === 'dance' ? <><E>Dance!</E> Vừa hát vừa nhảy cùng bạn nào!</>
            : phase === 'freeze' ? <><E>Freeze!</E> Đứng im, rồi chạm vào bông tuyết!</>
              : phase === 'ok' ? <>Bé đứng im giỏi quá! <E>Great job!</E></>
                : <>Lần sau nhạc dừng, bé nhớ đứng im thật nhanh nhé!</>}
      </Coach>
    </>
  )
}
function TuneFreeze({ onDone }: StepProps) {
  const kid = useKid()
  const moves = useRef(shuffle(['dance', 'wiggle', 'jump', 'march', 'hop'])).current
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<'ready' | 'dance' | 'freeze' | 'ok' | 'late'>('ready')
  const timer = useRef(0)
  const run = useRef<SongRun | null>(null)
  const from = useRef(0) // the song picks up at the line after the one it was cut off in
  const cut = () => {
    const r = run.current
    if (!r) return
    const p = r.pos() % TUNE_MAP.total
    from.current = (TUNE_MAP.lines.findIndex((l) => p < l.end) + 1) % TUNE_MAP.lines.length
    r.stop(); run.current = null
  }
  useEffect(() => { play(vi('freeze')); return () => { clearTimeout(timer.current); cut(); music.hold(false) } }, [])

  const dance = () => {
    music.hold(true); cut()
    run.current = startSong(TUNE, { loop: true, fromLine: from.current })
    setPhase('dance')
    play('e_dance')
    timer.current = window.setTimeout(() => {
      cut(); sfx.freeze()
      setPhase('freeze')
      play('act_freeze')
      timer.current = window.setTimeout(() => setPhase('late'), FREEZE_MS)
    }, import.meta.env.DEV && location.hash.includes('fast') ? 900 : 5200 + Math.random() * 3200)
  }
  const froze = () => {
    if (phase !== 'freeze') return
    clearTimeout(timer.current)
    setPhase('ok'); sfx.star(); actions.addStars(2)
    play('e_great')
  }
  const next = () => {
    if (r + 1 < ROUNDS) { setR(r + 1); dance() }
    else { music.hold(false); onDone() }
  }
  const frozen = phase === 'freeze' || phase === 'ok' || phase === 'late'

  return (
    <>
      <div className="move">
        <div className={`scene-card wide ${frozen ? 'frozen' : ''}`}>
          <Stage animal={kid} scene="playground" action={phase === 'dance' ? moves[r] : frozen ? 'freeze' : 'idle'} actionKey={r} k={1.3} className="stage" label="Freeze dance" />
          <div className={`prompt on-stage ${frozen ? 'ice' : ''}`}>
            <span className="say"><Icon name={frozen ? 'snow' : 'note'} size={28} /></span>
            <span>{frozen ? 'Freeze!' : phase === 'dance' ? <>Dance! <small className="tune">{TUNE.title}</small></> : 'Freeze dance'}</span>
          </div>
          <div className="move-ctl two">
            {phase === 'ready' && <Btn size="lg" icon="play" pulse onClick={dance}>Go!</Btn>}
            {phase === 'freeze' && (
              <button type="button" className="snowflake" data-correct={import.meta.env.DEV ? '' : undefined} onClick={froze} aria-label="Bé đã đứng im">
                <svg viewBox="0 0 80 80" aria-hidden><circle cx={40} cy={40} r={36} className="ring-bg" /><circle cx={40} cy={40} r={36} className="ring melt" style={{ animationDuration: `${FREEZE_MS}ms` }} /></svg>
                <Icon name="snow" size={54} />
              </button>
            )}
            {(phase === 'ok' || phase === 'late') && <Btn tone="leaf" size="lg" icon={r + 1 < ROUNDS ? 'note' : 'check'} pulse onClick={next}>{r + 1 < ROUNDS ? 'Nhảy tiếp!' : 'Xong rồi!'}</Btn>}
          </div>
          <RoundDots n={ROUNDS} at={r} won={phase === 'ok' || phase === 'late'} onStage />
        </div>
      </div>
      <Coach mood={phase === 'ok' ? 'cheer' : 'idle'}>
        {phase === 'ready' ? <>Nhạc bật thì bé <E>nhảy</E>. Nhạc tắt thì <E>đứng im như tượng</E> rồi chạm bông tuyết nhé!</>
          : phase === 'dance' ? <><E>Dance!</E> Đứng dậy nhảy cùng bạn nào!</>
            : phase === 'freeze' ? <><E>Freeze!</E> Đứng im, rồi chạm vào bông tuyết!</>
              : phase === 'ok' ? <>Bé đứng im giỏi quá! <E>Great job!</E></>
                : <>Lần sau nhạc tắt, bé nhớ đứng im thật nhanh nhé!</>}
      </Coach>
    </>
  )
}
