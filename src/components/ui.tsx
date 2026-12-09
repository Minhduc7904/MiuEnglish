import { type ButtonHTMLAttributes, type ReactNode, useMemo } from 'react'
import { Animal } from '../characters'
import { isFoxy, sfx, useClip } from '../lib/audio'
import { useStore } from '../lib/store'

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
export function TopBar({ onHome, steps, step, title }: { onHome?: () => void; steps?: string[]; step?: number; title?: string }) {
  const { stars } = useStore()
  return (
    <header className="topbar">
      {onHome ? <Btn tone="paper" size="icon" icon="home" aria-label="Về bản đồ" onClick={onHome} /> : <span className="brand">Foxy English</span>}
      {steps ? (
        <ol className="steps" aria-label="Tiến độ bài học">
          {steps.map((s, i) => (
            <li key={s} className={i < step! ? 'done' : i === step ? 'on' : ''} aria-current={i === step ? 'step' : undefined}>
              <span className="dot">{i < step! ? <Icon name="check" size={14} /> : i + 1}</span>
              <span className="lbl">{s}</span>
            </li>
          ))}
        </ol>
      ) : (
        <h1 className="bar-title">{title}</h1>
      )}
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
