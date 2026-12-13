import { type Ref, useEffect, useImperativeHandle, useRef } from 'react'

/* An embedded YouTube player (the sung songs). It is driven with the player's own postMessage protocol,
   so no script from YouTube runs in the app: we send play / pause and hear the state back. */
export type YouTubeHandle = { play: () => void; pause: () => void; restart: () => void }
/** state: 1 playing, 2 paused, 0 finished, 3 buffering · `start` / `end` (whole seconds) play only a part of the
    video · `onTime` hears where the player is, a few times a second while it plays (talking flashcards follow it) */
type YtProps = { id: string; title: string; onState?: (state: number) => void; onTime?: (t: number) => void; start?: number; end?: number; ref?: Ref<YouTubeHandle> }
export function YouTube({ id, title, onState, onTime, start, end, ref }: YtProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const cb = useRef(onState)
  cb.current = onState
  const tb = useRef(onTime)
  tb.current = onTime
  const send = (msg: object) => frame.current?.contentWindow?.postMessage(JSON.stringify(msg), '*')
  const cmd = (func: string, args: unknown[] = []) => send({ event: 'command', func, args })
  useImperativeHandle(ref, () => ({ play: () => cmd('playVideo'), pause: () => cmd('pauseVideo'), restart: () => { cmd('seekTo', [start ?? 0, true]); cmd('playVideo') } }))
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return
      try {
        const info = (typeof e.data === 'string' ? JSON.parse(e.data) : e.data)?.info
        if (typeof info?.currentTime === 'number') tb.current?.(info.currentTime)
        if (typeof info?.playerState === 'number') cb.current?.(info.playerState)
      } catch { /* not a player message */ }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [])
  // the player only reports its state once it has been told somebody listens
  const listen = () => { const ask = () => send({ event: 'listening', id: 1, channel: 'widget' }); ask(); setTimeout(ask, 1200) }
  return (
    <iframe ref={frame} onLoad={listen} title={title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
      src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&enablejsapi=1${start ? `&start=${start}` : ''}${end ? `&end=${end}` : ''}&origin=${encodeURIComponent(location.origin)}`} />
  )
}

/* The sung song as sound only: the player sits invisible over the stage while the app's own animation shows.
   A phone only lets a video start from a touch that lands on the player itself, so while `armed` the invisible
   player catches the tap on the big "sing" button drawn underneath it; once it plays it steps out of the way.
   It is three times the card and centred, so the tap always lands on the middle of the player (play), never on
   the links along its edges. */
export function SongSound({ armed, ...p }: { armed: boolean } & Parameters<typeof YouTube>[0]) {
  return <div className={`song-sound ${armed ? 'armed' : ''}`}><YouTube {...p} /></div>
}
