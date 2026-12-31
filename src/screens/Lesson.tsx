import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CopyMe } from '../activities/CopyMe'
import { Find } from '../activities/Find'
import { FreezeDance } from '../activities/FreezeDance'
import { Learn } from '../activities/Learn'
import { Match } from '../activities/Match'
import { Reward } from '../activities/Reward'
import { Rhythm } from '../activities/Rhythm'
import { SimonSays } from '../activities/SimonSays'
import { Song } from '../activities/Song'
import { WhatDoing } from '../activities/WhatDoing'
import { BalloonPop } from '../activities/BalloonPop'
import { Build } from '../activities/Build'
import { ConnectDots } from '../activities/ConnectDots'
import { Follow } from '../activities/Follow'
import { HowMany } from '../activities/HowMany'
import { HowFeel, HowOld } from '../activities/Quiz'
import { WhereIs } from '../activities/WhereIs'
import { WhichMore } from '../activities/WhichMore'
import { Paint } from '../activities/Paint'
import { WhatColor } from '../activities/WhatColor'
import { MixColor } from '../activities/MixColor'
import { Train } from '../activities/Train'
import { Feed } from '../activities/Feed'
import { Bingo } from '../activities/Bingo'
import { Sort } from '../activities/Sort'
import { Puzzle } from '../activities/Puzzle'
import { ShapeSorter } from '../activities/ShapeSorter'
import { HideSeek } from '../activities/HideSeek'
import { WeatherWheel } from '../activities/WeatherWheel'
import { DressUp } from '../activities/DressUp'
import { ReadPick } from '../activities/ReadPick'
import { YesNo } from '../activities/YesNo'
import { OddOne } from '../activities/OddOne'
import { Quickfire } from '../activities/Quickfire'
import { Flashcards } from '../activities/Flashcards'
import { Peekaboo } from '../activities/Peekaboo'
import { Shop } from '../activities/Shop'
import { Tongs } from '../activities/Tongs'
import { Juice } from '../activities/Juice'
import { Waiter } from '../activities/Waiter'
import { GivePresent } from '../activities/GivePresent'
import { Cinema } from '../activities/Cinema'
import { type StepProps, shuffle } from '../activities/shared'
import { TopBar } from '../components/ui'
import { ITEMS, earlier, islandOf, item, level } from '../content/islands'
import { type ActivityType, GAME } from '../content/types'
import { stop } from '../lib/audio'
import { music } from '../lib/music'
import { actions, dueWords, getState } from '../lib/store'

/** the games of the big islands load when they are first played */
const lazyGame = (load: () => Promise<{ default: (p: StepProps) => React.ReactNode }>) => {
  const G = lazy(load)
  return (p: StepProps) => <Suspense fallback={null}><G {...p} /></Suspense>
}
const GAMES: Record<ActivityType, (p: StepProps) => React.ReactNode> = {
  learn: Learn, find: Find, copyMe: CopyMe, match: Match, simonSays: SimonSays, rhythm: Rhythm, whatDoing: WhatDoing, freezeDance: FreezeDance, song: Song,
  howMany: HowMany, balloonPop: BalloonPop, connectDots: ConnectDots, follow: Follow, whichMore: WhichMore, howOld: HowOld, whereIs: WhereIs, howFeel: HowFeel, build: Build,
  peekaboo: Peekaboo, paint: Paint, whatColor: WhatColor, mixColor: MixColor, train: Train, feed: Feed, bingo: Bingo, sort: Sort, puzzle: Puzzle, shapeSorter: ShapeSorter, hideSeek: HideSeek, weatherWheel: WeatherWheel, dressUp: DressUp, readPick: ReadPick, yesNo: YesNo, oddOne: OddOne, quickfire: Quickfire,
  flashcards: Flashcards, shop: Shop, tongs: Tongs, juice: Juice, waiter: Waiter, givePresent: GivePresent, cinema: Cinema,
  shopList: lazyGame(() => import('../activities/big/ShopList')),
  checkout: lazyGame(() => import('../activities/big/Checkout')),
  scale: lazyGame(() => import('../activities/big/Scale')),
  stackHead: lazyGame(() => import('../activities/big/StackHead')),
  garden: lazyGame(() => import('../activities/big/Garden')),
  flashlight: lazyGame(() => import('../activities/big/Flashlight')),
  claw: lazyGame(() => import('../activities/big/Claw')),
  bakeCake: lazyGame(() => import('../activities/big/BakeCake')),
  decorate: lazyGame(() => import('../activities/big/Decorate')),
  germs: lazyGame(() => import('../activities/big/Germs')),
  blowBubbles: lazyGame(() => import('../activities/big/BlowBubbles')),
  foggyMirror: lazyGame(() => import('../activities/big/FoggyMirror')),
  petBath: lazyGame(() => import('../activities/big/PetBath')),
  morning: lazyGame(() => import('../activities/big/Morning')),
  mysteryBox: lazyGame(() => import('../activities/big/MysteryBox')),
  spyglass: lazyGame(() => import('../activities/big/Spyglass')),
  whatSound: lazyGame(() => import('../activities/big/WhatSound')),
  tasteTest: lazyGame(() => import('../activities/big/TasteTest')),
  cookieDetective: lazyGame(() => import('../activities/big/CookieDetective')),
  uniform: lazyGame(() => import('../activities/big/Uniform')),
  whoHelps: lazyGame(() => import('../activities/big/WhoHelps')),
  driveTo: lazyGame(() => import('../activities/big/DriveTo')),
}

