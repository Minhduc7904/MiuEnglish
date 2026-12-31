import { type PointerEvent as ReactPointerEvent, type ReactNode, useRef, useState } from 'react'
import { Animal, type AnimalId } from '../../characters'
import { Art } from '../../components/Art'
import type { Item } from '../../content/types'
import { play, sfx } from '../../lib/audio'
import { drag } from '../drag'
import { useAlive } from '../shared'
import { said } from '../stock'

/* What the games of the market island share: a voice that never blocks the game, the friend who asks,
   and a thing that can be dragged (or tapped) again and again, like goods on a shelf. */
export const PALS: AnimalId[] = ['rabbit', 'panda', 'pig', 'koala', 'bear', 'penguin', 'cat', 'hippo', 'mouse', 'sheep', 'monkey', 'dog']

/** speak: play the clips and keep `talk` true meanwhile, but never longer than `max` ms; a newer line takes over */
export function useSpeak() {
  const turn = useRef(0)
  const alive = useAlive()
  const [talk, setTalk] = useState(false)
  const speak = async (max: number, ...clips: Parameters<typeof play>) => {
    const t = ++turn.current
    setTalk(true)
    await said(play(...clips), 450, max)
    const mine = alive.current && turn.current === t
    if (mine) setTalk(false)
    return mine
  }
  const hush = () => { turn.current++; setTalk(false) }
  return { talk, speak, hush, alive }
}

/** what the friend wants: only heard, so a "?" until the child has tried a wrong one */
export const Ask = ({ o, show }: { o?: Item; show: boolean }) => (show && o ? <Art art={o.art} still /> : <b className="order-q">?</b>)

/** the friend who asks (a rigged animal), with what it wants in a bubble */
export function Pal({ who, action, k, bubble, onTap, cls = '' }: { who: AnimalId; action: string; k?: number; bubble?: ReactNode; onTap: () => void; cls?: string }) {
  return (
    <button type="button" className={`order-guest mk-pal ${cls}`} onClick={onTap} aria-label={`The ${who}`}>
      {bubble && <span className="order-ticket n1"><span className="order-item">{bubble}</span></span>}
      <Animal id={who} action={action} actionKey={k} className="order-animal" />
    </button>
  )
}

type GoodProps = {
  o: Item
  live: boolean
  state?: string
  /** dev marks for the test robot: tag() or mark() */
  dev?: Record<string, string | undefined>
  zones: string[]
  /** true: the game took it (the piece goes back to its place unseen, there is always one more) */
  onPick: (o: Item, el: HTMLElement, dragged: boolean) => boolean | void
  /** called once per drag when the piece is carried over an element with data-scan */
  onScan?: (o: Item) => void
  cls?: string
  label: string
  style?: React.CSSProperties
  children?: ReactNode
}
export function Good({ o, live, state = '', dev, zones, onPick, onScan, cls = '', label, style, children }: GoodProps) {
  const off = !live || state === 'wrong'
  const d = drag({
    part: '.mk-grab', off, onStart: () => sfx.tap(),
    onDrop: ({ zone, el }) => {
      if (!(zone && zones.includes(zone) && onPick(o, el as HTMLElement, true))) return
      const p = el.querySelector<HTMLElement>('.mk-grab')
      if (p) { p.style.opacity = '0'; setTimeout(() => { p.style.opacity = '' }, 420) }
    },
  })
  const down = (e: ReactPointerEvent<HTMLElement>) => {
    d.onPointerDown(e)
    if (!onScan || off) return
    const id = e.pointerId
    let hit = false
    const mv = (ev: PointerEvent) => {
      if (ev.pointerId !== id || hit) return
      if (document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-scan]')) { hit = true; onScan(o) }
    }
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
    }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }
  return (
    <button type="button" data-good={o.id} {...(live ? dev : {})} className={`mk-good ${cls} ${state} ${live ? '' : 'rest'}`} style={style} aria-label={label}
      onClick={(e) => { if (!off) onPick(o, e.currentTarget, false) }} onPointerDown={down} data-drag="">
      <span className="mk-grab"><Art art={o.art} still className="mk-pic" /></span>
      {children}
      {state === 'wrong' && <span className="tag">{o.en}</span>}
    </button>
  )
}
