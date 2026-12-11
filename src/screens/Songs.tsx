import { useEffect, useState } from 'react'
import { Song as SongStage } from '../activities/Song'
import { Art } from '../components/Art'
import { Coach, Icon, Sea, TopBar } from '../components/ui'
import { SONG_LIST, SONG_TOPICS, type Song, type SongTopic, videoOnly } from '../content/songs'
import type { Level } from '../content/types'
import { play, stop, vi } from '../lib/audio'
import { music } from '../lib/music'

/* The Song corner ("Góc hát"): a jukebox. Every card is a song; a tap opens the same singing stage as a lesson step
   (the official sung version as sound, the app's own friends dancing). The pictures are the app's own drawings. */
const CORNER: Level = { id: 'songs', stars: 1, newItems: [], steps: [], newGames: [] }
function useOnline() {
  const [on, setOn] = useState(() => navigator.onLine)
  useEffect(() => {
    const up = () => setOn(navigator.onLine)
    window.addEventListener('online', up); window.addEventListener('offline', up)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', up) }
  }, [])
  return on
}
function Card({ song, first, offline, onPick }: { song: Song; first?: boolean; offline: boolean; onPick: () => void }) {
  const dim = offline && videoOnly(song)
  return (
    <li className={first ? 'sg-first' : ''}>
      <button type="button" className={`sg-card sg-${song.topic} ${dim ? 'sg-dim' : ''}`} data-song={song.id} onClick={onPick} aria-label={`${song.title}. ${song.vi}${dim ? '. Cần có mạng' : ''}`}>
        <span className="sg-pic">
          {song.art && <Art art={song.art} still={!first} />}
          <i className="sg-play" aria-hidden><Icon name="play" size={22} /></i>
        </span>
        <span className="sg-text">
          <b>{song.title}</b>
          <small>{song.vi}</small>
          {dim && <em className="sg-net">cần mạng</em>}
        </span>
      </button>
    </li>
  )
}
export function Songs({ onHome }: { onHome: () => void }) {
  const [topic, setTopic] = useState<SongTopic | 'all'>('all')
  const [open, setOpen] = useState<{ id: string; n: number } | null>(null)
  const online = useOnline()
  useEffect(() => { music.start('map'); play(vi('songroom')) }, [])
  if (open) {
    const song = SONG_LIST.find((s) => s.id === open.id)!
    const back = () => setOpen(null)
    return (
      <div className="screen songs-stage">
        <TopBar onHome={back} back title={song.title} />
        <main className="content">
          <SongStage key={`${open.id}-${open.n}`} corner items={[]} pool={[]} act={{ type: 'song', song: song.id }} level={CORNER} onDone={back} miss={() => {}} />
        </main>
      </div>
    )
  }
  const list = topic === 'all' ? SONG_LIST : SONG_LIST.filter((s) => s.topic === topic)
  return (
    <div className="screen songs">
      <Sea />
      <TopBar onHome={onHome} title="Góc hát" />
      <div className="sg-chips" role="tablist" aria-label="Chủ đề bài hát">
        {[{ id: 'all' as const, vi: 'Tất cả' }, ...SONG_TOPICS].map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={topic === t.id} className={`sg-chip sg-${t.id} ${topic === t.id ? 'on' : ''}`} onClick={() => setTopic(t.id)}>
            <i aria-hidden />{t.vi}
          </button>
        ))}
      </div>
      <main className="content">
        <ul className="sg-grid" key={topic}>
          {list.map((s, i) => <Card key={s.id} song={s} first={i === 0 && topic === 'all'} offline={!online} onPick={() => { stop(); setOpen({ id: s.id, n: Date.now() }) }} />)}
        </ul>
      </main>
      <Coach>{online ? <>Bé thích bài nào? Chạm vào để <em>hát</em> và <em>nhảy</em> cùng các bạn nhé!</> : <>Đang mất mạng. Bài nào mờ thì cần có mạng mới hát được nhé!</>}</Coach>
    </div>
  )
}
