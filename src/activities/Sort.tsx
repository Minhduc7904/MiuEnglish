import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { THING } from '../characters/things'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { ITEMS } from '../content/islands'
import { COLORS, edgeOf } from '../content/topics/colors'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { drag } from './drag'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive, wait } from './shared'

/* "Sort it!" One friend or thing at a time, and big bins to put it in. Three variants (act.set):
   home  - where does the animal live: farm, jungle or water;
   color - what colour is the thing: three paint pots;
   wear  - when do you wear it: a hot sun or a cold snowflake. */
type Kind = 'home' | 'color' | 'wear'
type Bin = { id: string; en: string; vi: string; say?: string; draw: ReactNode; hex?: string }
type Round = { it: Item; bins: Bin[]; right: string; yes: string; sentence: string; gets: Item }

const fast = () => import.meta.env.DEV && location.hash.includes('fast')
const ms = (n: number) => (fast() ? n / 4 : n)
const L = { stroke: '#00000000', strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const ln = (c: string, w = 3.5) => ({ ...L, stroke: c, strokeWidth: w })

/* ── the three homes, as little clay scenes ── */
const Pic = ({ children }: { children: ReactNode }) => <svg className="sort-pic" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden>{children}</svg>
const Farm = () => (
  <Pic>
    <rect width={120} height={120} fill="#bfe9ff" />
    <circle cx={98} cy={18} r={11} fill="#ffd84f" {...ln('#e0a514', 3)} />
    <path d="M-4 70 Q30 54 62 66 T124 62 V124 H-4Z" fill="#8fdc76" />
    <path d="M-4 84 Q40 72 124 82 V124 H-4Z" fill="#6fca5c" />
    <path d="M30 76 V44 L38 30 L60 20 L82 30 L90 44 V76Z" fill="#f2564b" {...ln('#a52c25')} />
    <path d="M26 46 L37 28 L60 17 L83 28 L94 46" fill="none" {...ln('#a52c25', 6)} />
    <path d="M26 46 L37 28 L60 17 L83 28 L94 46" fill="none" {...ln('#fff7ea', 2.5)} />
    <rect x={52} y={30} width={16} height={11} rx={2} fill="#5a3a2a" {...ln('#fff7ea', 2.5)} />
    <rect x={46} y={50} width={28} height={26} rx={2} fill="#d9433a" {...ln('#fff7ea', 2.5)} />
    <path d="M46 50 L74 76 M74 50 L46 76" {...ln('#fff7ea', 2.5)} />
    <path d="M2 82 V70 M14 82 V70 M-2 74 H20 M100 84 V72 M112 84 V72 M96 76 H122" {...ln('#b07a3d', 4)} />
  </Pic>
)
const Jungle = () => (
  <Pic>
    <rect width={120} height={120} fill="#bdeed1" />
    <path d="M-4 78 Q40 66 124 76 V124 H-4Z" fill="#3fae4f" />
    <path d="M22 84 C20 60 24 40 20 14 M96 86 C98 60 93 36 98 10" fill="none" {...ln('#6b4423', 12)} />
    <path d="M22 84 C20 60 24 40 20 14 M96 86 C98 60 93 36 98 10" fill="none" {...ln('#a36a3a', 7)} />
    <path d="M20 16 C0 2 -14 14 -10 28 C2 16 12 18 20 16Z M20 16 C30 -6 54 -2 56 14 C42 8 30 12 20 16Z M20 18 C6 26 0 40 4 50 C10 34 16 26 20 18Z M20 18 C38 20 46 34 42 46 C36 32 28 24 20 18Z" fill="#35b35a" {...ln('#1d7a3a', 3)} />
    <path d="M98 12 C78 -4 62 6 64 22 C76 10 88 12 98 12Z M98 12 C112 -6 132 4 130 20 C118 10 108 12 98 12Z M98 14 C82 20 76 36 80 46 C86 30 92 22 98 14Z M98 14 C114 18 122 32 118 44 C112 30 106 22 98 14Z" fill="#4cc76a" {...ln('#1d7a3a', 3)} />
    <path d="M40 0 Q52 26 44 44 M76 0 Q70 18 76 32" fill="none" {...ln('#2c9a4b', 3.5)} />
    <path d="M-2 92 q10 -22 22 -2 q8 -18 20 0 M80 94 q10 -20 20 -2 q8 -14 22 0" fill="#2c9a4b" {...ln('#1d7a3a', 3)} />
    <circle cx={45} cy={46} r={4.5} fill="#ff6fa5" {...ln('#d6477f', 2)} />
  </Pic>
)
const Water = () => (
  <Pic>
    <rect width={120} height={120} fill="#c9efff" />
    <path d="M-4 52 Q30 42 60 50 T124 46 V60 H-4Z" fill="#9fdf86" />
    <path d="M-4 58 Q30 50 60 56 T124 54 V124 H-4Z" fill="#4db4f2" />
    <path d="M10 72 q8 -5 16 0 M70 68 q8 -5 16 0 M40 100 q8 -5 16 0 M88 96 q8 -5 16 0" fill="none" {...ln('#bfe8ff', 3)} />
    <path d="M22 90 a15 8 0 1 0 30 0 a15 8 0 1 0 -30 0 M37 90 L50 84" fill="#58c65e" {...ln('#2c8f3d', 3)} />
    <path d="M78 80 a11 6 0 1 0 22 0 a11 6 0 1 0 -22 0" fill="#58c65e" {...ln('#2c8f3d', 3)} />
    <circle cx={89} cy={77} r={4.5} fill="#ff9fc4" {...ln('#d6477f', 2)} />
    <path d="M104 62 V28 M112 64 V36 M8 62 V34" {...ln('#2c8f3d', 3.5)} />
    <path d="M104 22 v12 M112 30 v12 M8 28 v12" {...ln('#8a5327', 7)} />
  </Pic>
)
/* ── a pot of paint ── */
const Pot = ({ hex }: { hex: string }) => {
  const edge = edgeOf(hex)
  return (
    <svg className="sort-pic pot" viewBox="-50 -52 100 100" aria-hidden>
      <path d="M-30 -22 C-30 -50 30 -50 30 -22" fill="none" {...ln('#8d98ad', 4)} />
      <path d="M-34 -22 L-28 34 Q0 44 28 34 L34 -22Z" fill="#f4f6fb" {...ln('#8d98ad')} />
      <path d="M-34 -22 L-33 -8 Q0 2 33 -8 L34 -22Z" fill={hex} />
      <path d="M-20 -6 q1 20 6 20 q5 0 4 -18 M8 -3 q0 12 5 12 q5 0 4 -13" fill={hex} {...ln(edge, 3)} />
      <ellipse cy={-22} rx={34} ry={10} fill={hex} {...ln(edge)} />
      <ellipse cx={-10} cy={-25} rx={12} ry={3} fill="#fff" opacity={0.4} />
      <path d="M-34 -22 L-28 34 Q0 44 28 34 L34 -22" fill="none" {...ln('#8d98ad')} />
    </svg>
  )
}
/* ── hot and cold ── */
const Sun = () => (
  <svg className="sort-pic sign" viewBox="-50 -50 100 100" aria-hidden>
    {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -44 L7 -30 H-7Z" transform={`rotate(${i * 45})`} fill="#ffb02e" {...ln('#d9820a', 3)} />)}
    <circle r={25} fill="#ffd23a" {...ln('#d9820a')} />
    <ellipse cx={-9} cy={-11} rx={9} ry={5} fill="#fff" opacity={0.45} transform="rotate(-25 -9 -11)" />
    <ellipse cx={-9} cy={0} rx={2.6} ry={3.6} fill="#8a4b05" />
    <ellipse cx={9} cy={0} rx={2.6} ry={3.6} fill="#8a4b05" />
    <path d="M-9 9 q9 8 18 0" fill="none" {...ln('#8a4b05', 3)} />
  </svg>
)
const Flake = () => (
  <svg className="sort-pic sign" viewBox="-50 -50 100 100" aria-hidden>
    {[0, 60, 120].map((a) => <path key={a} d="M0 -40 V40 M0 -40 m-9 5 l9 9 l9 -9 M0 40 m-9 -5 l9 -9 l9 9" transform={`rotate(${a})`} fill="none" {...ln('#3b82c9', 11)} />)}
    {[0, 60, 120].map((a) => <path key={a} d="M0 -40 V40 M0 -40 m-9 5 l9 9 l9 -9 M0 40 m-9 -5 l9 -9 l9 9" transform={`rotate(${a})`} fill="none" {...ln('#fff', 5)} />)}
    <circle r={8} fill="#fff" {...ln('#3b82c9', 3)} />
  </svg>
)

const HOMES: Bin[] = [
  { id: 'farm', en: 'farm', vi: 'nông trại', draw: <Farm /> },
  { id: 'jungle', en: 'jungle', vi: 'rừng xanh', draw: <Jungle /> },
  { id: 'water', en: 'water', vi: 'dưới nước', draw: <Water /> },
]
const HOME_CLIP = { farm: 'home_farm', jungle: 'home_jungle', water: 'home_water' }
const HOME_EN = { farm: 'It lives on the farm.', jungle: 'It lives in the jungle.', water: 'It lives in the water.' }
const WEARS: Bin[] = [
  { id: 'hot', en: 'hot', vi: 'trời nóng', say: 'w_wx_hot', draw: <Sun /> },
  { id: 'cold', en: 'cold', vi: 'trời lạnh', say: 'w_wx_cold', draw: <Flake /> },
]
const WEAR_CLIP = { hot: 's_wx_hot', cold: 's_wx_cold' }
/** colours a small child may mix up on a drawing: never offered as each other's wrong pot */
const NEAR = [['orange', 'yellow', 'brown'], ['red', 'orange'], ['pink', 'red', 'purple'], ['white', 'grey'], ['black', 'grey'], ['blue', 'purple'], ['black', 'brown']]
const near = (a: string, b: string) => NEAR.some((g) => g.includes(a.slice(4)) && g.includes(b.slice(4)))
const potOf = (c: Item): Bin => ({ id: c.id, en: c.en, vi: c.vi, say: c.clip.w, hex: c.color, draw: <Pot hex={c.color!} /> })

const uniq = (a: Item[]) => a.filter((x, i) => a.findIndex((y) => y.id === x.id) === i)
/** n items, the new words first, spread over the groups as evenly as the words allow */
function spread(fresh: Item[], old: Item[], n: number, group: (i: Item) => string) {
  const out = shuffle(fresh).slice(0, n)
  const rest = shuffle(old)
  while (out.length < n && rest.length) {
    const count = (g: string) => out.filter((o) => group(o) === g).length
    rest.sort((a, b) => count(group(a)) - count(group(b)))
    out.push(rest.shift()!)
  }
  return shuffle(out)
}
function build(kind: Kind, items: Item[], pool: Item[], n: number): Round[] {
  if (kind === 'color') {
    const all = ITEMS.filter((i) => i.color && (i.topic === 'food' || i.topic === 'toys'))
    const drawn = all.filter((i) => i.art.k === 'prop' && THING[i.art.id])
    const cand = drawn.length >= 4 ? drawn : all
    return spread([], cand, n, (i) => i.color!).map((it) => {
      const c = COLORS.find((x) => x.id === it.color)!
      const others = shuffle(COLORS.filter((x) => x.id !== c.id && !near(x.id, c.id)))
      const two = [others[0], others.find((x) => x !== others[0] && !near(x.id, others[0].id)) ?? others[1]]
      return { it, bins: shuffle([c, ...two]).map(potOf), right: c.id, yes: c.clip.s ?? c.clip.w, sentence: c.sentence ?? c.en, gets: c }
    })
  }
  const has = (i: Item) => (kind === 'home' ? !!i.home : !!i.wear)
  const fresh = items.filter(has)
  const old = uniq(pool).filter((i) => has(i) && !fresh.some((f) => f.id === i.id))
  return spread(fresh, old, n, (i) => (kind === 'home' ? i.home! : i.wear!)).map((it) =>
    kind === 'home'
      ? { it, bins: HOMES, right: it.home!, yes: HOME_CLIP[it.home!], sentence: HOME_EN[it.home!], gets: it }
      : { it, bins: WEARS, right: it.wear!, yes: WEAR_CLIP[it.wear!], sentence: it.wear === 'hot' ? "It's hot!" : "It's cold!", gets: it })
}
const ASK = { home: 'Where does it live?', color: 'What color is it?', wear: 'When do you wear it?' }

export function Sort({ items, pool, act, onDone, miss }: StepProps) {
  const kind: Kind = act.set === 'color' || act.set === 'wear' ? act.set : 'home'
  const rounds = useMemo(() => build(kind, items, pool, act.n ?? 6), [kind, items, pool, act.n])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [phase, setPhase] = useState<'ask' | 'go' | 'in'>('ask')
  const [fly, setFly] = useState({ x: 0, y: 0 })
  const alive = useAlive()
  const itemEl = useRef<HTMLButtonElement>(null)
  const binEls = useRef<Record<string, HTMLButtonElement | null>>({})
  const { it, bins, right, yes, sentence, gets } = rounds[r]
  const isAnimal = it.art.k === 'animal'
  const won = phase !== 'ask'
  const q = kind === 'home' ? 'q_live' : kind === 'color' ? 'q_color' : 'q_wear'
  const ask = () => play(it.clip.w, q)

  useEffect(() => {
    sfx.pop()
    play(r === 0 && (kind === 'home' ? vi('sort_home') : kind === 'color' ? vi('sort_color') : vi('sort_wear')), it.clip.w, q)
  }, [r]) // eslint-disable-line

  const choose = async (b: Bin, off?: { dx: number; dy: number }) => {
    if (won || wrong.includes(b.id)) return
    if (b.id !== right) {
      setWrong((w) => [...w, b.id]); sfx.bad(); miss()
      await play(b.say, vi('wrong'), it.clip.w, q)
      return
    }
    const from = itemEl.current?.getBoundingClientRect(), to = binEls.current[b.id]?.getBoundingClientRect()
    if (from && to) setFly({ x: to.left + to.width / 2 - (from.left + from.width / 2) + (off?.dx ?? 0), y: to.top + to.height * 0.45 - (from.top + from.height / 2) + (off?.dy ?? 0) })
    setPhase('go'); sfx.pop(); setTimeout(sfx.ok, 120)
    reward(gets, wrong.length === 0)
    const said = play('e_yes', yes)
    await wait(ms(isAnimal ? 850 : 480))
    if (!alive.current) return
    setPhase('in'); sfx.pop()
    await said
    await wait(ms(900))
    if (!alive.current) return
    if (r + 1 < rounds.length) { setWrong([]); setPhase('ask'); setR(r + 1) }
    else onDone()
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = bins.find((b) => b.id === wrong[wrong.length - 1])
  const home = bins.find((b) => b.id === right)!

  return (
    <>
      <div className="move">
        <div className={`scene-card wide sort-card sort-${kind}`}>
          <button type="button" className="prompt on-stage" onClick={ask}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{ASK[kind]}</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div className="sort-lay">
            <div className="sort-mid" key={r}>
              {phase !== 'in' && (
                <button
                  type="button" ref={itemEl} onClick={ask} aria-label={it.en}
                  {...drag({ off: won, onStart: sfx.tap, onDrop: ({ zone, dx, dy }) => { const b = bins.find((x) => x.id === zone); if (!b) return; choose(b, { dx, dy }); return b.id === right ? 'keep' : undefined } })}
                  className={`sort-item ${isAnimal ? 'ani' : ''} ${phase === 'go' ? (isAnimal ? 'ok' : 'fly') : ''}`}
                  style={{ '--fx': `${fly.x}px`, '--fy': `${fly.y}px` } as CSSProperties}
                >
                  <Art art={it.art} action={phase === 'go' && isAnimal ? 'cheer' : undefined} />
                  <span className="tag">{it.en}</span>
                </button>
              )}
            </div>
            <div className={`sort-bins n${bins.length}`}>
              {bins.map((b) => {
                const hit = won && b.id === right
                return (
                  <button
                    key={b.id} type="button" ref={(el) => { binEls.current[b.id] = el }} {...tag(b.id === right)} data-drop={b.id}
                    className={`sort-bin ${hit ? 'right' : ''} ${wrong.includes(b.id) ? 'wrong' : ''} ${won && !hit ? 'fade' : ''}`}
                    style={b.hex ? ({ '--hex': b.hex } as CSSProperties) : undefined}
                    onClick={() => choose(b)} aria-label={b.vi}
                  >
                    {b.draw}
                    {hit && phase === 'in' && <span className="sort-in"><Art art={it.art} action={isAnimal ? 'cheer' : undefined} /></span>}
                    <span className="tag">{b.en}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(kind === 'home' ? vi('sort_home') : kind === 'color' ? vi('sort_color') : vi('sort_wear'), it.clip.w, q)}>
        {won ? <><E>{sentence}</E> {kind === 'home' ? <>Bạn <E>{it.en}</E> sống ở {home.vi}!</> : kind === 'color' ? <><E>{it.en}</E> có {home.vi}!</> : <><E>{it.en}</E> mặc khi {home.vi}!</>}</>
          : last ? <>Đó là <E>{last.en}</E>, chưa đúng rồi. Bé chọn lại nhé!</>
            : kind === 'home' ? <><E>{ASK.home}</E> Bạn <E>{it.en}</E> sống ở đâu? Bé kéo bạn ấy về đúng nhà nhé.</>
              : kind === 'color' ? <><E>{ASK.color}</E> <E>{it.en}</E> màu gì? Bé kéo nó vào hũ sơn cùng màu nhé.</>
                : <><E>{ASK.wear}</E> <E>{it.en}</E> mặc khi trời nóng hay trời lạnh? Bé kéo nó vào ô đúng nhé.</>}
      </Coach>
    </>
  )
}
