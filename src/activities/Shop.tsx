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
import { subscribe } from '../rig/core'
import { SCENES } from '../scenes/scenes'
import { clearDrag, drag } from './drag'
import { E, RoundDots, type StepProps, reward, shuffle, useAlive, wait } from './shared'
import { Stock, fast, isFruit, ms, said } from './stock'

/* My shop, seen through the seller's eyes: the stall fills the screen, the goods lie on the counter in front of the
   child (fruit in crates at the fruit stand, dishes on plates at the restaurant), and the customers come up to the
   counter. A customer asks for one thing — or for two (`hard`) — the child hands it over, the customer eats, pays with
   coins that go in the jar, and runs on past the stall while the next customer is already coming. The coins are kept (store.coins) and bring new things for the stall.
   The customers really run: the body moves across the floor at exactly the speed of the feet. */
const CUSTOMERS: AnimalId[] = ['cat', 'dog', 'pig', 'cow', 'lion', 'elephant', 'rabbit', 'bear', 'sheep', 'mouse']
const MOUTH = 'ellipse[fill="#7a2335"]'
/** coins in the jar that bring the next thing for the stall: flags, lanterns, flowers, bell, star */
export const SHOP_GIFTS = [5, 12, 20, 30, 45]
const giftsFor = (coins: number) => SHOP_GIFTS.filter((n) => coins >= n).length
type Phase = 'in' | 'ask' | 'eat' | 'pay' | 'out' | 'end'
type Fly = { item: Item; x: number; y: number; size: number; dx: number; dy: number }
type Geo = { x0: number; w: number; k: number; stop: number; kid: number; from: number }
const GEO: Geo = { x0: 0, w: 800, k: 1, stop: 300, kid: 660, from: -160 }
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

