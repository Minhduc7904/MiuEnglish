import { useEffect, useMemo, useRef, useState } from 'react'
import { type AnimalId, CHARS } from '../characters'
import { Thing, ThingSvg } from '../characters/things'
import { Art, useKid } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { item } from '../content/islands'
import { SHOP_FOOD } from '../content/topics/noodle'
import type { Item } from '../content/types'
import { play, sfx, how } from '../lib/audio'
import { actions, getState, useStore } from '../lib/store'
import { Rig } from '../rig/Rig'
import { type Animator, clamp, ease, subscribe } from '../rig/core'
import { mixPose, smooth, travel } from '../rig/zooBlend'
import { SCENES } from '../scenes/scenes'
import { clearDrag, drag } from './drag'
import { E, RoundDots, type StepProps, reward, shuffle, useAlive, wait } from './shared'
import { Stock, fast, isFruit, ms, said } from './stock'

/* My shop, seen through the seller's eyes: the stall fills the screen, the goods lie on the counter in front of the
   child (fruit in crates at the fruit stand, dishes on plates at the restaurant), and the customers come up to the
   counter. A customer asks for one thing — or for two (`hard`) — the child hands it over, the customer eats, pays with
   coins that go in the jar, and goes on past the stall while the next customer is already coming. The coins are kept (store.coins) and bring new things for the stall.
   Every customer comes in its own way, by its own joints: the rabbit and the frog hop, the bird flies in and lands, the duck, the
   chicken and the penguin waddle, the others trot or gallop. The body moves across the floor exactly as far as the feet push it. */
const CUSTOMERS: AnimalId[] = ['cat', 'dog', 'pig', 'cow', 'lion', 'elephant', 'rabbit', 'bear', 'sheep', 'mouse', 'horse', 'tiger', 'giraffe', 'chicken', 'frog', 'duck', 'bird', 'panda', 'penguin', 'koala', 'hippo']
const MOUTH = 'ellipse[fill="#7a2335"]'

/** how an animal moves when it is not a plain run: `go` its own action, `hop` the length of one hop (s) so that it lands exactly
 *  at the counter, `lead` seconds of the action already done when it comes into view (the bird is already up in the air), `land`
 *  seconds it takes to come down, `mouth` where the beak is when the head has none of the usual mouths, `top` a higher bubble */
type Way = { go: string; hop?: number; lead?: number; land?: number; mouth?: [number, number]; top?: number }
const RUN: Way = { go: 'run' }
const WAYS: Partial<Record<AnimalId, Way>> = {
  rabbit: { go: 'jump', hop: 1.15 },
  frog: { go: 'jump', hop: 1.5 },
  bird: { go: 'fly', lead: 1, land: 0.6, mouth: [58, -76] },
  duck: { go: 'walk', mouth: [64, -86] },
  chicken: { go: 'walk', mouth: [56, -91] },
  giraffe: { go: 'run', top: -266 },
}
const way = (who: AnimalId) => WAYS[who] ?? RUN
/** Miu finds waiting boring: nobody takes longer than this to reach the counter. A slow animal is not pushed faster than its
 *  feet go; it comes in early and waits in the queue, and walks up from there. */
const WAIT = 1.6
type Plan = { v: number; hop: number; near: number; land: number }
const PLANS = new Map<AnimalId, Plan>()
/** distances in the animal's own units: `hop` one hop, `near` how far from the counter it starts its last walk, `land` the landing */
function plan(who: AnimalId): Plan {
  let p = PLANS.get(who)
  if (p) return p
  const d = CHARS[who], w = way(who), lead = w.lead ?? 0
  const come = (at: number) => d.speed(w.go, at + lead)
  if (w.hop) {
    const hop = travel(come, 0, w.hop)
    p = { v: hop / w.hop, hop, near: hop * Math.max(1, Math.floor(2.1 / w.hop)), land: 0 }
  } else {
    let v = Math.abs(come(5))
    if (!(v > 4)) v = 220
    const land = w.land ? v * w.land * 0.5 : 0
    p = { v, hop: 0, near: v * (WAIT - (w.land ?? 0)) + land, land }
  }
  PLANS.set(who, p)
  return p
}
type Mode = 'come' | 'land' | 'hold' | 'still' | 'go'
type Actor = {
  idx: number; who: AnimalId; x: number; mode: Mode
  /** where it stops, and whether that is the counter (or only its place in the queue) */
  to: number; final: boolean
  /** how far into the action the body has been moved, what the joints were last doing, and when the landing began */
  at: number; seen: { a: string; at: number }; landAt: number
  el: SVGGElement | null; anim: Animator; speed: (a: string, at: number) => number
}
/** One customer on the floor. Its animator knows two more actions than the animal's own: `come` and `go` (its way of moving;
 *  a bird that comes also lands); a new action starts from the pose the joints are in. */
