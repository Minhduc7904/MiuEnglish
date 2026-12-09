import { useEffect, useRef, useState } from 'react'
import { type AnimalId, CHARS } from '../characters'
import { Btn, Coach, Icon, Sea, Stars, TopBar } from '../components/ui'
import { COMING, LESSONS, type LessonId } from '../data/lessons'
import { play, vi } from '../lib/audio'
import { dueWords, useStore } from '../lib/store'
import { Rig } from '../rig/Rig'

const TONES: Record<string, [string, string, string]> = {
  green: ['#7ddc6a', '#4fb54b', '#ffe9a8'],
  gold: ['#f6d06a', '#dba640', '#ffe9a8'],
  violet: ['#b9a2ff', '#8a6cff', '#ffe9a8'],
  mist: ['#cfe0ee', '#a9c0d4', '#e9eff5'],
}
const PROPS: Record<string, React.ReactNode> = {
  chest: (
    <g transform="translate(100 92)">
      <rect x={-34} y={-30} width={68} height={40} rx={6} fill="#b9743a" stroke="#7a4520" strokeWidth={4} />
      <path d="M-34 -30 q0 -28 34 -28 q34 0 34 28z" fill="#d18a48" stroke="#7a4520" strokeWidth={4} />
      <rect x={-8} y={-38} width={16} height={22} rx={4} fill="#ffd34d" stroke="#7a4520" strokeWidth={3.5} />
      <path d="M-34 -8 h68" stroke="#7a4520" strokeWidth={4} />
    </g>
  ),
  apple: (
    <g transform="translate(100 84)">
      <path d="M0 -24 q-30 -14 -32 14 q0 30 22 32 q10 -4 10 -4 q0 0 10 4 q22 -2 22 -32 q-2 -28 -32 -14z" fill="#ff6b5e" stroke="#c23b32" strokeWidth={4} />
      <path d="M0 -24 q0 -14 8 -18" stroke="#7a4520" strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M6 -36 q14 -8 20 4 q-14 6 -20 -4z" fill="#5fc86a" />
    </g>
  ),
  rainbow: (
    <g transform="translate(100 102)" fill="none" strokeWidth={10}>
      <path d="M-44 0 a44 44 0 0 1 88 0" stroke="#ff6b6b" />
      <path d="M-34 0 a34 34 0 0 1 68 0" stroke="#ffc83a" />
      <path d="M-24 0 a24 24 0 0 1 48 0" stroke="#3ccf7e" />
      <path d="M-14 0 a14 14 0 0 1 28 0" stroke="#3b9eff" />
    </g>
  ),
  ball: (
    <g transform="translate(100 78)">
      <circle r={30} fill="#fff" stroke="#3b6fd9" strokeWidth={4} />
      <path d="M-30 0 a30 30 0 0 1 30 -30 q-10 30 -30 30z" fill="#ff6b6b" />
      <path d="M30 0 a30 30 0 0 1 -30 30 q10 -30 30 -30z" fill="#ffc83a" />
      <path d="M0 -30 a30 30 0 0 1 30 30 q-30 -10 -30 -30z" fill="#3b9eff" />
      <circle r={30} fill="none" stroke="#3b6fd9" strokeWidth={4} />
    </g>
  ),
}

function Island({ tone, animal, prop, locked }: { tone: string; animal?: AnimalId; prop?: string; locked?: boolean }) {
  const [top, side, sand] = TONES[locked ? 'mist' : tone]
  const d = animal ? CHARS[animal] : null
  return (
    <svg viewBox="0 0 200 170" className="island-art" aria-hidden style={{ overflow: 'visible' }}>
      <ellipse cx={100} cy={142} rx={96} ry={20} fill="#fff" opacity={0.35} />
      <ellipse cx={100} cy={136} rx={88} ry={20} fill={sand} />
      <path d="M22 122 q78 34 156 0 v-12 q-78 -44 -156 0z" fill={side} />
      <ellipse cx={100} cy={110} rx={78} ry={24} fill={top} />
      <ellipse cx={74} cy={103} rx={30} ry={7} fill="#fff" opacity={0.22} />
      <g opacity={locked ? 0.45 : 1} style={locked ? { filter: 'grayscale(0.8)' } : undefined}>
        {prop && PROPS[prop]}
        {d && (
          <g transform="translate(100 118) scale(0.62)">
            <Rig animator={d.animate} action="idle">
              <d.Art />
            </Rig>
          </g>
        )}
      </g>
      {locked && (
        <g fill="#fff" opacity={0.92}>
          <ellipse cx={52} cy={70} rx={40} ry={15} /><circle cx={38} cy={60} r={16} /><circle cx={62} cy={54} r={20} />
          <ellipse cx={150} cy={96} rx={34} ry={13} /><circle cx={140} cy={86} r={14} /><circle cx={160} cy={84} r={12} />
        </g>
      )}
    </svg>
  )
}

