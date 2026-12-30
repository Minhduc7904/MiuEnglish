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
  peek: <><path d="M3 15q4.500-5 9-5t9 5v5H3z" /><circle cx="9.500" cy="8" r="1" fill="currentColor" /><circle cx="14.500" cy="8" r="1" fill="currentColor" /><path d="M7 10.500V6.500a5 5 0 0 1 10 0v4" /></>,
  brush: <path d="M14.500 4.500l5 5-7.500 7.500-5-5zM7 12l-2.500 2.500a3.500 3.500 0 0 0 0 5q-1.500 0-2 1 5 1.500 7-1L12 17" />,
  drop: <path d="M12 3.500q6.500 7 6.500 11a6.500 6.500 0 0 1-13 0q0-4 6.500-11zM9 15a3 3 0 0 0 3 3" />,
  mix: <><circle cx="9" cy="10" r="5.500" /><circle cx="15" cy="10" r="5.500" /><circle cx="12" cy="15" r="5.500" /></>,
  train: <path d="M3 7.500h6.500v8H3zM9.500 10.500h8.500a2.500 2.500 0 0 1 2.500 2.500v2.500h-11zM15 10.500V7M13.500 7h3M2.500 15.500h18.500M7 18.500a1.500 1.500 0 1 0 0.010 0M16.500 18.500a1.500 1.500 0 1 0 0.010 0M5 10h2.500v2.500H5z" />,
  spoon: <path d="M8 3v6a2.500 2.500 0 0 0 5 0V3M10.500 3v18M17.500 21V3q-3 2-3 7.500h3" />,
  sort: <path d="M4 6h7v6H4zM13 12h7v6h-7zM7.500 15v3.500H10M16.500 9V5.500H14" />,
  puzzle: <path d="M4.500 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 0 0 4v4h-12z" />,
  shapes: <><circle cx="7.500" cy="16.500" r="4" /><rect x="13.500" y="12.500" width="7.500" height="7.500" rx="1.200" /><path d="M12 3.500l4.500 7h-9z" /></>,
  box: <><path d="M4 9h16v10.500H4zM4 9l2.500-4h11L20 9" /><circle cx="12" cy="14" r="2.500" fill="currentColor" /></>,
  sun: <><circle cx="12" cy="12" r="4.200" /><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M5.300 18.700l1.800-1.800M16.900 7.100l1.800-1.800" /></>,
  shirt: <path d="M8.500 4L3.500 7l2 4 2-1v10h9V10l2 1 2-4-5-3q-1 2.500-3.500 2.500T8.500 4z" />,
  abc: <path d="M3 17l3-9 3 9M4 14.500h4M12 8v9M12 12.500q4.500-2.500 4.500 2T12 16.500M21.500 12.500q-3.500-1.500-3.500 2t3.500 2" strokeWidth={2.2} />,
  yesno: <path d="M3 13l3 3 5-6M14 9l6 6M20 9l-6 6" />,
  grid: <><rect x="4" y="4" width="16" height="16" rx="2.500" /><path d="M9.300 4v16M14.700 4v16M4 9.300h16M4 14.700h16" /></>,
  odd: <><circle cx="6" cy="12" r="3" /><circle cx="18" cy="12" r="3" /><rect x="9.500" y="9.500" width="5" height="5" rx="1" fill="currentColor" /></>,
  bolt: <path d="M13.500 2.500L5 13.500h6l-1 8 8.500-11h-6z" fill="currentColor" />,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3.500M8.500 21.500h7" /></>,
  dice: <><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M8.500 8.500v.01M15.500 15.500v.01M12 12v.01M15.500 8.500v.01M8.500 15.500v.01" strokeWidth={3.2} /></>,
  shop: <path d="M4 10.500V20h16v-9.500M3 6.500l1.500-3h15l1.500 3v1.500a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM9.500 20v-5h5v5" />,
  tongs: <path d="M12 3.500L6.500 20M12 3.500L17.500 20M9.500 11h5M5 20.500h3M16 20.500h3" />,
  cup: <path d="M6.500 8h11l-1.200 12.500h-8.600zM7.200 13h9.600M14 8l2.500-5.500" />,
  tray: <path d="M3 17.500h18M5 17.500a7 7 0 0 1 14 0M12 10.500V8M10.500 7.500h3M2.500 20.500h19" />,
  gift: <path d="M4 11h16v9.500H4zM3 7.500h18V11H3zM12 7.500v13M12 7.500c-2-4.500-6.500-3.500-5-1 1 1.500 3.500 1 5 1zM12 7.500c2-4.500 6.500-3.500 5-1-1 1.500-3.500 1-5 1z" />,
  film: <><rect x="3" y="5" width="18" height="14" rx="2.500" /><path d="M10 9.200v5.600l5-2.800z" fill="currentColor" /></>,
  big: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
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
      {onHome ? <Btn tone="paper" size="icon" icon={back ? 'left' : 'home'} aria-label={back ? 'Back' : 'Map'} onClick={onHome} /> : <span className="brand">Foxy English</span>}
      {steps ? (
        <ol className="steps" aria-label="Lesson steps">
          {steps.map((s, i) => {
            const fin = i !== step && (done ? done.includes(i) : i < step!)
            const inner = <><span className="dot">{fin ? <Icon name="check" size={14} /> : i + 1}</span><span className="lbl">{s}</span></>
            const shut = locked?.includes(i)
            return (
              <li key={i} className={`${fin ? 'done' : i === step ? 'on' : ''} ${shut ? 'shut' : ''}`} aria-current={i === step ? 'step' : undefined}>
                {onStep ? <button type="button" disabled={shut || i === step} onClick={() => onStep(i)} aria-label={`${s}${fin ? ', done' : ''}`}>{inner}</button> : inner}
              </li>
            )
          })}
        </ol>
      ) : (
        <h1 className="bar-title">{title}</h1>
      )}
      <Btn tone="paper" size="icon" icon={musicOn ? 'note' : 'mute'} className="music-btn" aria-label={musicOn ? 'Music off' : 'Music on'} aria-pressed={musicOn} onClick={() => { actions.setMusic(!musicOn); music.refresh() }} />
      <div className="starcount" aria-label={`${stars} stars`}>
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
      <button type="button" className="coach-fox" onClick={onTap} aria-label="Foxy says it again">
        <Animal id="fox" action={action} />
      </button>
      <div className="bubble" role="status">{children}</div>
    </aside>
  )
}

/* ───────────── small pieces ───────────── */
export function Stars({ n, of = 3, size = 22 }: { n: number; of?: number; size?: number }) {
  return (
    <span className="stars" aria-label={`${n} of ${of} stars`}>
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