function actor(idx: number, who: AnimalId): Actor {
  const d = CHARS[who], w = way(who), lead = w.lead ?? 0, land = w.land ?? 1
  const sunk = (at: number) => ease.inOut(clamp((at - a.landAt) / land))
  const a: Actor = {
    idx, who, x: 0, mode: 'come', to: 0, final: false, at: 0, seen: { a: '', at: 0 }, landAt: 0, el: null,
    anim: smooth((t, at, action) => {
      a.seen = { a: action, at }
      if (action === 'go') return d.animate(t, at, w.go)
      if (action !== 'come') return d.animate(t, at, action)
      const p = d.animate(t, at + lead, w.go)
      /* landing: still flapping, it sinks to the ground and puts its legs down */
      return a.mode === 'land' ? mixPose(p, d.animate(t, at, 'idle'), sunk(at), (id) => !id.startsWith('wing')) : p
    }),
    speed: (mode, at) => mode === 'go' ? d.speed(w.go, at) : mode === 'come' ? d.speed(w.go, at + lead) : mode === 'land' ? d.speed(w.go, at + lead) * (1 - sunk(at)) : 0,
  }
  return a
}
/** coins in the jar that bring the next thing for the stall: flags, lanterns, flowers, bell, star */
export const SHOP_GIFTS = [5, 12, 20, 30, 45]
const giftsFor = (coins: number) => SHOP_GIFTS.filter((n) => coins >= n).length
type Phase = 'in' | 'ask' | 'eat' | 'pay' | 'out' | 'end'
type Fly = { item: Item; x: number; y: number; size: number; dx: number; dy: number }
type Geo = { x0: number; w: number; k: number; stop: number; kid: number; from: number }
const GEO: Geo = { x0: 0, w: 800, k: 1, stop: 300, kid: 660, from: -160 }
/** where a customer who was not in the queue starts: out of sight, or nearer when its feet are slow */
function startX(who: AnimalId, geo: Geo) {
  const p = plan(who), far = (geo.stop - geo.from) / geo.k
  if (p.hop) return geo.stop - Math.min(Math.round(p.near / p.hop), Math.ceil(far / p.hop)) * p.hop * geo.k
  return geo.stop - Math.min(p.near, far) * geo.k
}
/** the place in the queue of the next customer, and where it comes from; nothing when it is quick enough to come from out of sight */
function queue(who: AnimalId, geo: Geo) {
  const p = plan(who), far = (geo.stop - geo.from) / geo.k
  if (way(who).land || p.near > far - 30) return null
  const to = geo.stop - p.near * geo.k
  return { to, x: p.hop ? to - Math.ceil((to - geo.from) / (p.hop * geo.k)) * p.hop * geo.k : geo.from }
}
const BASE = 508 // the floor is hidden behind the counter

