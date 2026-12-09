import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react'
import { subscribe, type Animator } from './core'

type BoneRec = { el: SVGGElement; x: number; y: number; r: number; last: string }
type Reg = (id: string, el: SVGGElement | null, x: number, y: number, r: number) => void
const RigCtx = createContext<Reg>(() => {})

const f = (n: number) => Math.round(n * 100) / 100

/** A bone: a <g> whose origin is the joint. Children are drawn in the bone's local space. */
export function B({ id, x = 0, y = 0, r = 0, children }: { id: string; x?: number; y?: number; r?: number; children?: ReactNode }) {
  const reg = useContext(RigCtx)
  return (
    <g ref={(el) => reg(id, el, x, y, r)} transform={`translate(${x} ${y})${r ? ` rotate(${r})` : ''}`}>
      {children}
    </g>
  )
}

type RigProps = {
  animator: Animator
  action?: string
  /** bump to restart the same action */
  actionKey?: number
  /** render one still frame at time fixedT (no ticking) */
  fixedT?: number
  children: ReactNode
}

export function Rig({ animator, action = 'idle', actionKey = 0, fixedT, children }: RigProps) {
  const bones = useRef(new Map<string, BoneRec>())
  const st = useRef({ action, start: -1, animator })
  st.current.animator = animator

  const reg = useCallback<Reg>((id, el, x, y, r) => {
    if (el) bones.current.set(id, { el, x, y, r, last: '' })
    else bones.current.delete(id)
  }, [])

  useEffect(() => {
    st.current.action = action
    st.current.start = -1
  }, [action, actionKey])

  useEffect(() => {
    const apply = (t: number) => {
      const s = st.current
      if (s.start < 0) s.start = t
      const pose = s.animator(t, t - s.start, s.action)
      bones.current.forEach((b, id) => {
        const p = pose[id]
        let tr = `translate(${f(b.x + (p?.x ?? 0))} ${f(b.y + (p?.y ?? 0))})`
        const r = b.r + (p?.r ?? 0)
        if (r) tr += ` rotate(${f(r)})`
        const sx = p?.sx ?? 1, sy = p?.sy ?? 1
        if (sx !== 1 || sy !== 1) tr += ` scale(${f(sx)} ${f(sy)})`
        if (tr !== b.last) {
          b.el.setAttribute('transform', tr)
          b.last = tr
        }
        if (p?.o !== undefined) b.el.setAttribute('opacity', String(f(p.o)))
      })
    }
    if (fixedT !== undefined) {
      st.current.start = 0
      apply(fixedT)
      return
    }
    return subscribe(apply)
  }, [fixedT])

  return <RigCtx.Provider value={reg}>{children}</RigCtx.Provider>
}
