import { CHARS } from '../characters'
import { KID_BOX, accepts, partAt, spotsOf } from '../characters/kidParts'
import { Rig } from '../rig/Rig'
import { useStore } from '../lib/store'

const HEAD = new Set(['head', 'hair', 'face', 'eyes', 'ears', 'nose', 'mouth', 'teeth'])
export const HEAD_BOX = '-62 -190 124 124'
/** glowing rings around one body part */
export const PartGlow = ({ part, tone = 'gold' }: { part: string; tone?: 'gold' | 'red' }) => (
  <g className={`part-glow ${tone}`}>{spotsOf(part).map((s, i) => <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx + 3} ry={s.ry + 3} />)}</g>
)

type Props = {
  action?: string; actionKey?: number; still?: number
  /** draw a glowing ring round this part */
  glow?: string; glowTone?: 'gold' | 'red'
  /** close-up of the head */
  zoom?: boolean | string
  /** tapping the body reports which part was touched; `target` wins when two parts overlap */
  onPart?: (part: string | undefined) => void
  target?: string
  /** extra tolerance round each touch area, in rig units */
  pad?: number
  className?: string; children?: React.ReactNode; label?: string
}
/** The companion alone on a plain card, with its body parts as touch areas. */
export function KidFigure({ action = 'idle', actionKey, still, glow, glowTone, zoom, onPart, target, pad, className, children, label }: Props) {
  const d = CHARS[useStore().kid]
  const box = typeof zoom === 'string' ? zoom : zoom ? HEAD_BOX : KID_BOX
  const tap = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onPart) return
    const svg = e.currentTarget
    const m = svg.getScreenCTM()
    if (!m) return
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    const hit = partAt(pt.x, pt.y, target, pad)
    onPart(hit && target && accepts(target, hit) ? target : hit)
  }
  // dev builds mark a right and a wrong place to tap for the end-to-end script
  const good = import.meta.env.DEV && target ? spotsOf(target)[0] : null
  const bad = import.meta.env.DEV && target ? spotsOf(['nose', 'tummy', 'feet'].find((p) => !accepts(target, p) && !accepts(p, target))!)[0] : null
  return (
    <svg viewBox={box} className={className} onClick={tap} role="img" aria-label={label ?? 'Your friend'} style={{ overflow: zoom && !onPart && !children ? 'hidden' : 'visible', cursor: onPart ? 'pointer' : undefined }}>
      <Rig animator={d.animate} action={action} actionKey={actionKey} fixedT={still}>
        <d.Art />
      </Rig>
      {glow && <PartGlow part={glow} tone={glowTone} />}
      {children}
      {good && <circle data-correct cx={good.cx} cy={good.cy} r={1.5} fill="transparent" />}
      {bad && <circle data-wrong cx={bad.cx} cy={bad.cy} r={1.5} fill="transparent" />}
    </svg>
  )
}
export const isHeadPart = (p: string) => HEAD.has(p)
/** close-up that shows a part clearly in a small picture */
export const zoomOf = (p: string) => (HEAD.has(p) ? HEAD_BOX : ['legs', 'knees', 'feet', 'toes'].includes(p) ? '-41 -72 82 82' : '-55 -120 110 110')