/** One level = one short lesson: its steps come from the content data, then the star. */
export function LevelScreen({ id, onExit, onAlbum, startAt }: { id: string; onExit: () => void; onAlbum: () => void; startAt?: string }) {
  const lvl = level(id)
  const island = islandOf(id)
  const review = island.id === 'review'
  const set = useMemo(() => {
    const old = earlier(lvl).map(item)
    if (!review) {
      const base = lvl.newItems.map(item)
      return { base, all: [...base, ...old], mix: [...base, ...shuffle(old).slice(0, 4)], pool: [...base, ...old] }
    }
    // review: words that are due today first, then anything already collected
    const s = getState()
    const due = shuffle(dueWords(s))
    const rest = shuffle(s.stickers.filter((w) => !due.includes(w) && ITEMS.some((i) => i.id === w)))
    let base = [...due, ...rest].slice(0, 6).map(item)
    if (base.length < 4) base = shuffle(ITEMS.filter((i) => i.topic === 'animals')).slice(0, 6)
    return { base, all: base, mix: base, pool: ITEMS }
  }, [id]) // eslint-disable-line
  const steps = lvl.steps
  const [step, setStep] = useState(() => {
    const n = Number(startAt)
    return startAt === 'reward' ? steps.length : Number.isInteger(n) && startAt ? Math.min(n, steps.length) : Math.max(0, steps.findIndex((s) => s.type === startAt))
  })
  const [run, setRun] = useState(0)
  const [fin, setFin] = useState<number[]>(() => steps.map((_, i) => i).filter((i) => i < step)) // steps already played, in any order
  const before = useRef(getState().stickers)
  const misses = useRef(0)
  const miss = useCallback(() => { misses.current++ }, [])
  const atReward = step >= steps.length
  const perfect = misses.current === 0

  useEffect(() => { music.start(island.music) }, [island.music])
  useEffect(() => {
    if (atReward) {
      if (!review) set.base.forEach((i) => actions.addSticker(i.id))
      actions.addStars(5)
      actions.finish(id, perfect)
    }
    return stop
  }, [step]) // eslint-disable-line

  const again = () => { misses.current = 0; before.current = getState().stickers; setFin([]); setStep(0); setRun(run + 1) }
  // a finished step leads to the next one not played yet; the star comes when every step has been played
  const stepDone = () => {
    const now = fin.includes(step) ? fin : [...fin, step]
    setFin(now)
    const order = [...steps.keys()].map((i) => (step + 1 + i) % steps.length)
    setStep(order.find((i) => !now.includes(i)) ?? steps.length)
  }
  const act = steps[step]
  const Game = act && GAMES[act.type]
  const items = act?.type === 'whatDoing' || act?.from === 'all' ? set.all : act?.from === 'mix' ? set.mix : set.base
  return (
    <div className={`screen lesson step-${atReward ? 'reward' : act.type}`} key={run}>
      <TopBar onHome={onExit} back steps={[...steps.map((s) => GAME[s.type].name), 'Star']} step={step} done={atReward ? steps.map((_, i) => i) : fin} onStep={atReward ? undefined : setStep} locked={fin.length < steps.length ? [steps.length] : []} />
      <main className="content">
        {Game && <Game key={step} items={items} pool={set.pool} act={act} level={lvl} onDone={stepDone} miss={miss} />}
        {atReward && <Reward island={island} level={lvl} items={set.base} fresh={set.base.filter((i) => !before.current.includes(i.id))} perfect={perfect} onNext={onExit} onAlbum={onAlbum} onAgain={again} />}
      </main>
    </div>
  )
}
