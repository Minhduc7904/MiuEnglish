import { type Ref, useEffect, useImperativeHandle, useRef } from 'react'

/* An embedded YouTube player (the sung songs). It is driven with the player's own postMessage protocol,
   so no script from YouTube runs in the app: we send play / pause and hear the state back. */
export type YouTubeHandle = { play: () => void; pause: () => void; restart: () => void }
/** state: 1 playing, 2 paused, 0 finished, 3 buffering */
export function YouTube({ id, title, onState, ref }: { id: string; title: string; onState?: (state: number) => void; ref?: Ref<YouTubeHandle> }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const cb = useRef(onState)
  cb.current = onState
  const send = (msg: object) => frame.current?.contentWindow?.postMessage(JSON.stringify(msg), '*')
  const cmd = (func: string, args: unknown[] = []) => send({ event: 'command', func, args })
  useImperativeHandle(ref, () => ({ play: () => cmd('playVideo'), pause: () => cmd('pauseVideo'), restart: () => { cmd('seekTo', [0, true]); cmd('playVideo') } }))
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return
      try {
        const st = (typeof e.data === 'string' ? JSON.parse(e.data) : e.data)?.info?.playerState
        if (typeof st === 'number') cb.current?.(st)
      } catch { /* not a player message */ }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [])
  // the player only reports its state once it has been told somebody listens
  const listen = () => { const ask = () => send({ event: 'listening', id: 1, channel: 'widget' }); ask(); setTimeout(ask, 1200) }
  return (
    <iframe ref={frame} onLoad={listen} title={title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
      src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`} />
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
