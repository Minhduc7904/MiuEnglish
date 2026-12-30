import { useEffect, useRef, useState } from 'react'
import { BalloonPop } from '../activities/BalloonPop'
import { Bingo } from '../activities/Bingo'
import { Train, canRide } from '../activities/Train'
import { Feed } from '../activities/Feed'
import { Find } from '../activities/Find'
import { OddOne } from '../activities/OddOne'
import { Paint } from '../activities/Paint'
import { Peekaboo } from '../activities/Peekaboo'
import { Puzzle } from '../activities/Puzzle'
import { Quickfire } from '../activities/Quickfire'
import { ReadPick } from '../activities/ReadPick'
import { ShapeSorter } from '../activities/ShapeSorter'
import { Shop } from '../activities/Shop'
import { Tongs } from '../activities/Tongs'
import { Juice } from '../activities/Juice'
import { isFruit } from '../activities/stock'
import { YesNo } from '../activities/YesNo'
import { type StepProps, pick, shuffle } from '../activities/shared'
import { Btn, Coach, Confetti, Icon, Sea, TopBar } from '../components/ui'
import { ITEMS, TEACHABLE } from '../content/islands'
import { type Activity, type ActivityType, GAME, type Item, type Level, type TopicId } from '../content/types'
import { play, sfx, stop, how } from '../lib/audio'
import { music } from '../lib/music'
import { getState } from '../lib/store'

/* "Góc chơi": Miu's favourite games with the words she already collected, no lesson around them.
   The games give stars and spaced-repetition credit themselves (reward()); nothing here finishes a level. */
const PICTURES: TopicId[] = ['animals', 'numbers', 'colors', 'food', 'toys', 'shapes', 'clothes', 'weather']
type Spec = {
  type: ActivityType
  game: (p: StepProps) => React.ReactNode
  /** topics this game can be played with; the first one is used while the child has no stickers yet */
  topics: TopicId[]
  /** only words that carry what the game needs (a recorded "Put the … on the train!", "Is it a…?") */
  ok?: (i: Item) => boolean
  n: number
  /** card colour: face, edge, ink */
  tone: [string, string, string]
}
const SPECS: Spec[] = [
  { type: 'balloonPop', game: BalloonPop, topics: [...PICTURES, 'actions', 'body', 'verbs'], n: 6, tone: ['#ff8fb4', '#d6477f', '#5a0f2e'] },
  { type: 'shop', game: Shop, topics: ['food'], ok: (i) => !!i.more?.feed, n: 4, tone: ['#ff9d5c', '#d9641c', '#5a2200'] },
  { type: 'juice', game: Juice, topics: ['food'], ok: (i) => isFruit(i) && !!i.more?.feed, n: 3, tone: ['#ff8fb4', '#d6477f', '#5a0f2e'] },
  { type: 'tongs', game: Tongs, topics: ['food'], ok: (i) => !!i.more?.feed, n: 2, tone: ['#7fd4ff', '#2b93cf', '#06375a'] },
  { type: 'find', game: Find, topics: ['numbers', 'animals', 'colors', 'food', 'toys', 'shapes', 'clothes', 'weather', 'actions', 'verbs'], n: 6, tone: ['#ffc83a', '#e0960c', '#5a3a00'] },
  { type: 'peekaboo', game: Peekaboo, topics: ['animals', 'food', 'toys', 'colors', 'numbers', 'shapes', 'clothes', 'verbs'], n: 6, tone: ['#5fd08a', '#1b9a54', '#073d22'] },
  { type: 'train', game: Train, topics: ['food', 'shapes', 'colors', 'toys'], ok: canRide, n: 4, tone: ['#ffa65c', '#d9741c', '#5a2a00'] },
  { type: 'feed', game: Feed, topics: ['food'], ok: (i) => !!i.more?.feed, n: 6, tone: ['#ff7d6e', '#d2493c', '#5a120b'] },
  { type: 'bingo', game: Bingo, topics: ['animals', 'food', 'toys', 'colors', 'numbers', 'clothes', 'verbs'], n: 6, tone: ['#a78bff', '#6b4be0', '#24126b'] },
  { type: 'puzzle', game: Puzzle, topics: ['animals', 'toys'], n: 3, tone: ['#5cc8ff', '#1f8fd6', '#06375a'] },
  { type: 'quickfire', game: Quickfire, topics: PICTURES, n: 12, tone: ['#ffd84d', '#e0a80c', '#5a4200'] },
  { type: 'oddOne', game: OddOne, topics: ['animals'], n: 5, tone: ['#7fe0d2', '#2aa898', '#07433b'] },
  { type: 'yesNo', game: YesNo, topics: ['animals', 'food', 'toys'], ok: (i) => !!i.more?.isit, n: 6, tone: ['#9be36a', '#5aae24', '#1f4a05'] },
  { type: 'readPick', game: ReadPick, topics: ['animals', 'colors', 'food', 'toys', 'numbers', 'clothes', 'verbs'], n: 5, tone: ['#8fb4ff', '#3f6fe0', '#0f2a6b'] },
  { type: 'paint', game: Paint, topics: ['colors'], ok: (i) => !!i.more?.paint, n: 4, tone: ['#ff9ad8', '#d94fa8', '#5a0f43'] },
  { type: 'shapeSorter', game: ShapeSorter, topics: ['shapes'], n: 6, tone: ['#ffb37a', '#e07a2e', '#5a2a05'] },
]
const FAVOURITES = 6
const ORDER = new Map(TEACHABLE.map((t, k) => [t.id, k])) // the order in which words are taught
const LEVEL: Level = { id: 'play', stars: 1, newItems: [], steps: [], newGames: [] }

