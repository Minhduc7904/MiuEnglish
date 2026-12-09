import { clamp } from './core'

const DEG = 180 / Math.PI
/** Two-bone reach (shoulder → elbow → hand). Rig angle convention: 0 points down, positive turns
 *  clockwise on screen (towards −x). `bend` = +1 puts the elbow on the −x side, −1 on the +x side.
 *  Returns the absolute upper angle and the lower angle relative to the upper bone, in degrees. */
export function reach(sx: number, sy: number, l1: number, l2: number, tx: number, ty: number, bend: 1 | -1) {
  const dx = tx - sx, dy = ty - sy
  const raw = Math.hypot(dx, dy) || 0.001
  const D = clamp(raw, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01)
  const rt = Math.atan2(-dx, dy)
  const al = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1))
  const r1 = rt + bend * al
  const ex = sx - l1 * Math.sin(r1), ey = sy + l1 * Math.cos(r1)
  const cx = sx + (dx * D) / raw, cy = sy + (dy * D) / raw
  let low = (Math.atan2(-(cx - ex), cy - ey) - r1) * DEG
  while (low > 180) low -= 360
  while (low < -180) low += 360
  return { up: r1 * DEG, low }
}
