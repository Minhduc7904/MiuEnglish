import { useEffect, useRef, useState } from 'react'
import { Animal } from '../characters'
import { IslandArt } from '../components/IslandArt'
import { Btn, Coach, Icon, Sea, Stars, TopBar } from '../components/ui'
import { ISLANDS, TEACHABLE } from '../content/islands'
import { play, vi } from '../lib/audio'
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
  useEffect(() => { music.start('map'); play(vi('pick')) }, [])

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
      <TopBar title="Bản đồ phiêu lưu" />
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
                  aria-label={`${i.title}. ${i.vi}. ${i.soon ? 'Sắp mở' : n.locked ? 'Đang khóa' : `${n.stars} trên 3 sao`}`}
                  onClick={() => {
                    if (i.soon) { setHint(`Đảo ${i.title} sắp mở rồi. Bé chờ thêm chút nhé!`); play(vi('soon')) }
                    else if (n.locked) { setHint('Bé lấy ngôi sao đầu tiên ở đảo trước để mở đảo này nhé!'); play(vi('locked')) }
                    else onIsland(i.id)
                  }}
                >
                  <IslandArt tone={i.tone} host={i.host} locked={off} />
                  {n === cur && <Boat />}
                  {i.id === 'review' && !off && due > 0 && <span className="badge">Ôn {due} từ</span>}
                  {off && <span className="lockchip"><Icon name={i.soon ? 'sparkle' : 'lock'} size={18} /></span>}
                  <span className="plate">
                    <b>{i.title}</b>
                    <small>{i.soon ? 'Sắp mở' : i.vi}</small>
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
          <Btn tone="pink" icon="dice" data-go="play" onClick={onPlay}>Góc chơi</Btn>
          <Btn tone="sea" icon="mic" data-go="songs" onClick={onSongs}>Góc hát</Btn>
          <Btn tone="paper" icon="book" onClick={onAlbum}>Album ({s.stickers.length}/{TEACHABLE.length})</Btn>
          <button type="button" className={`btn btn-paper btn-md hold ${holding ? 'holding' : ''}`} onPointerDown={down} onPointerUp={up} onPointerLeave={up} onKeyDown={(e) => e.key === 'Enter' && onParent()} aria-label="Góc ba mẹ: nhấn giữ 2 giây">
            <Icon name="users" /> Ba mẹ <small>(nhấn giữ)</small>
          </button>
        </div>
      </main>
      <Coach mood={hint ? 'oops' : 'idle'} onTap={() => play(vi('pick'))}>
        {hint ?? <>Mỗi hòn đảo có <em>3 ngôi sao</em>. Bé chọn một hòn đảo để bắt đầu nhé!</>}
      </Coach>
    </div>
  )
}
