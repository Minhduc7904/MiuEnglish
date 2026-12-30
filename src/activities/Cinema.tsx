import { useEffect, useRef, useState } from 'react'
import { Btn, Coach, Icon } from '../components/ui'
import { FILMS } from '../content/topics/noodle'
import { play, sfx, stop, how } from '../lib/audio'
import { music } from '../lib/music'
import { E, type StepProps, mark } from './shared'

/* Movie time: the last step of a video island. The island's own video (a file of the app, public/video) plays on a
   little cinema screen: the curtains open when it starts, and the child can watch it again or make it big. */
type State = 'ready' | 'playing' | 'paused' | 'ended' | 'error'
export function Cinema({ act, onDone }: StepProps) {
  const film = FILMS[act.video ?? ''] ?? FILMS.fruit
  const video = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<State>('ready')
  const base = `${import.meta.env.BASE_URL}video/${film.file}`

  useEffect(() => { music.hold(true); play(how('cinema')); return () => music.hold(false) }, [])

  const toggle = () => {
    const v = video.current
    if (!v || state === 'error') return
    if (v.paused) { stop(); sfx.tap(); if (v.ended) v.currentTime = 0; v.play().catch(() => setState('error')) }
    else v.pause()
  }
  const again = () => { const v = video.current; if (v) { stop(); v.currentTime = 0; v.play().catch(() => setState('error')) } }
  const big = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (!v) return
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {})
    else v.webkitEnterFullscreen?.() // iPhone
  }
  const open = state === 'playing' || state === 'paused'

  return (
    <>
      <div className="move">
        <div className={`scene-card wide cinema-card ${open ? 'open' : ''} st-${state}`}>
          <div className="cinema-top" aria-hidden><i /><i /><i /><i /><i /><i /><i /></div>
          <div className="cinema-mid"><div className="cinema-screen">
            <video ref={video} src={`${base}.mp4`} poster={`${base}.jpg`} playsInline preload="metadata" aria-label={film.title}
              onPlay={() => setState('playing')} onPause={(e) => { if (!e.currentTarget.ended) setState('paused') }}
              onEnded={() => { setState('ended'); sfx.win(); play('e_movie') }} onError={() => setState('error')} onClick={toggle} />
            <span className="cinema-curtain l" aria-hidden /><span className="cinema-curtain r" aria-hidden />
            {state !== 'playing' && state !== 'error' && (
              <button type="button" className="cinema-play" onClick={state === 'ended' ? again : toggle} aria-label={state === 'ended' ? 'Watch again' : 'Play the movie'}>
                <Icon name={state === 'ended' ? 'replay' : 'play'} size={54} />
              </button>
            )}
            {state === 'error' && <p className="cinema-oops">The movie cannot play right now. Ask Mom or Dad for help.</p>}
          </div></div>
          <div className="cinema-bar">
            <b>{film.title}</b>
            <span className="cinema-btns">
              {open && <Btn tone="paper" size="icon" icon="big" aria-label="Make the movie big" onClick={big} />}
              <Btn tone="leaf" icon="check" pulse={state === 'ended' || state === 'error'} {...mark(true)} className="cinema-done" onClick={() => { video.current?.pause(); onDone() }}>Done</Btn>
            </span>
          </div>
        </div>
      </div>
      <Coach mood={state === 'ended' ? 'cheer' : 'idle'} onTap={() => { if (state !== 'playing') play(how('cinema')) }}>
        {state === 'ended' ? <><E>That was fun!</E> Watch again, or tap <E>Done</E>.</>
          : state === 'playing' ? <>Sing along with your friends!</>
            : <><E>Movie time!</E> Tap the big button to watch.</>}
      </Coach>
    </>
  )
}
