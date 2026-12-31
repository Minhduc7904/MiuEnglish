import type { ReactNode } from 'react'
import { COLORS_THINGS } from './colors'
import { FOOD_THINGS } from './food'
import { TOYS_THINGS } from './toys'
import { WEATHER_THINGS } from './weather'
import { NOODLE_THINGS } from './noodle'
import { MARKET_THINGS } from './big/market'
import { BAKERY_THINGS } from './big/bakery'
import { CLEAN_THINGS } from './big/clean'
import { SENSES_THINGS } from './big/senses'
import { JOBS_THINGS } from './big/jobs'

/* Every clay thing that is not a character: food, toys, shapes, weather signs, clothes, paint.
   A drawing is SVG centred on 0,0 that fits a box of about -48…48 (so <ThingSvg> can frame any of them the same way).
   `color` tints the things that take paint (splat, pot, the white things of the paint game). */
export type ThingDraw = (p: { color?: string }) => ReactNode
export const THING: Record<string, ThingDraw> = { ...COLORS_THINGS, ...FOOD_THINGS, ...TOYS_THINGS, ...WEATHER_THINGS, ...NOODLE_THINGS, ...MARKET_THINGS, ...BAKERY_THINGS, ...CLEAN_THINGS, ...SENSES_THINGS, ...JOBS_THINGS }
export const THING_BOX = '-56 -56 112 112'

/** the drawing itself, for use inside another <svg>; an unknown id shows a dashed circle with its name */
export function Thing({ id, color }: { id: string; color?: string }) {
  const D = THING[id]
  if (D) return <>{D({ color })}</>
  return (
    <>
      <circle r={42} fill={color ?? '#fff'} stroke="#9aa5b8" strokeWidth={3.5} strokeDasharray="8 7" />
      <text y={5} fontSize={13} fontWeight={800} textAnchor="middle" fill="#55648f">{id.replace(/^[a-z]+_/, '')}</text>
    </>
  )
}
export function ThingSvg({ id, color, className }: { id: string; color?: string; className?: string }) {
  return <svg viewBox={THING_BOX} className={className} aria-hidden style={{ overflow: 'visible' }}><Thing id={id} color={color} /></svg>
}
