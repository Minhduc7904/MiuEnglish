import { useEffect, useState } from 'react'
import { Art, useActor } from '../components/Art'
import { Btn, Coach, Icon, TopBar } from '../components/ui'
import { ISLANDS, item } from '../content/islands'
import { GAME, type Level } from '../content/types'
import { play, vi } from '../lib/audio'
import { music } from '../lib/music'
import { dueWords, levelOpen, nextLevel, useStore } from '../lib/store'
import { Stage } from '../scenes/Stage'
import { VerbStage } from '../characters/verbs'

/* One island = a path of three stops. Each star is a harder level with new words and a new game. */
const NAMES = ['Khởi động', 'Tăng tốc', 'Thử thách']
export function IslandScreen({ id, onBack, onLevel }: { id: string; onBack: () => void; onLevel: (id: string) => void }) {
  const s = useStore()
  const island = ISLANDS.find((i) => i.id === id)!
  const host = useActor(island.host)
  const next = nextLevel(s, island)
  const [hint, setHint] = useState<string | null>(null)
  const due = dueWords(s).length
  useEffect(() => { music.start(island.music); play(vi('island')) }, [island.music])

  const tap = (l: Level) => {
    if (l.soon) { setHint('Chặng này sắp mở rồi. Bé chờ thêm chút nhé!'); play(vi('soon')) }
    else if (!levelOpen(s, l.id)) { setHint('Bé chơi xong chặng trước để mở chặng này nhé!'); play(vi('lock_level')) }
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
            <small>{island.vi}</small>
          </div>
  {next && <Btn size="lg" icon="play" pulse className="path-go" onClick={() => onLevel(next.id)}>Chơi tiếp <span className="lv-chip">{'★'.repeat(next.stars)}</span></Btn>}
        </div>
        <ol className="path">
          {island.levels.map((l, k) => {
            const done = s.done[l.id]
            const open = levelOpen(s, l.id)
            const state = l.soon ? 'soon' : done ? 'done' : open ? 'open' : 'locked'
            return (
              <li key={l.id} className={`stop ${state} ${done?.perfect ? 'perfect' : ''} ${l === next ? 'next' : ''}`}>
                <button type="button" className="stop-card" data-level={l.id} onClick={() => tap(l)} aria-label={`Cấp ${l.stars}: ${NAMES[k]}. ${state === 'done' ? 'Đã xong' : state === 'open' ? 'Sẵn sàng' : state === 'soon' ? 'Sắp mở' : 'Đang khóa'}`}>
                  <span className="stop-head">
                    <span className="stop-stars">{[1, 2, 3].map((n) => <i key={n} className={n <= l.stars ? (done ? 'on' : 'need') : 'off'}><Icon name="star" size={26} /></i>)}</span>
                    <b>{NAMES[k]}</b>
                    {done?.perfect && <span className="perfect-chip"><Icon name="sparkle" size={16} /> Hoàn hảo</span>}
                  </span>
                  {l.soon ? (
                    <span className="stop-soon"><Icon name="sparkle" size={30} /> Sắp mở</span>
                  ) : (
                    <>
                      {l.newItems.length > 0 ? (
                        <>
                          <span className="stop-thumbs">{l.newItems.slice(0, 8).map((w) => <span key={w}><Art art={item(w).art} still /></span>)}</span>
                          <span className="stop-words"><em>{l.newItems.length} từ mới:</em> {l.newItems.map((w) => item(w).en.replace(/!$/, '')).join(' · ')}</span>
                        </>
                      ) : (
                        <span className="stop-words big">{due > 0 ? <>Hôm nay có <em>{due} từ</em> cần ôn lại.</> : <>Ôn lại những từ bé đã học.</>}</span>
                      )}
                      <span className="stop-games">
                        {l.newGames.map((g) => <span key={g} className="game-chip"><Icon name={GAME[g].icon} size={18} /> {GAME[g].vi}</span>)}
                      </span>
                    </>
                  )}
                  <span className={`stop-cta ${state}`}>
                    {state === 'done' ? <><Icon name="replay" size={20} /> Chơi lại</> : state === 'open' ? <><Icon name="play" size={22} /> Chơi</> : state === 'soon' ? null : <><Icon name="lock" size={20} /> Khóa</>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </main>
      <Coach mood={hint ? 'oops' : 'idle'} onTap={() => play(vi('island'))}>
        {hint ?? <>Mỗi ngôi sao là một chặng <em>khó hơn</em>, có từ mới và trò chơi mới. Bé chọn một chặng nhé!</>}
      </Coach>
    </div>
  )
}
