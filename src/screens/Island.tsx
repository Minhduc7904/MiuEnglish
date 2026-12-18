import { useEffect, useState } from 'react'
import { Art, useActor } from '../components/Art'
import { Btn, Coach, Icon, TopBar } from '../components/ui'
import { ISLANDS, item, sameWords } from '../content/islands'
import { GAME, type Level } from '../content/types'
import { play, how } from '../lib/audio'
import { music } from '../lib/music'
import { dueWords, levelOpen, nextLevel, useStore } from '../lib/store'
import { Stage } from '../scenes/Stage'
import { VerbStage } from '../characters/verbs'

/* One island = a path of three stops. Each star is a harder level with new words and a new game. */
const NAMES = ['Warm up', 'Speed up', 'Challenge']
export function IslandScreen({ id, onBack, onLevel }: { id: string; onBack: () => void; onLevel: (id: string) => void }) {
  const s = useStore()
  const island = ISLANDS.find((i) => i.id === id)!
  const host = useActor(island.host)
  const next = nextLevel(s, island)
  const [hint, setHint] = useState<string | null>(null)
  const due = dueWords(s).length
  useEffect(() => { music.start(island.music); play(how('island')) }, [island.music])

  const tap = (l: Level) => {
    if (l.soon) { setHint('This one is coming soon. Please wait a little!'); play(how('soon')) }
    else if (!levelOpen(s, l.id)) { setHint('Finish the level before to open this one!'); play(how('lock_level')) }
    else onLevel(l.id)
  }

  return (
    <div className="screen island-screen">
      <TopBar onHome={onBack} title={island.title} />
      <main className="content">
        <div className="scene-card banner">
          {island.host.k === 'verb'
            ? <VerbStage id={island.host.id} kid={s.kid === 'boy' ? 'boy' : 'girl'} className="stage" label={island.title} />
            : <Stage animal={host.id} scene={island.scene} action={host.action ?? 'idle'} k={1.05} className="stage" label={island.title} />}
          <div className="banner-plate">
            <b>{island.title}</b>
          </div>
  {next && <Btn size="lg" icon="play" pulse className="path-go" onClick={() => onLevel(next.id)}>Go! <span className="lv-chip">{'★'.repeat(next.stars)}</span></Btn>}
        </div>
        <ol className="path">
          {island.levels.map((l, k) => {
            const done = s.done[l.id]
            const open = levelOpen(s, l.id)
            const state = l.soon ? 'soon' : done ? 'done' : open ? 'open' : 'locked'
            return (
              <li key={l.id} className={`stop ${state} ${done?.perfect ? 'perfect' : ''} ${l === next ? 'next' : ''}`}>
                <button type="button" className="stop-card" data-level={l.id} onClick={() => tap(l)} aria-label={`Level ${l.stars}: ${NAMES[k]}. ${state === 'done' ? 'Done' : state === 'open' ? 'Ready' : state === 'soon' ? 'Coming soon' : 'Locked'}`}>
                  <span className="stop-head">
                    <span className="stop-stars">{[1, 2, 3].map((n) => <i key={n} className={n <= l.stars ? (done ? 'on' : 'need') : 'off'}><Icon name="star" size={26} /></i>)}</span>
                    <b>{NAMES[k]}</b>
                    {done?.perfect && <span className="perfect-chip"><Icon name="sparkle" size={16} /> Perfect</span>}
                  </span>
                  {l.soon ? (
                    <span className="stop-soon"><Icon name="sparkle" size={30} /> Soon</span>
                  ) : (
                    <>
                      {l.newItems.length > 0 ? (
                        <>
                          <span className="stop-thumbs">{l.newItems.slice(0, 8).map((w) => <span key={w}><Art art={item(w).art} still /></span>)}</span>
                          <span className="stop-words"><em>{sameWords(l) ? `The same ${l.newItems.length} words, new games:` : `${l.newItems.length} ${k === 0 && island.levels[1] && sameWords(island.levels[1]) ? 'words' : 'new words'}:`}</em> {l.newItems.map((w) => item(w).en.replace(/!$/, '')).join(' · ')}</span>
                        </>
                      ) : (
                        <span className="stop-words big">{due > 0 ? <><em>{due} {due === 1 ? 'word' : 'words'}</em> to play again today.</> : <>Play again with the words you know.</>}</span>
                      )}
                      <span className="stop-games">
                        {l.newGames.map((g) => <span key={g} className="game-chip"><Icon name={GAME[g].icon} size={18} /> {GAME[g].name}</span>)}
                      </span>
                    </>
                  )}
                  <span className={`stop-cta ${state}`}>
                    {state === 'done' ? <><Icon name="replay" size={20} /> Again</> : state === 'open' ? <><Icon name="play" size={22} /> Play</> : state === 'soon' ? null : <><Icon name="lock" size={20} /> Locked</>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </main>
      <Coach mood={hint ? 'oops' : 'idle'} onTap={() => play(how('island'))}>
        {hint ?? <>Each star is a level with <em>new games</em>. Pick one to play!</>}
      </Coach>
    </div>
  )
}
