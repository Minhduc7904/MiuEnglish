import { useEffect, useMemo, useRef, useState } from 'react'
import { type AnimalId, CHARS } from '../characters'
import { NumberTile } from '../characters/props'
import { Rig } from '../rig/Rig'
import { useKid } from '../components/Art'
import { SongSound } from '../components/YouTube'
import { Btn, Coach, Icon } from '../components/ui'
import { SONG_CUES } from '../content/songCues'
import { type Song as SongData, SONGS, layout, videoOnly } from '../content/songs'
import { play, sfx, stop, how } from '../lib/audio'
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
    play(how('need_net'))
    const on = () => { if (canVideo(song)) back.current() }
    window.addEventListener('online', on)
    return () => window.removeEventListener('online', on)
  }, [song])
  const retry = () => { if (canVideo(song)) onVideo(); else { setTried(true); play(how('need_net')) } }
  return (
    <>
      <div className="move">
        <div className="scene-card wide song-nonet">
          <Scene song={song} action="idle" live={false} done={false} />
          <div className="lyrics" aria-live="polite">
            <small><Icon name="note" size={18} /> {song.title}</small>
            <p className="nonet-msg">This song needs the internet</p>
          </div>
          <div className="move-ctl two">
            <Btn icon="replay" onClick={retry}>Try again</Btn>
            <Btn tone={tried ? 'leaf' : 'paper'} icon="right" pulse={tried} onClick={onDone}>Skip</Btn>
          </div>
        </div>
      </div>
      <Coach mood="oops">This song <E>needs the internet</E>. Ask Mom or Dad for help!</Coach>
    </>
  )
}
function VideoSong({ song, corner, onDone, onKaraoke }: { song: SongData; corner?: boolean; onDone: () => void; onKaraoke?: () => void }) {
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [take, setTake] = useState(0) // "sing again" brings a fresh player, so the next tap starts it from the top
  useEffect(() => { music.hold(true); play('e_sing', how('song')); return () => music.hold(false) }, [])
  const onState = (st: number) => {
    clock.current = { ...clock.current, at: performance.now(), run: st === 1 }
    if (st === 1) { stop(); setPlaying(true); setEnded(false) }
    if (st === 2) setPlaying(false)
    if (st === 0) { setPlaying(false); setEnded(true); setCue(-1); sfx.win(); actions.addStars(3) }
  }
  /* The dance follows the words: the song's cues say what the companion does from which second of the recording.
     The player reports where it is a few times a second; in between the clock runs on by itself (never more than a
     second past the last report, so a stalled player stalls the dance too). */
  const cues = SONG_CUES[song.id]
  const clock = useRef({ base: 0, at: 0, run: false })
  const [cue, setCue] = useState(-1)
  useEffect(() => {
    if (!cues || !playing) return
    const id = setInterval(() => {
      const c = clock.current
      const t = c.base + (c.run ? Math.min((performance.now() - c.at) / 1000, 1) : 0)
      let k = -1
      while (k + 1 < cues.length && cues[k + 1][0] <= t) k++
      setCue(k)
    }, 60)
    return () => clearInterval(id)
  }, [cues, playing])
  const onTime = (t: number) => { clock.current = { base: t, at: performance.now(), run: clock.current.run } }
  const cast = typeof song.cast === 'object' ? song.cast : undefined
  const own = cast?.action ?? 'dance'
  const now = playing && cues && cue >= 0 ? cues[cue][1] : ''
  const action = ended ? 'cheer' : playing ? now || own : 'idle'
  // Five Little Monkeys: "bed:<monkeys on the bed>:<what they do>[:fallen]"
  const bed = now.startsWith('bed:') ? now.split(':') : null
  return (
    <>
      <div className="move">
        <div className="scene-card wide sung" {...(import.meta.env.DEV ? { 'data-cue': action } : {})}>
          {song.cast === 'monkeys'
            ? <Stage animal="monkey" scene="playground" k={1.2} className="stage" label={song.title} custom={<MonkeyBed n={bed ? Number(bed[1]) : 5} action={!playing ? 'idle' : bed ? bed[2] : 'jump'} fallen={!!bed?.[3]} />} />
            : <Scene song={song} action={action} actionKey={cue} live={playing} done={ended} />}
          <div className="lyrics" aria-live="off">
            <small><Icon name="note" size={18} /> {song.title}</small>
            <p className={playing ? 'sung' : ''}>{ended ? 'Hooray!' : !playing ? 'Ready to sing?' : now.startsWith('touch:') ? now.slice(6) : 'Sing along!'}</p>
          </div>
          {!playing && !ended && <div className="tap-cta" aria-hidden><Btn size="lg" icon="note" pulse tabIndex={-1}>Sing!</Btn></div>}
          <SongSound key={take} armed={!playing && !ended} id={song.video!} title={`Sing ${song.title}`} onState={onState} onTime={cues ? onTime : undefined} />
          <div className={`move-ctl ${playing ? 'side' : 'two'}`}>
            {!playing && !ended && onKaraoke && <Btn tone="paper" icon="note" onClick={onKaraoke}>Karaoke</Btn>}
            {ended && corner && <Btn tone="paper" icon="replay" onClick={() => { setEnded(false); setTake(take + 1) }}>Again</Btn>}
            <Btn tone={ended ? 'leaf' : 'paper'} size={ended ? 'lg' : undefined} icon={ended ? (corner ? 'note' : 'check') : 'right'} pulse={ended} onClick={onDone}>{ended ? (corner ? 'New song' : 'Done!') : corner ? 'New song' : 'Skip'}</Btn>
          </div>
        </div>
      </div>
      <Coach mood={ended ? 'cheer' : 'idle'}>
        {ended ? <>Lovely singing! <E>Hooray!</E></> : playing ? <>Sing along and <E>{cues ? 'do the actions' : 'dance'}</E> with your friend!</> : <>Let's sing <E>{song.title}</E>. Tap <E>Sing!</E></>}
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
  useEffect(() => { play('e_sing', how('song')); return () => { end(); music.hold(false) } }, [])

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
            {li < 0 && <Btn size="lg" icon="note" pulse onClick={start}>Sing!</Btn>}
            {singing && <Btn tone="paper" icon="right" onClick={() => { end(); stop(); music.hold(false); onDone() }}>Skip</Btn>}
            {done && (
              <>
                <Btn tone="paper" icon="replay" onClick={start}>Again</Btn>
                <Btn tone="leaf" size="lg" icon={corner ? 'note' : 'check'} pulse onClick={onDone}>{corner ? 'New song' : 'Done!'}</Btn>
              </>
            )}
          </div>
          {singing && <div className="round-dots on-stage low">{Array.from({ length: Math.ceil(song.lines.length / 4) }, (_, v) => v).map((v) => <i key={v} className={Math.floor(li / 4) > v ? 'ok' : Math.floor(li / 4) === v ? 'now' : ''} />)}</div>}
        </div>
      </div>
      <Coach mood={done ? 'cheer' : 'idle'}>
        {done ? <>Lovely singing! <E>Hooray!</E></> : singing ? <>Sing along and <E>do the moves</E> with your friend!</> : <>Let's sing <E>{song.title}</E>. Tap <E>Sing!</E></>}
      </Coach>
    </>
  )
}
