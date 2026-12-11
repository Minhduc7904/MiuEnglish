import type { PointerEvent as ReactPointerEvent } from 'react'

/* Drag with a finger or the mouse: the thing follows the pointer, and when it is let go the game is told which drop zone
   (the nearest ancestor with data-drop under the pointer) it landed on. A plain tap still reaches onClick.
   The offset is written to the CSS `translate` property, so it adds to whatever transform the element already has. */
export type Drop = {
  /** value of data-drop under the pointer, or null */
  zone: string | null
  /** the element that carries the drag handlers */
  el: HTMLElement | SVGElement
  /** how far the piece was carried, in screen px */
  dx: number
  dy: number
}
/** 'keep': leave the piece where it was dropped (the game takes over). 'glide': ease back without the bounce.
    anything else: spring back to where it came from. */
export type DropResult = 'keep' | 'glide' | void | false
type Opts = {
  onDrop: (d: Drop) => DropResult
  onStart?: () => void
  /** move this descendant instead of the whole element (e.g. the food, not its plate) */
  part?: string
  off?: boolean
}
type Movable = (HTMLElement | SVGElement) & { style: CSSStyleDeclaration }

const zoneAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest('[data-drop]') ?? null
/** forget a drag offset (for pieces that are reused in the next round without being remounted) */
export const clearDrag = (el: Element | null | undefined) => {
  const m = el as Movable | null | undefined
  if (m?.style) { m.style.translate = ''; m.style.transition = '' }
}

export function drag(o: Opts) {
  const onPointerDown = (e: ReactPointerEvent<HTMLElement | SVGElement>) => {
    if (o.off || (e.pointerType === 'mouse' && e.button !== 0)) return
    const el = e.currentTarget as Movable
    const piece = ((o.part && el.querySelector(o.part)) || el) as Movable
    const id = e.pointerId, x0 = e.clientX, y0 = e.clientY
    // an SVG child moves in user units: one unit is `k` screen px
    const ctm = piece instanceof SVGGraphicsElement && piece.parentNode instanceof SVGGraphicsElement ? piece.parentNode.getScreenCTM() : null
    const k = ctm ? Math.hypot(ctm.a, ctm.b) || 1 : 1
    let moved = false, over: Element | null = null
    const hover = (z: Element | null) => { if (z !== over) { over?.classList.remove('drop-over'); z?.classList.add('drop-over'); over = z } }
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return
      const dx = ev.clientX - x0, dy = ev.clientY - y0
      if (!moved) {
        if (Math.hypot(dx, dy) < 8) return
        moved = true
        el.classList.add('dragging'); el.style.pointerEvents = 'none'; piece.style.transition = 'none'
        o.onStart?.()
      }
      ev.preventDefault()
      piece.style.translate = `${dx / k}px ${dy / k}px`
      hover(zoneAt(ev.clientX, ev.clientY))
    }
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end)
      if (!moved) return // a tap: onClick handles it
      // the click that follows a drag must not count as a tap
      const eat = (c: MouseEvent) => { c.stopPropagation(); c.preventDefault() }
      window.addEventListener('click', eat, { capture: true, once: true })
      setTimeout(() => window.removeEventListener('click', eat, true), 60)
      const z = ev.type === 'pointerup' ? zoneAt(ev.clientX, ev.clientY) : null
      hover(null)
      el.classList.remove('dragging'); el.style.pointerEvents = ''; piece.style.transition = ''
      const res = o.onDrop({ zone: z?.getAttribute('data-drop') ?? null, el, dx: ev.clientX - x0, dy: ev.clientY - y0 })
      if (res === 'keep') return
      piece.style.transition = res === 'glide' ? 'translate 0.55s cubic-bezier(0.45, 0, 0.4, 1), transform 0.55s cubic-bezier(0.45, 0, 0.4, 1)' : 'translate 0.32s cubic-bezier(0.3, 1.4, 0.5, 1)'
      piece.style.translate = '0px 0px'
      setTimeout(() => { piece.style.transition = ''; piece.style.translate = '' }, res === 'glide' ? 600 : 360)
    }
    window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end)
  }
  return { onPointerDown, 'data-drag': '' }
}