type Node = { key: string; title: string; sub: string; tone: string; animal?: AnimalId; prop?: string; locked: boolean; soon?: boolean; stars?: number; badge?: string; go?: () => void }

export function Home({ onLesson, onAlbum, onParent }: { onLesson: (id: LessonId | 'review') => void; onAlbum: () => void; onParent: () => void }) {
  const s = useStore()
  const due = dueWords(s).length
  const [hint, setHint] = useState<string | null>(null)
  useEffect(() => { play(vi('pick')) }, [])

  const open = (i: number) => s.unlockAll || i === 0 || !!s.done[LESSONS[i - 1].id]
  const allDone = s.unlockAll || LESSONS.every((l) => s.done[l.id])
  const nodes: Node[] = [
    ...LESSONS.map((l, i): Node => ({ key: l.id, title: l.title, sub: l.vi, tone: l.tone, animal: l.host, locked: !open(i), stars: s.done[l.id] ?? 0, go: () => onLesson(l.id) })),
    { key: 'review', title: 'Treasure Review', sub: 'Ôn tập kho báu', tone: 'violet', prop: 'chest', locked: !allDone, stars: s.done.review ?? 0, badge: allDone && due ? `Ôn ${due} từ` : undefined, go: () => onLesson('review') },
    ...COMING.map((c): Node => ({ key: c.id, title: c.title, sub: 'Sắp ra mắt', tone: 'mist', prop: c.icon, locked: true, soon: true })),
  ]
  const next = nodes.find((n) => !n.locked && !n.stars) ?? nodes[0]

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
        <ol className="map">
          {nodes.map((n, i) => (
            <li key={n.key} className={`node ${i % 2 ? 'low' : 'high'} ${n.locked ? 'locked' : ''} ${n === next ? 'next' : ''}`}>
              <button
                type="button"
                className="island"
                aria-label={`${n.title}. ${n.sub}${n.locked ? '. Đang khóa' : ''}`}
                onClick={() => {
                  if (n.locked) { setHint(n.soon ? `Đảo ${n.title} sắp ra mắt!` : 'Bé học xong đảo trước để mở đảo này nhé!'); play(vi('locked')) }
                  else n.go?.()
                }}
              >
                <Island tone={n.tone} animal={n.animal} prop={n.prop} locked={n.locked} />
                {n.badge && <span className="badge">{n.badge}</span>}
                {n.locked && <span className="lockchip"><Icon name="lock" size={18} /></span>}
                <span className="plate">
                  <b>{n.title}</b>
                  <small>{n.sub}</small>
                  {!n.soon && <Stars n={n.stars ?? 0} size={18} />}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="home-actions">
          <Btn size="lg" icon="play" pulse onClick={() => next.go?.()}>{next.title}</Btn>
          <Btn tone="paper" icon="book" onClick={onAlbum}>Album ({s.stickers.length}/11)</Btn>
          <button type="button" className={`btn btn-paper btn-md hold ${holding ? 'holding' : ''}`} onPointerDown={down} onPointerUp={up} onPointerLeave={up} onKeyDown={(e) => e.key === 'Enter' && onParent()} aria-label="Góc ba mẹ: nhấn giữ 2 giây">
            <Icon name="users" /> Ba mẹ <small>(nhấn giữ)</small>
          </button>
        </div>
      </main>
      <Coach mood={hint ? 'oops' : 'idle'} onTap={() => play(vi('pick'))}>
        {hint ?? <>Bé chọn một hòn đảo để bắt đầu nhé! {due > 0 && allDone ? <>Có <em>{due} từ</em> cần ôn lại đó.</> : null}</>}
      </Coach>
    </div>
  )
}
