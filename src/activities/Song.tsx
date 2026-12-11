import { useEffect, useMemo, useRef, useState } from 'react'
import { type AnimalId, CHARS } from '../characters'
import { NumberTile } from '../characters/props'
import { Rig } from '../rig/Rig'
import { useKid } from '../components/Art'
import { SongSound } from '../components/YouTube'
import { Btn, Coach, Icon } from '../components/ui'
import { type Song as SongData, SONGS, layout, videoOnly } from '../content/songs'
import { play, sfx, stop, vi } from '../lib/audio'
import { type SongRun, music, startSong } from '../lib/music'
import { actions } from '../lib/store'
import { Stage } from '../scenes/Stage'
import { E, type StepProps } from './shared'

/* Karaoke: the song plays, each syllable lights up on its own note, the companion does the actions on the beat. */
const HIT: Record<string, () => void> = { clap: sfx.clap, stomp: sfx.stomp, nod: () => sfx.tick(4) }
const oneShot = (a: string) => (a.includes(':') ? a : `${a}!`) // "touch:nose" is held until the next beat
/** n monkeys jumping on a bed (each one a little out of step), and the one who fell off */
function MonkeyBed({ n, action, fallen }: { n: number; action: string; fallen: boolean }) {
  const d = CHARS.monkey
  const anims = useMemo(() => [0, 1, 2, 3, 4, 5].map((i) => (t: number, at: number, a: string) => d.animate(t + i * 1.7, at + i * 0.19, a)), [d])
  return (
    <>
      <rect x={-196} y={-18} width={16} height={20} rx={4} fill="#7a4520" /><rect x={180} y={-18} width={16} height={20} rx={4} fill="#7a4520" />
      <path d="M-204 -20 v-92 q0 -16 16 -16 h4 q16 0 16 16 v92z" fill="#b9743a" stroke="#7a4520" strokeWidth={4} />
      <rect x={-200} y={-34} width={400} height={22} rx={8} fill="#b9743a" stroke="#7a4520" strokeWidth={4} />
      <rect x={-176} y={-56} width={368} height={28} rx={13} fill="#fff" stroke="#c3d2e6" strokeWidth={4} />
      <path d="M-40 -56 h232 v28 h-232z" fill="#8fc9ff" opacity={0.55} />
      <rect x={-168} y={-72} width={66} height={24} rx={11} fill="#ffe9a8" stroke="#dba640" strokeWidth={3.5} />
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${(i - (n - 1) / 2) * 62 + 24} -54) scale(0.48)`}>
          <Rig animator={anims[i]} action={action}><d.Art /></Rig>
        </g>
      ))}
      {fallen && (
        <g className="fallen" transform="translate(250 4) scale(0.48)">
          <Rig animator={anims[5]} action="oops"><d.Art /></Rig>
          <path className="bump" d="M0 -196 l3 6 6.500 1 -4.700 4.600 1.100 6.500 -5.900 -3.100 -5.900 3.100 1.100 -6.500 -4.700 -4.600 6.500 -1z" fill="#ffd34d" stroke="#d99a00" strokeWidth={2} transform="translate(-34 20) scale(1.6)" />
        </g>
      )}
      {n > 0 && <g transform="translate(-232 -168) scale(0.62)"><NumberTile n={n} r={-6} /></g>}
    </>
  )
}
/* The app's own scene for a song, from its `cast`: the companion in the middle doing the song's action, the friends
   beside it (each a little out of step, turned towards the middle). Everybody moves by rig actions only. A phone held
   upright shows a narrow slice of the stage, so only the two nearest friends stand there. */
const HOP = ['jump', 'roar', 'stomp'] // moves a friend can do on the spot; the others cheer
const SPOTS = { wide: [-112, 112, -200, 200], tall: [-86, 86] }
function useWide() {
  const [wide, setWide] = useState(() => matchMedia('(min-aspect-ratio: 1/1)').matches)
  useEffect(() => {
    const m = matchMedia('(min-aspect-ratio: 1/1)'), on = () => setWide(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return wide
}
function Friend({ id, i, x, k, live, done, flip }: { id: AnimalId; i: number; x: number; k: number; live: boolean; done: boolean; flip?: boolean }) {
  const d = CHARS[id]
  const anim = useMemo(() => (t: number, at: number, a: string) => d.animate(t + i * 1.7, at + i * 0.23, a), [d, i])
  return (
    <g transform={`translate(${x} 0) scale(${flip ? -k : k} ${k})`}>
      <Rig animator={anim} action={live ? (HOP.includes(d.move) ? d.move : 'cheer') : done ? 'cheer' : 'idle'}><d.Art /></Rig>
    </g>
  )
}
/** `action` is what the companion does; `live` = the song is sounding, `done` = it has just finished */
function Scene({ song, action, actionKey, live, done }: { song: SongData; action: string; actionKey?: number; live: boolean; done: boolean }) {
  const kid = useKid()
  const wide = useWide()
  const cast = typeof song.cast === 'object' ? song.cast : { scene: 'playground' as const }
  const who = cast.who ?? []
  const lone = live ? CHARS[who[0] ?? kid].move : done ? 'cheer' : 'idle'
  if (cast.kid === false && who.length === 1) return <Stage animal={who[0]} scene={cast.scene} action={lone} k={1.2} className="stage" label={song.title} />
  if (cast.kid === false) {
    // a row of friends on their own (five little ducks)
    const gap = Math.min(64, 250 / who.length)
    return (
      <Stage animal={who[0]} scene={cast.scene} k={wide ? 1.3 : 1.1} className="stage" label={song.title}
        custom={who.map((id, i) => <Friend key={i} id={id} i={i} x={(i - (who.length - 1) / 2) * gap} k={0.46} live={live} done={done} />)} />
    )
  }
  if (!who.length) return <Stage animal={kid} scene={cast.scene} action={action} actionKey={actionKey} k={1.25} className="stage" label={song.title} />
  const spots = wide ? SPOTS.wide : SPOTS.tall
  const me = CHARS[kid]
  return (
    <Stage animal={kid} scene={cast.scene} k={wide ? 1.05 : 1.1} className="stage" label={song.title}
      custom={
        <>
          {who.slice(0, spots.length).map((id, i) => <Friend key={i} id={id} i={i + 1} x={spots[i]} k={wide ? 0.6 : 0.5} live={live} done={done} flip={spots[i] > 0} />)}
          <Rig animator={me.animate} action={action} actionKey={actionKey}><me.Art /></Rig>
        </>
      } />
  )
}
/* Miu sings along only when she can hear the words, so a song with a real sung version plays its sound (the official
   upload, embedded from YouTube and kept out of sight) under the app's own animation. The built-in karaoke is the
   fallback: offline, or when the embed cannot load. A song without note data has no karaoke: offline it can only
   say that it needs the network.
   `corner` (the Song corner): the song ends with "sing again" and "another song" instead of "done". */
const fastDev = () => import.meta.env.DEV && location.hash.includes('fast')
const canVideo = (song: SongData) => !!song.video && navigator.onLine && !fastDev()
type SongProps = StepProps & { corner?: boolean }
export function Song(p: SongProps) {
  const song = SONGS[p.act.song ?? 'happy'] ?? SONGS.happy
  const only = videoOnly(song)
  const [karaoke, setKaraoke] = useState(() => !canVideo(song))
  if (!karaoke) return <VideoSong song={song} corner={p.corner} onDone={p.onDone} onKaraoke={only ? undefined : () => setKaraoke(true)} />
  if (only) return <NeedNet song={song} onDone={p.onDone} onVideo={() => setKaraoke(false)} />
  return <Karaoke {...p} onVideo={canVideo(song) ? () => setKaraoke(false) : undefined} />
}
/* A sung-only song with no connection. "Try again" looks once more; when there is still no network the way out
   ("skip") lights up. */
function NeedNet({ song, onDone, onVideo }: { song: SongData; onDone: () => void; onVideo: () => void }) {
  const [tried, setTried] = useState(false)
  const back = useRef(onVideo)
  back.current = onVideo
  useEffect(() => {
    play(vi('need_net'))
    const on = () => { if (canVideo(song)) back.current() }
    window.addEventListener('online', on)
    return () => window.removeEventListener('online', on)
  }, [song])
  const retry = () => { if (canVideo(song)) onVideo(); else { setTried(true); play(vi('need_net')) } }
  return (
    <>
      <div className="move">
        <div className="scene-card wide song-nonet">
          <Scene song={song} action="idle" live={false} done={false} />
          <div className="lyrics" aria-live="polite">
            <small><Icon name="note" size={18} /> {song.title}</small>
            <p className="nonet-msg">Bài hát này cần có mạng</p>
          </div>
          <div className="move-ctl two">
            <Btn icon="replay" onClick={retry}>Thử lại</Btn>
            <Btn tone={tried ? 'leaf' : 'paper'} icon="right" pulse={tried} onClick={onDone}>Bỏ qua</Btn>
          </div>
        </div>
      </div>
      <Coach mood="oops">Bài này <E>cần có mạng</E>. Bé nhờ ba mẹ bật mạng giúp nhé!</Coach>
    </>
  )
}
function VideoSong({ song, corner, onDone, onKaraoke }: { song: SongData; corner?: boolean; onDone: () => void; onKaraoke?: () => void }) {
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [take, setTake] = useState(0) // "sing again" brings a fresh player, so the next tap starts it from the top
  useEffect(() => { music.hold(true); play('e_sing', vi('song')); return () => music.hold(false) }, [])
  const onState = (st: number) => {
    if (st === 1) { stop(); setPlaying(true); setEnded(false) }
    if (st === 2) setPlaying(false)
    if (st === 0) { setPlaying(false); setEnded(true); sfx.win(); actions.addStars(3) }
  }
  const cast = typeof song.cast === 'object' ? song.cast : undefined
  const action = ended ? 'cheer' : playing ? cast?.action ?? 'dance' : 'idle'
  return (
    <>
      <div className="move">
        <div className="scene-card wide sung">
          {song.cast === 'monkeys'
            ? <Stage animal="monkey" scene="playground" k={1.2} className="stage" label={song.title} custom={<MonkeyBed n={5} action={playing ? 'jump' : 'idle'} fallen={false} />} />
            : <Scene song={song} action={action} live={playing} done={ended} />}
          <div className="lyrics" aria-live="off">
            <small><Icon name="note" size={18} /> {song.title}</small>
            <p className={playing ? 'sung' : ''}>{ended ? 'Hooray!' : playing ? 'Sing along!' : 'Ready to sing?'}</p>
          </div>
          {!playing && !ended && <div className="tap-cta" aria-hidden><Btn size="lg" icon="note" pulse tabIndex={-1}>Hát nào!</Btn></div>}
          <SongSound key={take} armed={!playing && !ended} id={song.video!} title={`Hát bài ${song.title}`} onState={onState} />
          <div className={`move-ctl ${playing ? 'side' : 'two'}`}>
            {!playing && !ended && onKaraoke && <Btn tone="paper" icon="note" onClick={onKaraoke}>Karaoke</Btn>}
            {ended && corner && <Btn tone="paper" icon="replay" onClick={() => { setEnded(false); setTake(take + 1) }}>Hát lại</Btn>}
            <Btn tone={ended ? 'leaf' : 'paper'} size={ended ? 'lg' : undefined} icon={ended ? (corner ? 'note' : 'check') : 'right'} pulse={ended} onClick={onDone}>{ended ? (corner ? 'Bài khác' : 'Xong rồi!') : corner ? 'Bài khác' : 'Bỏ qua'}</Btn>
          </div>
        </div>
      </div>
      <Coach mood={ended ? 'cheer' : 'idle'}>
        {ended ? <>Bé hát hay quá! <E>Hooray!</E></> : playing ? <>Hát theo và <E>nhảy</E> cùng bạn nào!</> : <>Mình cùng hát bài <E>{song.title}</E> nhé. Bấm <E>Hát nào!</E></>}
      </Coach>
    </>
  )
}
function Karaoke({ act, onDone, onVideo, corner }: SongProps & { onVideo?: () => void }) {
  const song = SONGS[act.song ?? 'happy']
  const map = useMemo(() => layout(song), [song])
  const [li, setLi] = useState(-1) // -1 ready, lines.length finished
  const [wi, setWi] = useState(0) // syllables of this line already sung
  const [hit, setHit] = useState<{ a: string; k: number } | null>(null)
  const run = useRef<SongRun | null>(null)
  const end = () => { run.current?.stop(); run.current = null }
  useEffect(() => { play('e_sing', vi('song')); return () => { end(); music.hold(false) } }, [])

  const singing = li >= 0 && li < song.lines.length
  // one clock for everything: each frame asks the music where it is, and the words and actions follow
  useEffect(() => {
    if (!singing) return
    let raf = 0
    const seen = { li: -1, wi: -1, hit: -1 }
    const frame = () => {
      const r = run.current
      if (!r) return
      const p = r.pos() + 0.02
      if (p >= map.total) {
        end(); sfx.win(); actions.addStars(3); music.hold(false); play('e_hooray')
        setLi(song.lines.length)
        return
      }
      let l = 0
      while (l + 1 < map.lines.length && map.lines[l + 1].start <= p) l++
      const m = map.lines[l]
      const w = m.syl.filter((t) => t <= p).length
      const h = m.hits.filter((x) => x.t <= p).length - 1
      if (l !== seen.li) { seen.li = l; seen.hit = -1; setLi(l); setHit(null) }
      if (w !== seen.wi) { seen.wi = w; setWi(w) }
      if (h !== seen.hit) {
        seen.hit = h
        if (h >= 0) { const a = m.hits[h].action; setHit({ a, k: l * 10 + h }); (HIT[a] ?? (() => {}))() }
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [singing]) // eslint-disable-line

  const start = () => {
    stop(); end(); music.hold(true)
    run.current = startSong(song, { speed: import.meta.env.DEV && location.hash.includes('fast') ? 20 : 1 })
    setWi(0); setHit(null); setLi(0)
  }
  const line = song.lines[Math.max(0, Math.min(li, song.lines.length - 1))]
  const done = li >= song.lines.length
  const words = useMemo(() => { let k = 0; return line.words.map((w) => w.split('-').map((text) => ({ text, k: k++ }))) }, [line])
  const action = done ? 'cheer' : !singing ? 'idle' : hit ? oneShot(hit.a) : line.during ?? 'walk'

  return (
    <>
      <div className="move">
        <div className="scene-card wide">
          {song.cast === 'monkeys'
            ? <Stage animal="monkey" scene="playground" k={1.2} className="stage" label={song.title} custom={<MonkeyBed n={singing ? line.count ?? 0 : done ? 0 : 5} action={done ? 'idle' : action} fallen={singing && !!line.fallen} />} />
            : <Scene song={song} action={action} actionKey={hit?.k ?? -li} live={singing} done={done} />}
          <div className="lyrics" aria-live="off">
            <small><Icon name="note" size={18} /> {song.title}</small>
            <p>{singing ? words.map((w, i) => <span key={i} className="word">{w.map((s) => <span key={s.k} className={s.k < wi - 1 ? 'sung' : s.k === wi - 1 ? 'sung now' : ''}>{s.text}</span>)} </span>) : done ? 'Hooray!' : 'Ready to sing?'}</p>
          </div>
          <div className={`move-ctl ${singing ? 'side' : 'two'}`}>
            {li < 0 && onVideo && <Btn tone="paper" icon="play" onClick={onVideo}>Video</Btn>}
            {li < 0 && <Btn size="lg" icon="note" pulse onClick={start}>Hát nào!</Btn>}
            {singing && <Btn tone="paper" icon="right" onClick={() => { end(); stop(); music.hold(false); onDone() }}>Bỏ qua</Btn>}
            {done && (
              <>
                <Btn tone="paper" icon="replay" onClick={start}>Hát lại</Btn>
                <Btn tone="leaf" size="lg" icon={corner ? 'note' : 'check'} pulse onClick={onDone}>{corner ? 'Bài khác' : 'Xong rồi!'}</Btn>
              </>
            )}
          </div>
          {singing && <div className="round-dots on-stage low">{Array.from({ length: Math.ceil(song.lines.length / 4) }, (_, v) => v).map((v) => <i key={v} className={Math.floor(li / 4) > v ? 'ok' : Math.floor(li / 4) === v ? 'now' : ''} />)}</div>}
        </div>
      </div>
      <Coach mood={done ? 'cheer' : 'idle'}>
        {done ? <>Bé hát hay quá! <E>Hooray!</E></> : singing ? <>Hát theo và <E>làm động tác</E> cùng bạn nào!</> : <>Mình cùng hát bài <E>{song.title}</E> nhé. Bấm <E>Hát nào!</E></>}
      </Coach>
    </>
  )
}
