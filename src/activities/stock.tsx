import { Animal, type AnimalId } from '../characters'
import { Art } from '../components/Art'
import type { Item } from '../content/types'
import { sfx } from '../lib/audio'
import { drag } from './drag'
import { tag, wait } from './shared'

/* What the shop, the buffet and the juice bar have in common: the goods laid out in front of the child (fruit in wooden
   crates, cooked food on plates), and the pacing helpers. Miu finds waiting boring (docs/miu.md, 2026-12-30): a voice
   line never blocks the game for longer than `max`. */
export const fast = () => import.meta.env.DEV && location.hash.includes('fast')
export const ms = (n: number) => (fast() ? n / 4 : n)
export const said = (p: Promise<unknown>, min: number, max: number) => Promise.race([Promise.all([p, wait(ms(min))]), wait(ms(max))])

const FRUIT = new Set(['apple', 'banana', 'orange', 'grapes', 'watermelon', 'strawberry', 'pear', 'lemon', 'cherry', 'peach', 'mango', 'pineapple'].map((f) => `food_${f}`))
export const isFruit = (i: Item) => FRUIT.has(i.id)
/** the colour of the juice of each fruit */
const JUICE: Record<string, string> = { food_apple: '#ff6b5e', food_banana: '#ffd84d', food_grapes: '#9b6bff', food_watermelon: '#ff7fa0', food_orange: '#ffa23a', food_strawberry: '#ff5c7a' }
export const juiceOf = (i: Item) => JUICE[i.id] ?? '#ffb347'

type Props = {
  items: Item[]
  /** the drop zones (data-drop) that take the goods */
  zones: string[]
  live: boolean
  state?: (o: Item) => 'wrong' | 'eaten' | ''
  /** dev marks for the test robot */
  correct?: (o: Item) => boolean
  /** true: the piece stays where it was dropped (the game takes it from there) */
  onPick: (o: Item, el: HTMLElement, dragged: boolean) => boolean | void
  /** the piece is carried with tongs */
  tongs?: boolean
  cls?: string
}
export function Stock({ items, zones, live, state, correct, onPick, tongs, cls = '' }: Props) {
  return (
    <div className={`feed-table stock n${items.length} ${cls}`}>
      {items.map((o, k) => {
        const s = state?.(o) ?? ''
        const fruit = isFruit(o)
        return (
          <button key={o.id} type="button" data-good={o.id} {...(live && correct ? tag(correct(o)) : {})} className={`feed-food good ${fruit ? 'crate' : 'dish'} ${s} ${live ? '' : 'rest'}`} style={{ animationDelay: `${k * 0.06}s` }}
            onClick={(e) => { if (live && s !== 'wrong') onPick(o, e.currentTarget, false) }} aria-label={`Food ${k + 1}`}
            {...drag({ part: '.good-grab', off: !live || s !== '', onStart: () => sfx.tap(), onDrop: ({ zone, el }) => (zone && zones.includes(zone) && onPick(o, el as HTMLElement, true) ? 'keep' : undefined) })}>
            {fruit ? <span className="good-box" aria-hidden><Art art={o.art} still className="good-back l" /><Art art={o.art} still className="good-back r" /></span> : <span className="feed-plate" aria-hidden />}
            <span className="good-grab">
              <Art art={o.art} still className="feed-pic" />
              {tongs && <svg className="good-tongs" viewBox="0 0 100 100" aria-hidden><path d="M50 -34 L20 46 M50 -34 L80 46" fill="none" stroke="#7d8aa3" strokeWidth={11} strokeLinecap="round" /><path d="M50 -34 L20 46 M50 -34 L80 46" fill="none" stroke="#dfe6f2" strokeWidth={6} strokeLinecap="round" /><circle cx={50} cy={-34} r={9} fill="#ff6f5e" stroke="#b8402f" strokeWidth={3} /></svg>}
            </span>
            {fruit && <span className="good-front" aria-hidden />}
            {s === 'wrong' && <span className="tag">{o.en}</span>}
          </button>
        )
      })}
    </div>
  )
}

/** the friend who orders at the buffet and at the juice bar: an animal with its order in a bubble (done things are ticked) */
export function Guest({ who, action, wants, done, now, hide, onTap }: { who: AnimalId; action: string; wants: Item[]; done: string[]; now?: string; /** the order is only heard: things not given yet show as "?" */ hide?: boolean; onTap: () => void }) {
  return (
    <button type="button" className="order-guest" onClick={onTap} aria-label={`The ${who}`}>
      <span className={`order-ticket n${wants.length}`}>
        {wants.map((w) => (
          <span key={w.id} className={`order-item ${done.includes(w.id) ? 'done' : ''} ${now === w.id ? 'now' : ''}`}>
            {hide && !done.includes(w.id) ? <b className="order-q">?</b> : <Art art={w.art} still />}
            {done.includes(w.id) && <svg className="order-tick" viewBox="0 0 40 40" aria-hidden><path d="M7 21 l9 9 l17 -20" fill="none" stroke="#1fae5c" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></svg>}
          </span>
        ))}
      </span>
      <Animal id={who} action={action} actionKey={done.length} className="order-animal" />
    </button>
  )
}