/** what is behind the customers: the meadow for the fruit stand, the dining room for the restaurant */
function Backdrop({ theme }: { theme: 'fruit' | 'food' }) {
  const sc = SCENES.meadow
  if (theme === 'fruit') return (
    <>
      <defs>
        <linearGradient id="shop-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sc.sky[0]} /><stop offset="1" stopColor={sc.sky[1]} /></linearGradient>
        <linearGradient id="shop-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sc.ground[0]} /><stop offset="1" stopColor={sc.ground[1]} /></linearGradient>
      </defs>
      <rect y={-300} width={800} height={800} fill="url(#shop-sky)" />
      <sc.Far /><sc.Mid />
      <rect y={sc.groundY - 24} width={800} height={160} fill="url(#shop-gr)" />
      <rect y={sc.groundY - 24} width={800} height={7} fill="#fff" opacity={0.22} />
    </>
  )
  return (
    <>
      <rect y={-300} width={800} height={800} fill="#ffe9cf" />
      {Array.from({ length: 14 }, (_, k) => <rect key={k} x={k * 60} y={-300} width={30} height={640} fill="#ffdfba" />)}
      {[170, 400, 630].map((x) => (
        <g key={x}>
          <rect x={x - 62} y={150} width={124} height={132} rx={16} fill="#8fd3ff" stroke="#fff" strokeWidth={10} />
          <path d={`M${x - 62} 282 q30 -46 62 -20 t62 -10 v30z`} fill="#7ed07a" />
          <circle cx={x + 30} cy={184} r={15} fill="#fff6c2" />
          <path d={`M${x} 150 v132 M${x - 62} 216 h124`} stroke="#fff" strokeWidth={8} />
          <path d={`M${x - 74} 140 h148 v20 q-18 16 -37 0 q-18 16 -37 0 q-18 16 -37 0 q-18 16 -37 0z`} fill="#ff6f5e" stroke="#b8402f" strokeWidth={3} strokeLinejoin="round" />
        </g>
      ))}
      {[285, 515].map((x) => (
        <g key={x}>
          <path d={`M${x} -300 V84`} stroke="#8a5a2c" strokeWidth={4} />
          <path d={`M${x - 34} 122 q0 -40 34 -40 q34 0 34 40z`} fill="#ffc83a" stroke="#c98a00" strokeWidth={4} strokeLinejoin="round" />
          <ellipse cx={x} cy={126} rx={15} ry={9} fill="#fff6c2" />
        </g>
      ))}
      <rect y={340} width={800} height={180} fill="#f2a56e" />
      <rect y={334} width={800} height={12} fill="#fff" opacity={0.7} />
      {Array.from({ length: 21 }, (_, k) => <path key={k} d={`M${k * 40} 346 v160`} stroke="#d98950" strokeWidth={3} />)}
    </>
  )
}