/** 6 to 8 collected words of one suitable topic; for a new player the first words of the game's home island */
function wordsFor(spec: Spec, not?: TopicId): Item[] {
  const have = getState().stickers
  const of = (t: TopicId) => ITEMS.filter((i) => i.topic === t && (!spec.ok || spec.ok(i)))
  const known = (t: TopicId) => of(t).filter((i) => have.includes(i.id))
  const ready = spec.topics.filter((t) => known(t).length >= 4)
  if (ready.length) {
    const t = pick(ready.length > 1 ? ready.filter((x) => x !== not) : ready)
    return shuffle(known(t)).slice(0, 8)
  }
  const t = spec.topics[0]
  const first = of(t).filter((i) => !have.includes(i.id)).sort((a, b) => (ORDER.get(a.id) ?? 999) - (ORDER.get(b.id) ?? 999))
  return [...known(t), ...first].slice(0, Math.max(5, known(t).length))
}

type Run = { spec: Spec; items: Item[]; k: number }
export function Play({ onHome }: { onHome: () => void }) {
  const [run, setRun] = useState<Run | null>(null)
  const [won, setWon] = useState(false)
  const count = useRef(0)

  useEffect(() => { music.start('review'); play(how('playroom')); return stop }, [])

  const start = (spec: Spec) => {
    stop(); setWon(false)
    setRun({ spec, items: wordsFor(spec, run?.spec === spec ? run.items[0]?.topic : undefined), k: ++count.current })
  }
  const grid = () => { stop(); setWon(false); setRun(null) }
  const finished = () => { setWon(true); sfx.win(); play('e_hooray') }
  const miss = () => {}

  if (!run) {
    return (
      <div className="screen playroom">
        <Sea />
        <TopBar onHome={onHome} title="Play Corner" />
        <main className="content">
          <ul className="pr-grid">
            {SPECS.map((s, k) => (
              <li key={s.type} className={k < FAVOURITES ? 'fav' : ''}>
                <button type="button" className="pr-card" data-game={s.type} style={{ '--face': s.tone[0], '--edge': s.tone[1], '--ink2': s.tone[2] } as React.CSSProperties} onClick={() => { sfx.tap(); start(s) }}>
                  <span className="pr-ico"><Icon name={GAME[s.type].icon} size={k < FAVOURITES ? 46 : 32} /></span>
                  <b>{GAME[s.type].name}</b>
                </button>
              </li>
            ))}
          </ul>
        </main>
        <Coach onTap={() => play(how('playroom'))}>This is the play corner! Tap a game you like.</Coach>
      </div>
    )
  }
  const { spec, items, k } = run
  const Game = spec.game
  const act: Activity = { type: spec.type, n: Math.min(spec.n, spec.type === 'quickfire' ? spec.n : items.length), from: 'mix' }
  return (
    <div className={`screen lesson playroom-game step-${spec.type}`}>
      <TopBar onHome={grid} back title={GAME[spec.type].name} />
      <main className="content">
        {won ? (
          <>
            <Confetti />
            <div className="pr-done">
              <div className="pr-done-card" style={{ '--face': spec.tone[0], '--edge': spec.tone[1], '--ink2': spec.tone[2] } as React.CSSProperties}>
                <span className="pr-ico"><Icon name={GAME[spec.type].icon} size={54} /></span>
                <h2>Hooray!</h2>
                <p>You finished {GAME[spec.type].name}!</p>
                <div className="pr-done-btns">
                  <Btn size="lg" icon="replay" pulse data-again="" onClick={() => start(spec)}>Again</Btn>
                  <Btn size="lg" tone="paper" icon="dice" data-other="" onClick={grid}>New game</Btn>
                </div>
              </div>
            </div>
            <Coach mood="cheer">So much fun! Play again, or pick a new game?</Coach>
          </>
        ) : (
          <Game key={k} items={items} pool={ITEMS} act={act} level={LEVEL} onDone={finished} miss={miss} />
        )}
      </main>
    </div>
  )
}
