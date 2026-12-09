import { type ButtonHTMLAttributes, type ReactNode, useMemo } from 'react'
import { Animal } from '../characters'
import { isFoxy, sfx, useClip } from '../lib/audio'
import { music } from '../lib/music'
import { actions, useStore } from '../lib/store'

/* ───────────── icons (inline SVG, no emoji) ───────────── */
const PATHS: Record<string, ReactNode> = {
  home: <path d="M3 11.5 12 3.5l9 8M5.5 10v10h4.5v-6h4v6h4.5V10" />,
  speaker: <><path d="M4 9.5v5h3.5l5 4v-13l-5 4z" fill="currentColor" /><path d="M16 9q2.6 3 0 6M18.6 6.4q5 5.6 0 11.2" /></>,
  left: <path d="M15 5l-7 7 7 7" />,
  right: <path d="M9 5l7 7-7 7" />,
  play: <path d="M8 5.2l11 6.8-11 6.8z" fill="currentColor" />,
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  book: <path d="M5 4.5h11a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11" />,
  replay: <path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7M4.5 4v5h5" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  lock: <><rect x="5.5" y="11" width="13" height="9.5" rx="2.5" fill="currentColor" /><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></>,
  camera: <><path d="M4 8.5h3l1.8-3h6.4l1.8 3h3V19H4z" /><circle cx="12" cy="13.5" r="3.2" /></>,
  star: <path d="M12 2.8l2.8 5.9 6.5.9-4.7 4.5 1.1 6.4L12 17.4l-5.7 3.1 1.1-6.4-4.7-4.5 6.5-.9z" fill="currentColor" />,
  eye: <><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.8" fill="currentColor" /></>,
  ear: <path d="M7 9.5a5.5 5.5 0 0 1 11 0c0 3.5-3 4-3 7a3 3 0 0 1-5.6 1.4M10.2 9.8a2.4 2.4 0 0 1 4.5-1.2" />,
  run: <><circle cx="14.5" cy="4.5" r="2" fill="currentColor" /><path d="M8.5 21l3.5-5.5-3-3 2.5-4.5 4 1 2.5 3M5 13.5l3.5-1.5M12.5 15.5l4 1.5.8 4" /></>,
  cards: <><rect x="3.5" y="7" width="10" height="13.5" rx="2.2" transform="rotate(-8 8.5 13.7)" /><rect x="10.5" y="4" width="10" height="13.5" rx="2.2" transform="rotate(8 15.5 10.7)" /></>,
  hand: <path d="M7.5 12.5V6.3a1.5 1.5 0 0 1 3 0V11m0-.5V4.5a1.5 1.5 0 0 1 3 0v6m0 0V5.8a1.5 1.5 0 0 1 3 0V12m0-.5V8.8a1.5 1.5 0 0 1 3 0V14c0 4.2-2.6 7-6.6 7-2.9 0-4.6-1.400-6-3.900l-2.300-4.300a1.500 1.500 0 0 1 2.600-1.500l1.300 2.200" />,
  drum: <><ellipse cx="12" cy="9.5" rx="8" ry="3.4" /><path d="M4 9.5V16c0 1.900 3.600 3.400 8 3.400s8-1.500 8-3.400V9.500M8 12.600v6.200M16 12.600v6.200M17.500 3l-3.500 4.500M6.500 3l3.500 4.500" /></>,
  ask: <><path d="M8.500 9a3.500 3.500 0 1 1 5.200 3.100c-1.100.600-1.700 1.400-1.700 2.900" /><circle cx="12" cy="19.300" r="1.300" fill="currentColor" /></>,
  snow: <path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500" />,
  note: <><path d="M9 17.500V6l10-2.200v11.700" /><ellipse cx="6.500" cy="17.800" rx="2.600" ry="2.200" fill="currentColor" /><ellipse cx="16.500" cy="15.800" rx="2.600" ry="2.200" fill="currentColor" /></>,
  mute: <><path d="M9 17.500V6l10-2.200v11.700" opacity=".45" /><ellipse cx="6.500" cy="17.800" rx="2.600" ry="2.200" fill="currentColor" opacity=".45" /><ellipse cx="16.500" cy="15.800" rx="2.600" ry="2.200" fill="currentColor" opacity=".45" /><path d="M4 4l16 16" /></>,
  count: <path d="M5 8l2-1.500V17M11 8.500a2.200 2.200 0 1 1 3.800 1.500L11 17h4.500M18 7h3l-2 3.500a2.300 2.300 0 1 1-1.800 3.800" strokeWidth={2.2} />,
  balloon: <><ellipse cx="12" cy="9" rx="6" ry="7" /><path d="M12 16v1.500q-2 1.500 0 3t0 2" /></>,
  dots: <><circle cx="5" cy="17" r="1.800" fill="currentColor" /><circle cx="10" cy="7" r="1.800" fill="currentColor" /><circle cx="19" cy="12" r="1.800" fill="currentColor" /><path d="M5 17L10 7l9 5" strokeDasharray="1 4" /></>,
  path: <path d="M4 19c0-5 8-3 8-7s8-2 8-7M4 19h.01M20 5h.01" strokeDasharray="0.1 4.200" strokeWidth={3.4} />,
  scale: <path d="M12 4v16M7 20h10M5 7h14M5 7l-2.500 6a2.700 2.700 0 0 0 5 0zM19 7l-2.500 6a2.700 2.700 0 0 0 5 0z" strokeWidth={2.2} />,
  cake: <path d="M5 20v-7.500h14V20zM3.500 20h17M5 16q2.300 2 4.700 0t4.600 0 4.700 0M9 12.500V9M15 12.500V9M9 6.500v.01M15 6.500v.01M12 12.500V8M12 5.500v.01" strokeWidth={2.2} />,
  pin: <><path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.300" fill="currentColor" /></>,
  smile: <><circle cx="12" cy="12" r="8.500" /><path d="M8.500 14q3.500 3.500 7 0M9 9.500v.01M15 9.500v.01" /></>,
  robot: <><rect x="5.500" y="8" width="13" height="10" rx="2.500" /><path d="M12 8V4.500M12 4v.01M9.500 12.500v.01M14.500 12.500v.01M9.500 15.500h5M3 12v3M21 12v3" /></>,
  sparkle: <path d="M12 2.500l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="currentColor" />,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5" /></>,
}
export function Icon({ name, size = 24 }: { name: keyof typeof PATHS | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {PATHS[name]}
    </svg>
  )
}

