import type React from 'react'
import { B } from '../rig/Rig'

export const INK = '#2a2236'
export const BLUSH = '#ff8fa3'

/** Two glossy eyes in one bone ("eyes") so the animator can blink with scaleY. */
export function Eyes({ dx, y, r, x = 0, id = 'eyes', one = false }: { dx: number; y: number; r: number; x?: number; id?: string; one?: boolean }) {
  const eye = (cx: number) => (
    <g key={cx}>
      <ellipse cx={cx} cy={0} rx={r * 0.82} ry={r} fill={INK} />
      <circle cx={cx - r * 0.3} cy={-r * 0.38} r={r * 0.34} fill="#fff" />
      <circle cx={cx + r * 0.28} cy={r * 0.36} r={r * 0.14} fill="#fff" opacity={0.8} />
    </g>
  )
  return (
    <B id={id} x={x} y={y}>
      {one ? eye(0) : [eye(-dx), eye(dx)]}
    </B>
  )
}

export function Blush({ dx, y, rx = 6, x = 0 }: { dx: number; y: number; rx?: number; x?: number }) {
  return (
    <g opacity={0.55}>
      <ellipse cx={x - dx} cy={y} rx={rx} ry={rx * 0.58} fill={BLUSH} />
      <ellipse cx={x + dx} cy={y} rx={rx} ry={rx * 0.58} fill={BLUSH} />
    </g>
  )
}

/** Open mouth that the animator scales with sy (0 = closed, 1 = wide). */
export function Mouth({ x = 0, y, w, h, line, fangs = false, teeth = false }: { x?: number; y: number; w: number; h: number; line: string; fangs?: boolean; teeth?: boolean }) {
  return (
    <B id="mouth" x={x} y={y}>
      <ellipse cx={0} cy={h * 0.5} rx={w} ry={h} fill="#7a2335" stroke={line} strokeWidth={2.4} />
      <ellipse cx={0} cy={h * 1.05} rx={w * 0.62} ry={h * 0.45} fill="#f2788d" />
      {teeth && <rect x={-w * 0.72} y={-h * 0.34} width={w * 1.44} height={h * 0.56} rx={2} fill="#fff" />}
      {fangs && (
        <path d={`M${-w * 0.6} ${-h * 0.35} l${w * 0.22} ${h * 0.55} l${w * 0.22} ${-h * 0.55} M${w * 0.16} ${-h * 0.35} l${w * 0.22} ${h * 0.55} l${w * 0.22} ${-h * 0.55}`} fill="#fff" />
      )}
    </B>
  )
}

/** Capsule limb pointing down (+y) from the joint. */
export function Capsule({ len, w, fill, line, sw = 3 }: { len: number; w: number; fill: string; line: string; sw?: number }) {
  return <rect x={-w / 2} y={-w / 2} width={w} height={len + w} rx={w / 2} fill={fill} stroke={line} strokeWidth={sw} />
}

export function Shadow({ rx, x = 0 }: { rx: number; x?: number }) {
  return (
    <B id="shadow" x={x}>
      <ellipse cx={0} cy={0} rx={rx} ry={rx * 0.12 + 3} fill="#1b2a4a" opacity={0.16} />
    </B>
  )
}

/** Soft clay highlight. */
export function Shine({ cx, cy, rx, ry, r = -20 }: { cx: number; cy: number; rx: number; ry: number; r?: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" opacity={0.32} transform={`rotate(${r} ${cx} ${cy})`} />
}

/** Smooth closed blob through points (Catmull-Rom → cubic Bézier). */
export function blob(pts: [number, number][]) {
  const n = pts.length
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`
  }
  return d + 'Z'
}

/** Fluffy ring (lion mane, cloud, fox tail tip) as a bumpy blob. */
export function fluff(cx: number, cy: number, r: number, bumps: number, depth: number) {
  let d = ''
  for (let i = 0; i <= bumps; i++) {
    const a = (i / bumps) * Math.PI * 2 - Math.PI / 2
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r
    if (i === 0) d = `M${x.toFixed(1)} ${y.toFixed(1)}`
    else {
      const am = ((i - 0.5) / bumps) * Math.PI * 2 - Math.PI / 2
      const qx = cx + Math.cos(am) * (r + depth), qy = cy + Math.sin(am) * (r + depth)
      d += ` Q${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`
    }
  }
  return d + 'Z'
}

/** Outline + fill halves of a capsule, so jointed limbs read as one outlined silhouette. */
export function CapO({ len, w, line, sw = 3.5 }: { len: number; w: number; line: string; sw?: number }) {
  const W = w + sw * 2
  return <rect x={-W / 2} y={-W / 2} width={W} height={len + W} rx={W / 2} fill={line} />
}
export function CapF({ len, w, fill }: { len: number; w: number; fill: string }) {
  return <rect x={-w / 2} y={-w / 2} width={w} height={len + w} rx={w / 2} fill={fill} />
}

/** Outlined tube along a path (tails, trunks). */
export function Tube({ d, w, fill, line, sw = 3.5 }: { d: string; w: number; fill: string; line: string; sw?: number }) {
  return (
    <>
      <path d={d} stroke={line} strokeWidth={w + sw * 2} strokeLinecap="round" fill="none" />
      <path d={d} stroke={fill} strokeWidth={w} strokeLinecap="round" fill="none" />
    </>
  )
}

export function Mir({ children }: { children: React.ReactNode }) {
  return <g transform="scale(-1 1)">{children}</g>
}

/** Dust puff the animator fades/scales on impacts. */
export function Dust({ id, x }: { id: string; x: number }) {
  return (
    <B id={id} x={x} y={-4}>
      <g fill="#fff" opacity={0.85}>
        <circle cx={-12} cy={0} r={9} />
        <circle cx={0} cy={-6} r={11} />
        <circle cx={13} cy={0} r={8} />
      </g>
    </B>
  )
}

/** Three sound arcs (roar / ribbit) animated via fx1..fx3. */
export function Rings({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <>
      {[1, 2, 3].map((i) => (
        <B key={i} id={`fx${i}`} x={x} y={y}>
          <path d="M0 -22 Q16 0 0 22" stroke={color} strokeWidth={6} strokeLinecap="round" fill="none" />
        </B>
      ))}
    </>
  )
}

export const SW = 3.5
export const stroke = (line: string, w = SW) => ({ stroke: line, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })
