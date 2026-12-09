import { useEffect, useId, useRef } from 'react'
import { type AnimalId, CHARS, type SceneId } from '../characters'
import { Rig } from '../rig/Rig'
import { subscribe } from '../rig/core'
import { Clouds, SCENES } from './scenes'

const SPEEDS = [0.04, 0.14, 0.4, 1]
type Props = {
  animal: AnimalId
  action?: string
  actionKey?: number
  scene?: SceneId
  k?: number
  className?: string
  onTap?: () => void
  label?: string
  /** drawn in place of the animal (props, several characters…), in the same ground-centred space */
  custom?: React.ReactNode
}

/** A habitat with a rigged animal. When the animal walks/flies/swims, the world scrolls
 *  at exactly the speed its feet (or fins) push it, so nothing slides. */
export function Stage({ animal, action = 'idle', actionKey = 0, scene, k = 1.5, className, onTap, label, custom }: Props) {
  const d = CHARS[animal]
  const sc = SCENES[scene ?? d.scene]
  const uid = useId().replace(/:/g, '')
  const layers = useRef<(SVGGElement | null)[]>([])
  const st = useRef({ action, start: -1, last: -1, off: 0 })

  useEffect(() => {
    st.current.action = action
    st.current.start = -1
  }, [action, actionKey])

  useEffect(
    () =>
      subscribe((t) => {
        const s = st.current
        if (s.start < 0) s.start = t
        const dt = s.last < 0 ? 0 : Math.min(0.05, t - s.last)
        s.last = t
        s.off += d.speed(s.action, t - s.start) * k * dt
        SPEEDS.forEach((sp, i) => {
          const el = layers.current[i]
          if (!el) return
          const x = (s.off * sp + (i === 0 ? t * 7 : 0)) % 800
          el.setAttribute('transform', `translate(${(-x).toFixed(1)} 0)`)
        })
      }),
    [d, k],
  )

  const tile = (i: number, node: React.ReactNode) => (
    <g ref={(el) => { layers.current[i] = el }}>
      {node}
      <g transform="translate(800 0)">{node}</g>
    </g>
  )

  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" className={className} role="img" aria-label={label ?? animal}>
      <defs>
        <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sc.sky[0]} />
          <stop offset="1" stopColor={sc.sky[1]} />
        </linearGradient>
        <linearGradient id={`gr${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sc.ground[0]} />
          <stop offset="1" stopColor={sc.ground[1]} />
        </linearGradient>
      </defs>
      <rect width={800} height={500} fill={`url(#sky${uid})`} />
      {sc.Static && <sc.Static />}
      {tile(0, sc.clouds ? <Clouds /> : null)}
      {tile(1, <sc.Far />)}
      {tile(2, <sc.Mid />)}
      <rect y={sc.groundY - 24} width={800} height={130} fill={`url(#gr${uid})`} />
      <rect y={sc.groundY - 24} width={800} height={7} fill="#fff" opacity={0.22} />
      {tile(3, <sc.Near />)}
      <g transform={`translate(400 ${sc.groundY}) scale(${k})`} onClick={onTap} style={onTap ? { cursor: 'pointer' } : undefined}>
        <rect x={-110} y={-190} width={220} height={200} fill="transparent" />
        {custom ?? (
          <Rig animator={d.animate} action={action} actionKey={actionKey}>
            <d.Art />
          </Rig>
        )}
      </g>
    </svg>
  )
}