/* ───────────── clay button ───────────── */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'sun' | 'sea' | 'leaf' | 'paper' | 'pink'; size?: 'md' | 'lg' | 'icon'; icon?: string; pulse?: boolean }
export function Btn({ tone = 'sun', size = 'md', icon, pulse, className = '', children, onClick, ...rest }: BtnProps) {
  return (
    <button
      type="button"
      className={`btn btn-${tone} btn-${size} ${pulse ? 'pulse' : ''} ${className}`}
      onClick={(e) => { sfx.tap(); onClick?.(e) }}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'lg' ? 30 : 24} />}
      {children}
    </button>
  )
}

/* ───────────── top bar ───────────── */
/** `done` lists the finished steps and `onStep` lets the child jump to any step; without them the bar is a plain progress line */
export function TopBar({ onHome, back, steps, step, title, done, onStep, locked }: { onHome?: () => void; back?: boolean; steps?: string[]; step?: number; title?: string; done?: number[]; onStep?: (i: number) => void; locked?: number[] }) {
  const { stars, musicOn } = useStore()
  return (
    <header className="topbar">
      {onHome ? <Btn tone="paper" size="icon" icon={back ? 'left' : 'home'} aria-label={back ? 'Quay lại' : 'Về bản đồ'} onClick={onHome} /> : <span className="brand">Foxy English</span>}
      {steps ? (
        <ol className="steps" aria-label="Tiến độ bài học">
          {steps.map((s, i) => {
            const fin = i !== step && (done ? done.includes(i) : i < step!)
            const inner = <><span className="dot">{fin ? <Icon name="check" size={14} /> : i + 1}</span><span className="lbl">{s}</span></>
            const shut = locked?.includes(i)
            return (
              <li key={i} className={`${fin ? 'done' : i === step ? 'on' : ''} ${shut ? 'shut' : ''}`} aria-current={i === step ? 'step' : undefined}>
                {onStep ? <button type="button" disabled={shut || i === step} onClick={() => onStep(i)} aria-label={`${s}${fin ? ', đã xong' : ''}`}>{inner}</button> : inner}
              </li>
            )
          })}
        </ol>
      ) : (
        <h1 className="bar-title">{title}</h1>
      )}
      <Btn tone="paper" size="icon" icon={musicOn ? 'note' : 'mute'} className="music-btn" aria-label={musicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'} aria-pressed={musicOn} onClick={() => { actions.setMusic(!musicOn); music.refresh() }} />
      <div className="starcount" aria-label={`${stars} ngôi sao`}>
        <Icon name="star" size={22} />
        <b>{stars}</b>
      </div>
    </header>
  )
}

/* ───────────── Foxy the coach ───────────── */
export type Mood = 'idle' | 'cheer' | 'oops' | 'wave'
export function Coach({ children, mood = 'idle', onTap }: { children: ReactNode; mood?: Mood; onTap?: () => void }) {
  const clip = useClip()
  const action = mood !== 'idle' ? mood : isFoxy(clip) ? 'talk' : 'idle'
  return (
    <aside className="coach">
      <button type="button" className="coach-fox" onClick={onTap} aria-label="Foxy nhắc lại">
        <Animal id="fox" action={action} />
      </button>
      <div className="bubble" role="status">{children}</div>
    </aside>
  )
}

/* ───────────── small pieces ───────────── */
export function Stars({ n, of = 3, size = 22 }: { n: number; of?: number; size?: number }) {
  return (
    <span className="stars" aria-label={`${n} trên ${of} sao`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < n ? 'on' : ''}><Icon name="star" size={size} /></span>
      ))}
    </span>
  )
}

export function Confetti() {
  const bits = useMemo(
    () => Array.from({ length: 70 }, (_, i) => ({
      left: Math.random() * 100, dur: 1.8 + Math.random() * 1.8, delay: Math.random() * 0.6,
      color: ['#ff6fa5', '#3ccf7e', '#ffc83a', '#7c6cff', '#3b9eff'][i % 5], rot: Math.random() * 360,
    })),
    [],
  )
  return (
    <div className="confetti" aria-hidden>
      {bits.map((b, i) => (
        <i key={i} style={{ left: `${b.left}%`, background: b.color, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, rotate: `${b.rot}deg` }} />
      ))}
    </div>
  )
}

export function Sea() {
  return (
    <div className="sea" aria-hidden>
      <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 26 }, (_, i) => {
          const x = (i * 263) % 1200, y = (i * 149) % 800
          return <path key={i} d={`M${x} ${y} q14 -10 28 0 q14 10 28 0`} stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.28} className={`wv wv${i % 3}`} />
        })}
      </svg>
    </div>
  )
}