const GhostArt = ({ who }: { who: AnimalId }) => { const A = CHARS[who].Art; return <A /> }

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
    const who = shuffle(CUSTOMERS)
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
  const [cust, setCust] = useState({ a: 'run', k: 0 })
  const [keeper, setKeeper] = useState({ a: 'idle', k: 0 })
  const [fly, setFly] = useState<Fly | null>(null)
  const [bite, setBite] = useState(0)
  const [gift, setGift] = useState(false)
  const [ghost, setGhost] = useState<AnimalId | null>(null)
  const [geo, setGeo] = useState(GEO)
  const coins = useStore().coins
  const kid = useKid()
  const card = useRef<HTMLDivElement>(null)
  const mover = useRef<SVGGElement>(null)
  const away = useRef<SVGGElement>(null)
  const leaving = useRef<{ who: AnimalId; x: number; start: number } | null>(null)
  const g = useRef(GEO)
  const st = useRef({ mode: 'in' as 'in' | 'still', x: GEO.from, start: -1, last: -1 })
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
  const cAct = (a: string) => setCust((c) => ({ a, k: c.k + 1 }))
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
      if (st.current.mode === 'still') st.current.x = geo.stop
      g.current = geo; setGeo(geo)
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

  /* coming in and going home at a run: the body moves as far as the feet push it, never more */
  useEffect(() => {
    const d = CHARS[who]
    return subscribe((t) => {
      const s = st.current
      if (s.start < 0) s.start = t
      const dt = s.last < 0 ? 0 : Math.min(0.05, t - s.last)
      s.last = t
      if (s.mode !== 'still') {
        let v = Math.abs(d.speed('run', t - s.start)) * g.current.k
        if (!(v > 4)) v = 220
        const step = v * dt * (fast() ? 5 : 1)
        s.x += step
        if (s.x >= g.current.stop) { s.x = g.current.stop; s.mode = 'still'; cb.current.arrive() }
      }
      mover.current?.setAttribute('transform', `translate(${s.x.toFixed(1)} ${BASE}) scale(${g.current.k})`)
      /* the customer who has paid runs on past the stall while the next one is already coming */
      const l = leaving.current
      if (l) {
        if (l.start < 0) l.start = t
        let v = Math.abs(CHARS[l.who].speed('run', t - l.start)) * g.current.k
        if (!(v > 4)) v = 220
        l.x += v * dt * (fast() ? 5 : 1)
        away.current?.setAttribute('transform', `translate(${l.x.toFixed(1)} ${BASE}) scale(${g.current.k})`)
        if (l.x > g.current.x0 + g.current.w + 140 * g.current.k) { leaving.current = null; setGhost(null) }
      }
    })
  }, [who])

  useEffect(() => {
    turn.current++
    card.current?.querySelectorAll('.good-grab').forEach(clearDrag)
    got.current = []
    setWrong([]); setGiven([]); setEating(null); setTaken(0); setFly(null); setBite(0)
    st.current = { mode: 'in', x: g.current.from, start: -1, last: -1 }
    go('in'); cAct('run'); kAct('idle'); sfx.pop()
  }, [r]) // eslint-disable-line

  const ask = () => { if (ph.current === 'ask') { cAct('talk'); play(...cues(left)).then(() => { if (alive.current && ph.current === 'ask') cAct('idle') }) } }

  const choose = (o: Item, el: HTMLElement) => {
    if (ph.current !== 'ask' || wrong.includes(o.id)) return false
    const need = wants.filter((w) => !got.current.includes(w.id))
    if (!need.includes(o)) {
      const t = ++turn.current
      setWrong((w) => [...w, o.id]); sfx.bad(); miss(); cAct('oops')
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
    const body = mover.current!.getBoundingClientRect()
    const m = mover.current!.querySelector(MOUTH)?.getBoundingClientRect()
    const to = m ? { x: m.left + m.width / 2, y: m.top + m.height / 2 + from.height * 0.16 } : { x: body.left + body.width * 0.62, y: body.top + body.height * 0.45 }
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
    got.current = [...got.current, o.id]; setGiven(got.current); setWrong([])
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
    leaving.current = { who, x: st.current.x, start: -1 }; setGhost(who)
    gone()
  }

  const won = phase === 'pay' || phase === 'out' || phase === 'end'
  const mood: Mood = phase === 'ask' && wrong.length ? 'oops' : won || phase === 'eat' ? 'cheer' : 'idle'
  const last = shelf.find((o) => o.id === wrong[wrong.length - 1])
  const d = CHARS[who], kd = CHARS[kid]
  const wide = wants.length > 1
  const list = (l: Item[]) => l.map(want).join(' and ')

  return (
    <>
      <div className="move">
        <div className={`scene-card wide feed-card shop-card th-${theme} ph-${phase}`} ref={card}>
          <div className="feed-stage shop-stage" data-drop="customer">
            <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" className="feed-svg" role="img" aria-label="The shop">
              <Backdrop theme={theme} />
              {ghost && <g ref={away} transform={`translate(${geo.stop} ${BASE}) scale(${geo.k})`}><Rig key={ghost} animator={CHARS[ghost].animate} action="run"><GhostArt who={ghost} /></Rig></g>}
              <g transform={`translate(${geo.kid} ${BASE}) scale(${geo.k * 0.92})`}><Rig animator={kd.animate} action={keeper.a} actionKey={keeper.k}><kd.Art /></Rig></g>
              <g ref={mover} onClick={ask} style={{ cursor: 'pointer' }}>
                <rect x={-110} y={-190} width={220} height={200} fill="transparent" />
                {ghost !== who && <Rig key={who} animator={d.animate} action={cust.a} actionKey={cust.k}><d.Art /></Rig>}
                {(phase === 'ask' || phase === 'eat') && (
                  <g className="shop-bubble" transform="translate(6 -236)">
                    <path d="M-16 34 l-8 26 l30 -26z" fill="#fff" stroke="#27305a" strokeWidth={4} strokeLinejoin="round" />
                    <rect x={wide ? -96 : -52} y={-52} width={wide ? 192 : 104} height={90} rx={30} fill="#fff" stroke="#27305a" strokeWidth={4} />
                    <path d="M-14 35 l-5 15 l19 -15z" fill="#fff" />
                    {wants.map((w, k) => (
                      <g key={w.id} transform={`translate(${wide ? (k ? 46 : -46) : 0} -7)`}>
                        <g transform="scale(0.72)" opacity={given.includes(w.id) ? 0.35 : 1}><Thing id={w.art.k === 'prop' ? w.art.id : ''} /></g>
                        {given.includes(w.id) && <path className="shop-tick" d="M-20 2 l14 14 l26 -30" fill="none" stroke="#1fae5c" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}
                      </g>
                    ))}
                  </g>
                )}
              </g>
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
            <span>{phase === 'in' ? <b>Hello!</b> : phase === 'ask' ? (left.length > 1 ? <><b>{left[0].en}</b> and <b>{left[1].en}</b>, please!</> : <>I want <b>{list(left)}</b>, please!</>) : phase === 'eat' ? <b>Here you are!</b> : phase === 'pay' ? <b>Thank you!</b> : <b>You're welcome!</b>}</span>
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
                : phase === 'ask' ? <>The {who} says: <E>I want {list(left)}, please!</E> Give {left.length > 1 ? 'them' : 'it'} to the {who}.</>
                  : <>This is your shop! Here comes a {who}.</>}
      </Coach>
    </>
  )
}