/** what the coins have bought, hanging from one corner of the roof */
function Deco({ side, gifts }: { side: 'l' | 'r'; gifts: number }) {
  return (
    <svg className={`shop-deco ${side}`} viewBox="0 0 150 100" aria-hidden>
      {gifts >= 1 && (
        <g>
          <path d="M0 4 q70 40 150 14" fill="none" stroke="#8a5a2c" strokeWidth={2.5} />
          {[['#3b9eff', 16, 12], ['#ffc83a', 48, 23], ['#3ccf7e', 82, 27], ['#ff8fc0', 116, 23]].map(([c, x, y]) => (
            <path key={c as string} d={`M${x} ${y} h24 l-12 24z`} fill={c as string} stroke="rgba(0,0,0,0.25)" strokeWidth={2} strokeLinejoin="round" />
          ))}
        </g>
      )}
      {gifts >= 2 && (
        <g transform="translate(22 46)">
          <path d="M0 -16 v16" stroke="#8a5a2c" strokeWidth={3} />
          <ellipse cy={18} rx={14} ry={17} fill="#ffe27a" stroke="#e0960c" strokeWidth={3.5} />
          <path d="M-8 2 h16 M-8 34 h16" stroke="#b8402f" strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
      {side === 'r' && gifts >= 4 && (
        <g transform="translate(70 56)">
          <path d="M0 -8 v8" stroke="#8a5a2c" strokeWidth={3} />
          <path d="M-14 26 q0 -26 14 -26 q14 0 14 26z" fill="#ffd34d" stroke="#c98a00" strokeWidth={3.5} strokeLinejoin="round" />
          <circle cy={30} r={5} fill="#c98a00" />
        </g>
      )}
      {side === 'l' && gifts >= 5 && <path transform="translate(74 70) scale(0.9)" d="M0 -24 l7 15 16.5 2.2 -12 11.6 3 16.4 -14.5 -8 -14.5 8 3 -16.4 -12 -11.6 16.5 -2.2z" fill="#ffd34d" stroke="#c98a00" strokeWidth={4} strokeLinejoin="round" />}
    </svg>
  )
}

const Body = ({ who }: { who: AnimalId }) => { const A = CHARS[who].Art; return <A /> }

export function Shop({ items, act, onDone, miss }: StepProps) {
  const two = !!act.hard
  /* the counter stays the same for the whole shift, like a real stall */
  const shelf = useMemo(() => {
    const mine = items.filter((i) => i.more?.feed)
    return mine.length >= 3 ? shuffle(mine).slice(0, 6) : shuffle(SHOP_FOOD.map(item)).slice(0, two ? 6 : 4)
  }, [items, two])
  const theme = shelf.filter(isFruit).length * 2 >= shelf.length ? 'fruit' : 'food'
  const n = act.n ?? 4
  const rounds = useMemo(() => {
    const forced = import.meta.env.DEV ? (globalThis as { __shopCust?: AnimalId[] }).__shopCust : undefined // tests pick the customers
    const who = forced?.length ? forced : shuffle(CUSTOMERS)
    let bag: Item[] = []
    const next = (not?: Item) => {
      if (!bag.some((b) => b !== not)) bag = [...bag, ...shuffle(shelf)]
      return bag.splice(bag.findIndex((b) => b !== not), 1)[0]
    }
    return Array.from({ length: n }, (_, k) => {
      const a = next()
      return { wants: two ? [a, next(a)] : [a], who: who[k % who.length], price: (two ? 2 : 1) + Math.floor(Math.random() * 2) }
    })
  }, [shelf, n, two])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<Phase>('in')
  const [wrong, setWrong] = useState<string[]>([])
  const [given, setGiven] = useState<string[]>([])
  const [eating, setEating] = useState<string | null>(null)
  const [taken, setTaken] = useState(0)
  /* who is on the floor (round numbers: the one who has paid, the one at the counter, the next in the queue) and what each one does */
  const [cast, setCast] = useState<number[]>([])
  const [acts, setActs] = useState<Record<number, { a: string; k: number }>>({})
  const [keeper, setKeeper] = useState({ a: 'idle', k: 0 })
  const [fly, setFly] = useState<Fly | null>(null)
  const [bite, setBite] = useState(0)
  const [gift, setGift] = useState(false)
  /* the order is only heard: its picture shows after a wrong try (Miu, 2026-12-31: showing it at once is too easy) */
  const [peek, setPeek] = useState(false)
  const [geo, setGeo] = useState(GEO)
  const coins = useStore().coins
  const kid = useKid()
  const card = useRef<HTMLDivElement>(null)
  const actors = useRef(new Map<number, Actor>())
  const rr = useRef(0)
  rr.current = r
  const g = useRef(GEO)
  const ph = useRef<Phase>('in')
  const got = useRef<string[]>([])
  const turn = useRef(0)
  const first = useRef(giftsFor(getState().coins))
  const alive = useAlive()
  const { wants, who, price } = rounds[r]
  const left = wants.filter((w) => !given.includes(w.id))
  const cues = (list: Item[]) => list.flatMap((w, k) => (k ? ['pal_and', w.more!.feed] : [w.more!.feed]))
  const want = (w: Item) => w.more?.want ?? w.en
  const go = (p: Phase) => { ph.current = p; setPhase(p) }
  const aAct = (i: number, a: string) => setActs((m) => ({ ...m, [i]: { a, k: (m[i]?.k ?? 0) + 1 } }))
  /** the customer at the counter; one who is on the way keeps moving */
  const cAct = (a: string) => { if (actors.current.get(rr.current)?.mode === 'still') aAct(rr.current, a) }
  const place = (a: Actor) => a.el?.setAttribute('transform', `translate(${a.x.toFixed(1)} ${BASE}) scale(${g.current.k})`)
  const enter = (a: Actor) => { actors.current.set(a.idx, a); setCast((c) => (c.includes(a.idx) ? c : [...c, a.idx])); aAct(a.idx, 'come') }
  const kAct = (a: string) => setKeeper((c) => ({ a, k: c.k + 1 }))

  /* the picture is cropped to fill the card: find the part that shows, and stand the customer and the helper inside it */
  useEffect(() => {
    const el = card.current?.querySelector('.shop-stage')
    if (!el) return
    const fit = () => {
      const { width: w, height: h } = el.getBoundingClientRect()
      const s = Math.max(w / 800, h / 500)
      if (!(s > 0)) return
      const vw = w / s, vh = h / s, x0 = 400 - vw / 2
      const k = Math.max(0.5, Math.min(1.5, (vh - 104 / s) / 300, vw / 345))
      const geo: Geo = { x0, w: vw, k, kid: x0 + vw - 66 * k, stop: x0 + vw * 0.37, from: x0 - 140 * k }
      g.current = geo; setGeo(geo)
      actors.current.forEach((a) => {
        if (a.final) a.to = geo.stop
        if (a.mode === 'still') a.x = geo.stop
        else if (a.mode === 'hold') a.x = a.to = queue(a.who, geo)?.to ?? geo.stop
        place(a)
      })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const arrive = async () => {
    const t = ++turn.current
    go('ask'); cAct('talk'); kAct('wave')
    await said(play(r === 0 && how('shop'), ...cues(wants)), 900, r === 0 ? 11000 : 5000)
    if (alive.current && turn.current === t) { cAct('idle'); kAct('idle') }
  }
  const gone = async () => {
    if (r + 1 < rounds.length) { setR(r + 1); return }
    go('end')
    if (giftsFor(getState().coins) > first.current) {
      setGift(true); sfx.win(); kAct('cheer')
      await said(play('shop_new'), 2000, 4000)
    } else await wait(ms(1100)) // the goodbye
    if (alive.current) onDone()
  }
  const cb = useRef({ arrive })
  cb.current = { arrive }

  /* coming in and going home: the body moves as far as the feet push it, never more. The clock is the one the joints run on. */
  useEffect(() => subscribe(() => {
    const geo = g.current, quick = fast() ? 5 : 1
    actors.current.forEach((a) => {
      if (a.mode === 'hold' || a.mode === 'still' || a.seen.a !== (a.mode === 'go' ? 'go' : 'come')) return
      const mode = a.mode, at = a.seen.at
      if (at < a.at) a.at = 0
      a.x += travel((s) => a.speed(mode, s), a.at, at) * geo.k * quick
      a.at = at
      const stop = () => {
        if (a.final) { a.mode = 'still'; cb.current.arrive() } else { a.mode = 'hold'; aAct(a.idx, 'idle') }
      }
      if (mode === 'go') {
        if (a.x > geo.x0 + geo.w + 150 * geo.k) { actors.current.delete(a.idx); setCast((c) => c.filter((i) => i !== a.idx)); return }
      } else if (mode === 'land') {
        if (a.x > a.to) a.x = a.to
        if (at >= a.landAt + (way(a.who).land ?? 0)) stop()
      } else if (way(a.who).land) {
        if (a.x >= a.to - plan(a.who).land * geo.k) { a.mode = 'land'; a.landAt = at }
      } else if (a.x >= a.to - 3 * geo.k) {
        if (a.x > a.to + 8 * geo.k) a.x = a.to
        stop()
      }
      place(a)
    })
  }), []) // eslint-disable-line

  useEffect(() => {
    turn.current++
    card.current?.querySelectorAll('.good-grab').forEach(clearDrag)
    got.current = []
    setWrong([]); setGiven([]); setEating(null); setTaken(0); setFly(null); setBite(0); setPeek(false)
    /* the next customer: out of the queue if it is there, otherwise in from the left */
    let a = actors.current.get(r)
    if (!a) { a = actor(r, who); a.x = startX(who, g.current); enter(a) }
    else if (a.mode === 'hold') { a.mode = 'come'; a.at = 0; aAct(r, 'come') }
    a.final = true; a.to = g.current.stop
    /* a slow one sets off a whole turn early and waits in the queue, so that its own turn starts close to the counter */
    const nx = r + 1, q = nx < rounds.length && !actors.current.has(nx) && queue(rounds[nx].who, g.current)
    if (q) { const b = actor(nx, rounds[nx].who); b.x = q.x; b.to = q.to; enter(b) }
    go('in'); kAct('idle'); sfx.pop()
  }, [r]) // eslint-disable-line

  const ask = () => { if (ph.current === 'ask') { cAct('talk'); play(...cues(left)).then(() => { if (alive.current && ph.current === 'ask') cAct('idle') }) } }

  const choose = (o: Item, el: HTMLElement) => {
    if (ph.current !== 'ask' || wrong.includes(o.id)) return false
    const need = wants.filter((w) => !got.current.includes(w.id))
    if (!need.includes(o)) {
      const t = ++turn.current
      setWrong((w) => [...w, o.id]); setPeek(true); sfx.bad(); miss(); cAct('oops')
      said(play(o.clip.w, 'pal_no', ...cues(need)), 1200, 5000).then(() => { if (alive.current && turn.current === t) cAct('idle') })
      return false
    }
    hand(o, el, need.length === 1)
    return true
  }
  const hand = async (o: Item, el: HTMLElement, last: boolean) => {
    turn.current++
    go('eat'); sfx.pop(); cAct('idle'); kAct('cheer'); setEating(o.id)
    reward(o, wrong.length === 0)
    const box = card.current!.getBoundingClientRect()
    const from = (el.querySelector('.feed-pic') ?? el).getBoundingClientRect()
    const me = actors.current.get(r)!.el!
    const body = me.getBoundingClientRect()
    const m = me.querySelector(MOUTH)?.getBoundingClientRect()
    const beak = way(who).mouth, ctm = beak && me.getScreenCTM()
    const to = m ? { x: m.left + m.width / 2, y: m.top + m.height / 2 + from.height * 0.16 }
      : ctm ? { x: ctm.a * beak[0] + ctm.c * beak[1] + ctm.e, y: ctm.b * beak[0] + ctm.d * beak[1] + ctm.f + from.height * 0.1 }
        : { x: body.left + body.width * 0.62, y: body.top + body.height * 0.45 }
    setFly({ item: o, x: from.left - box.left, y: from.top - box.top, size: from.width, dx: to.x - (from.left + from.width / 2), dy: to.y - (from.top + from.height / 2) })
    play('w_say_here')
    await wait(ms(480))
    if (!alive.current) return
    cAct('talk')
    for (const b of [1, 3]) {
      setBite(b); sfx.pop()
      await wait(ms(230))
      if (!alive.current) return
    }
    setFly(null); setBite(0); setEating(null); clearDrag(el.querySelector('.good-grab'))
    got.current = [...got.current, o.id]; setGiven(got.current); setWrong([]); setPeek(false)
    sfx.ok()
    if (!last) { go('ask'); cAct('talk'); play(...cues(wants.filter((w) => !got.current.includes(w.id)))).then(() => { if (alive.current && ph.current === 'ask') cAct('idle') }); return }
    go('pay'); cAct('cheer'); kAct('idle'); sfx.star()
    play('pal_yum', r === 0 && how('shop_pay'))
  }

  const collect = async (el: HTMLElement, dragged: boolean) => {
    if (ph.current !== 'pay' || el.dataset.in) return
    el.dataset.in = '1'
    const count = taken + 1
    setTaken(count); sfx.ok(); actions.addCoins(1)
    const jar = card.current!.querySelector('.shop-jar')!.getBoundingClientRect(), c = el.getBoundingClientRect()
    el.style.transition = 'translate 0.3s cubic-bezier(0.4, 0, 0.6, 1), scale 0.3s, opacity 0.15s 0.2s'
    if (!dragged) el.style.translate = `${jar.left + jar.width / 2 - c.left - c.width / 2}px ${jar.top + jar.height / 2 - c.top - c.height / 2}px`
    el.style.scale = '0.35'; el.style.opacity = '0'
    if (count < price) { play(`num_${count}`); return }
    /* the last coin: the customer is already on the way home while the goodbye is said */
    go('out'); kAct('wave')
    play(`num_${count}`, 'w_say_welcome')
    await wait(ms(300))
    if (!alive.current) return
    const me = actors.current.get(r)
    if (me) { me.mode = 'go'; me.final = false; me.at = 0; aAct(r, 'go') }
    gone()
  }

  const won = phase === 'pay' || phase === 'out' || phase === 'end'
  const mood: Mood = phase === 'ask' && wrong.length ? 'oops' : won || phase === 'eat' ? 'cheer' : 'idle'
  const last = shelf.find((o) => o.id === wrong[wrong.length - 1])
  const kd = CHARS[kid]
  const kAnim = useMemo(() => smooth(CHARS[kid].animate), [kid])
  const top = way(who).top ?? -236
  /* the helper stands behind the customer at the counter and in front of everybody else */
  const keeperEl = <g key="kid" transform={`translate(${geo.kid} ${BASE}) scale(${geo.k * 0.92})`}><Rig animator={kAnim} action={keeper.a} actionKey={keeper.k}><kd.Art /></Rig></g>
  const wide = wants.length > 1
  const list = (l: Item[]) => l.map(want).join(' and ')

  return (
    <>
      <div className="move">
        <div className={`scene-card wide feed-card shop-card th-${theme} ph-${phase}`} ref={card}>
          <div className="feed-stage shop-stage" data-drop="customer">
            <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" className="feed-svg" role="img" aria-label="The shop">
              <Backdrop theme={theme} />
              {[...cast].sort((a, b) => (a === r ? 1 : b === r ? -1 : a - b)).flatMap((i) => {
                const a = actors.current.get(i)
                if (!a) return []
                const me = i === r
                const el = (
                  <g key={i} ref={(el) => { a.el = el; place(a) }} onClick={me ? ask : undefined} style={me ? { cursor: 'pointer' } : undefined}>
                    {me && <rect x={-110} y={-190} width={220} height={200} fill="transparent" />}
                    <Rig animator={a.anim} action={acts[i]?.a ?? 'come'} actionKey={acts[i]?.k ?? 0}><Body who={a.who} /></Rig>
                    {me && (phase === 'ask' || phase === 'eat') && (
                      <g className="shop-bubble" transform={`translate(6 ${top})`}>
                        <path d="M-16 34 l-8 26 l30 -26z" fill="#fff" stroke="#27305a" strokeWidth={4} strokeLinejoin="round" />
                        <rect x={wide ? -96 : -52} y={-52} width={wide ? 192 : 104} height={90} rx={30} fill="#fff" stroke="#27305a" strokeWidth={4} />
                        <path d="M-14 35 l-5 15 l19 -15z" fill="#fff" />
                        {wants.map((w, k) => (
                          <g key={w.id} transform={`translate(${wide ? (k ? 46 : -46) : 0} -7)`}>
                            {peek || given.includes(w.id) || phase === 'eat' && eating === w.id
                              ? <g transform="scale(0.72)" opacity={given.includes(w.id) ? 0.35 : 1}><Thing id={w.art.k === 'prop' ? w.art.id : ''} /></g>
                              : <text y={24} fontSize={64} fontWeight={800} textAnchor="middle" fill="#ff8a2a" fontFamily="'Baloo 2', sans-serif">?</text>}
                            {given.includes(w.id) && <path className="shop-tick" d="M-20 2 l14 14 l26 -30" fill="none" stroke="#1fae5c" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}
                          </g>
                        ))}
                      </g>
                    )}
                  </g>
                )
                return me ? [keeperEl, el] : [el]
              })}
              {!cast.includes(r) && keeperEl}
            </svg>
            <Deco side="l" gifts={giftsFor(coins)} /><Deco side="r" gifts={giftsFor(coins)} />
            {giftsFor(coins) >= 3 && (
              <svg className="shop-pot" viewBox="-30 -50 60 62" aria-hidden>
                {[[-12, -30, '#ff8fc0'], [10, -38, '#ffc83a'], [0, -20, '#b9a2ff']].map(([x, y, c]) => (
                  <g key={c as string}><path d={`M0 -8 L${x} ${y}`} stroke="#2f8f37" strokeWidth={3} /><circle cx={x as number} cy={y as number} r={9} fill={c as string} stroke="rgba(0,0,0,0.25)" strokeWidth={2} /><circle cx={x as number} cy={y as number} r={3.5} fill="#fff" /></g>
                ))}
                <path d="M-16 -12 h32 l-5 20 h-22z" fill="#e8704a" stroke="#a8402a" strokeWidth={3} strokeLinejoin="round" />
              </svg>
            )}
            <span className={`shop-jar ${taken ? 'got' : ''}`} key={`jar${taken}`} data-drop="jar" aria-label={`${coins} coins`}>
              <ThingSvg id="jar" /><b>{coins}</b>
            </span>
            {phase === 'pay' && (
              <div className="shop-coins" key={r}>
                {Array.from({ length: price }, (_, k) => (
                  <button key={k} type="button" className="shop-coin" style={{ animationDelay: `${k * 0.08}s` }} aria-label={`Coin ${k + 1}`} onClick={(e) => collect(e.currentTarget, false)}
                    {...drag({ onStart: () => sfx.tap(), onDrop: ({ zone, el }) => { if (zone !== 'jar') return; collect(el as HTMLElement, true); return 'keep' } })}>
                    <ThingSvg id="coin" />
                  </button>
                ))}
              </div>
            )}
            {gift && <div className="shop-new"><Icon name="sparkle" size={30} /> New for your shop!</div>}
          </div>
          <div className="shop-awning" aria-hidden>{Array.from({ length: 9 }, (_, k) => <i key={k} />)}</div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={ask}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'in' ? <b>Hello!</b> : phase === 'ask' ? (!peek ? <>Listen! <b>What do I want?</b></> : left.length > 1 ? <><b>{left[0].en}</b> and <b>{left[1].en}</b>, please!</> : <>I want <b>{list(left)}</b>, please!</>) : phase === 'eat' ? <b>Here you are!</b> : phase === 'pay' ? <b>Thank you!</b> : <b>You're welcome!</b>}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={phase === 'out' || phase === 'end'} onStage />
          <Stock items={shelf} zones={['customer']} live={phase === 'ask'} cls="shop-table"
            state={(o) => (wrong.includes(o.id) ? 'wrong' : eating === o.id ? 'eaten' : '')}
            correct={(o) => left.includes(o)} onPick={(o, el) => choose(o, el)} />
          {fly && (
            <div className={`feed-fly b${bite}`} style={{ left: fly.x, top: fly.y, width: fly.size, height: fly.size, '--dx': `${fly.dx}px`, '--dy': `${fly.dy}px` } as React.CSSProperties} aria-hidden>
              <span className="feed-bite"><Art art={fly.item.art} still /></span>
              {bite > 0 && <span className="feed-crumbs" key={bite}><i /><i /><i /><i /></span>}
            </div>
          )}
        </div>
      </div>
      <Coach mood={mood} onTap={() => { if (ph.current === 'ask') play(how('shop'), ...cues(left)); else if (ph.current === 'pay') play(how('shop_pay')) }}>
        {phase === 'pay' ? <>The {who} pays <E>{price === 1 ? 'one coin' : `${price} coins`}</E>. Put {price === 1 ? 'it' : 'them'} in the jar!</>
          : phase === 'out' || phase === 'end' ? <><E>You're welcome!</E> Bye-bye, {who}!</>
            : phase === 'eat' ? <><E>Here you are!</E> Yum, yum!</>
              : last ? <>That is <E>{last.en}</E>. The {who} wants <E>{list(left)}</E>.</>
                : phase === 'ask' ? <><E>Listen</E> to the {who}. Give the {who} the right food!</>
                  : <>This is your shop! Here comes a {who}.</>}
      </Coach>
    </>
  )
}
