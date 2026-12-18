import { useEffect, useRef, useState } from 'react'
import { Animal } from '../characters'
import { IslandArt } from '../components/IslandArt'
import { Btn, Coach, Icon, Sea, Stars, TopBar } from '../components/ui'
import { ISLANDS, TEACHABLE } from '../content/islands'
import { play, how } from '../lib/audio'
import { music } from '../lib/music'
import { dueWords, islandStars, nextLevel, useStore } from '../lib/store'

/** Foxy's little boat, moored at the island to visit next. */
const Boat = () => (
  <span className="boat" aria-hidden>
    <svg viewBox="0 0 120 110">
      <path d="M60 8 v58" stroke="#8a5a2c" strokeWidth={5} strokeLinecap="round" />
      <path d="M64 12 q34 16 34 46 h-34z" fill="#fff" stroke="#c9d6e6" strokeWidth={3} strokeLinejoin="round" />
      <path d="M56 20 q-24 14 -26 38 h26z" fill="#ffc83a" stroke="#e0960c" strokeWidth={3} strokeLinejoin="round" />
    </svg>
    <Animal id="fox" action="wave" className="boat-fox" />
    <svg viewBox="0 0 120 110">
      <path d="M10 68 h100 q-6 26 -30 26 h-40 q-24 0 -30 -26z" fill="#e8574a" stroke="#a8352b" strokeWidth={4} strokeLinejoin="round" />
      <path d="M18 78 h84" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
      <path d="M2 98 q10 -8 20 0 q10 8 20 0 q10 -8 20 0 q10 8 20 0 q10 -8 20 0 q10 8 16 2" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
    </svg>
  </span>
)

export function Home({ onIsland, onLevel, onAlbum, onParent, onPlay, onSongs }: { onIsland: (id: string) => void; onLevel: (id: string) => void; onAlbum: () => void; onParent: () => void; onPlay: () => void; onSongs: () => void }) {
  const s = useStore()
  const due = dueWords(s).length
  const [hint, setHint] = useState<string | null>(null)
  const map = useRef<HTMLOListElement>(null)
  useEffect(() => { music.start('map'); play(how('pick')) }, [])

  const nodes = ISLANDS.map((i) => {
    const next = i.soon ? undefined : nextLevel(s, i)
    const stars = islandStars(s, i)
    return { i, next, stars, locked: !i.soon && !next && stars === 0 }
  })
  const cur = nodes.find((n) => n.next && n.i.id !== 'review') ?? nodes.find((n) => n.next) ?? nodes[0]
  useEffect(() => {
    map.current?.querySelector('.next')?.scrollIntoView({ inline: 'center', block: 'center' })
  }, [cur.i.id])

  /* parents hold the button for 2 s so small children do not wander in */
  const hold = useRef(0)
  const [holding, setHolding] = useState(false)
  const down = () => { setHolding(true); hold.current = window.setTimeout(() => { setHolding(false); onParent() }, 1800) }
  const up = () => { setHolding(false); clearTimeout(hold.current) }

  return (
    <div className="screen home">
      <Sea />
      <TopBar title="Adventure Map" />
      <main className="content">
        <ol className="map" ref={map}>
          {nodes.map((n, k) => {
            const { i } = n
            const off = !!i.soon || n.locked
            return (
              <li key={i.id} className={`node ${k % 2 ? 'low' : 'high'} ${off ? 'locked' : ''} ${n === cur ? 'next' : ''}`}>
                <button
                  type="button"
                  className="island"
                  data-island={i.id}
                  aria-label={`${i.title}. ${i.soon ? 'Coming soon' : n.locked ? 'Locked' : `${n.stars} of 3 stars`}`}
                  onClick={() => {
                    if (i.soon) { setHint(`${i.title} is coming soon. Please wait a little!`); play(how('soon')) }
                    else if (n.locked) { setHint('First, get a star on the island before this one!'); play(how('locked')) }
                    else onIsland(i.id)
                  }}
                >
                  <IslandArt tone={i.tone} host={i.host} locked={off} />
                  {n === cur && <Boat />}
                  {i.id === 'review' && !off && due > 0 && <span className="badge">{due} {due === 1 ? 'word' : 'words'}</span>}
                  {off && <span className="lockchip"><Icon name={i.soon ? 'sparkle' : 'lock'} size={18} /></span>}
                  <span className="plate">
                    <b>{i.title}</b>
                    {i.soon && <small>Soon</small>}
                    {!i.soon && <Stars n={n.stars} size={20} />}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <div className="home-actions">
          <Btn size="lg" icon="play" pulse onClick={() => (cur.next ? onLevel(cur.next.id) : onIsland(cur.i.id))}>
            {cur.i.title}{cur.next && <span className="lv-chip">{'★'.repeat(cur.next.stars)}</span>}
          </Btn>
          <Btn tone="pink" icon="dice" data-go="play" onClick={onPlay}>Play</Btn>
          <Btn tone="sea" icon="mic" data-go="songs" onClick={onSongs}>Songs</Btn>
          <Btn tone="paper" icon="book" onClick={onAlbum}>Stickers ({s.stickers.length}/{TEACHABLE.length})</Btn>
          <button type="button" className={`btn btn-paper btn-md hold ${holding ? 'holding' : ''}`} onPointerDown={down} onPointerUp={up} onPointerLeave={up} onKeyDown={(e) => e.key === 'Enter' && onParent()} aria-label="Parents: press and hold for 2 seconds">
            <Icon name="users" /> Parents <small>(hold)</small>
          </button>
        </div>
      </main>
      <Coach mood={hint ? 'oops' : 'idle'} onTap={() => play(how('pick'))}>
        {hint ?? <>Each island has <em>3 stars</em>. Pick an island to play!</>}
      </Coach>
    </div>
  )
}
