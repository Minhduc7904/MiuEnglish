import { useEffect, useState } from 'react'
import { Animal } from '../characters'
import { Art } from '../components/Art'
import { Btn, Coach, Sea, Stars, TopBar } from '../components/ui'
import { ISLANDS, TEACHABLE, item, wordsOf } from '../content/islands'
import type { Item } from '../content/types'
import { play, useClip, how } from '../lib/audio'
import { music } from '../lib/music'
import { GAPS, actions, islandStars, useStore } from '../lib/store'
import { Stage } from '../scenes/Stage'

/* ───────────── title ───────────── */
export function Title({ onPlay }: { onPlay: () => void }) {
  return (
    <div className="screen title-screen">
      <Stage animal="fox" action="wave" scene="meadow" k={1.3} className="title-stage" label="Foxy waves hello" />
      <div className="title-card">
        <p className="kicker">Play, move and learn English</p>
        <h1 className="logo">Foxy <span>English</span></h1>
        <Btn size="lg" icon="play" pulse onClick={onPlay}>Go!</Btn>
      </div>
    </div>
  )
}

/* ───────────── sticker album ───────────── */
const LIVE = ISLANDS.filter((i) => i.levels.some((l) => l.newItems.length))
export function Album({ onHome }: { onHome: () => void }) {
  const { stickers } = useStore()
  const [tab, setTab] = useState(() => LIVE.find((i) => i.levels.some((l) => l.newItems.some((w) => stickers.includes(w))))?.id ?? LIVE[0].id)
  const [sel, setSel] = useState<Item | null>(null)
  const clip = useClip()
  const have = stickers.filter((w) => TEACHABLE.some((t) => t.id === w)).length
  useEffect(() => { music.start('map'); play(how(have ? 'album' : 'album_empty')) }, []) // eslint-disable-line
  const words = wordsOf(LIVE.find((i) => i.id === tab)!).map((w) => item(w.id))
  return (
    <div className="screen album">
      <Sea />
      <TopBar onHome={onHome} title={`Stickers ${have}/${TEACHABLE.length}`} />
      <main className="content">
        <div className="tabs" role="tablist">
          {LIVE.map((i) => (
            <button key={i.id} type="button" role="tab" aria-selected={tab === i.id} className={tab === i.id ? 'on' : ''} onClick={() => { setTab(i.id); setSel(null) }}>
              {i.title} <small>{wordsOf(i).filter((w) => stickers.includes(w.id)).length}/{wordsOf(i).length}</small>
            </button>
          ))}
        </div>
        <ul className="album-grid">
          {words.map((w) => {
            const has = stickers.includes(w.id)
            const on = sel?.id === w.id
            const body = w.topic !== 'animals'
            return (
              <li key={w.id}>
                <button type="button" className={`sticker ${has ? '' : 'missing'} ${on ? 'sel' : ''}`} disabled={!has} onClick={() => { setSel(w); play(w.clip.n, w.clip.w, w.clip.s) }} aria-label={has ? w.en : 'Not yet'}>
                  <Art art={w.art} still={!has || (body && !on)} action={body ? undefined : on && clip === w.clip.n ? 'talk' : on ? 'cheer' : 'idle'} />
                  <span className={w.en.length > 9 ? 'long' : ''}>{has ? w.en : '?'}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </main>
      <Coach>{have ? <>{sel ? <em>{sel.sentence ?? sel.en}</em> : 'Tap a sticker to hear it!'}</> : <>No stickers yet. Play a level to get some!</>}</Coach>
    </div>
  )
}

/* ───────────── parents' corner ───────────── */
const fmt = (ms: number) => new Date(ms).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' })
export function Parent({ onHome }: { onHome: () => void }) {
  const s = useStore()
  const [confirm, setConfirm] = useState(false)
  const [credits, setCredits] = useState<Record<string, { file: string; author: string; license: string; url: string }>>({})
  useEffect(() => {
    music.start('map')
    fetch(`${import.meta.env.BASE_URL}photos/credits.json`).then((r) => r.json()).then(setCredits).catch(() => {})
  }, [])
  const learned = TEACHABLE.filter((t) => s.srs[t.id])
  return (
    <div className="screen parent">
      <TopBar onHome={onHome} title="Parents" />
      <main className="content scroll">
        <section className="panel">
          <h2>Progress</h2>
          <p className="muted">{learned.length}/{TEACHABLE.length} words practised. Each island has 3 stars = 3 levels. A word answered right the first time moves up one step and comes back for review after {GAPS.slice(1).join(', ')} days.</p>
          {LIVE.map((i) => (
            <details key={i.id} className="topic" open={islandStars(s, i) > 0}>
              <summary><b>{i.title}</b> <Stars n={islandStars(s, i)} size={20} /></summary>
              <table className="words">
                <thead><tr><th>Word</th><th>Memory</th><th>Review</th></tr></thead>
                <tbody>
                  {wordsOf(i).map(({ id: w, stars }) => {
                    const r = s.srs[w], it = item(w)
                    return (
                      <tr key={w}>
                        <td><b>{it.en}</b> <span className="lv">{'★'.repeat(stars)}</span></td>
                        <td><span className="boxes" aria-label={r ? `Step ${r.box} of 4` : 'Not learned yet'}>{[1, 2, 3, 4].map((b) => <i key={b} className={r && r.box >= b ? 'on' : ''} />)}</span></td>
                        <td className="num">{r ? (r.due <= Date.now() ? 'Today' : fmt(r.due)) : '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </details>
          ))}
        </section>
        <section className="panel">
          <h2>Companion</h2>
          <p className="muted">The friend who shows the moves to your child.</p>
          <div className="kid-pick">
            {(['girl', 'boy'] as const).map((k) => (
              <button key={k} type="button" className={s.kid === k ? 'on' : ''} aria-pressed={s.kid === k} onClick={() => actions.setKid(k)}>
                <Animal id={k} action={s.kid === k ? 'wave' : 'idle'} />
                <b>{k === 'girl' ? 'Girl' : 'Boy'}</b>
              </button>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>Settings</h2>
          <label className="switch"><input type="checkbox" checked={s.musicOn} onChange={(e) => actions.setMusic(e.target.checked)} /> <span>Soft background music</span></label>
          <label className="slider"><span>Music volume</span><input type="range" min={0} max={1} step={0.05} value={s.musicVol} disabled={!s.musicOn} onChange={(e) => actions.setMusicVol(+e.target.value)} /><b>{Math.round(s.musicVol * 100)}%</b></label>
          <label className="switch"><input type="checkbox" checked={s.unlockAll} onChange={(e) => actions.setUnlock(e.target.checked)} /> <span>Unlock all levels</span></label>
          <div className="row left">
            {confirm ? (
              <>
                <Btn tone="pink" onClick={() => { actions.reset(); setConfirm(false) }}>Yes, erase</Btn>
                <Btn tone="paper" onClick={() => setConfirm(false)}>Keep</Btn>
              </>
            ) : (
              <Btn tone="paper" icon="replay" onClick={() => setConfirm(true)}>Erase all progress</Btn>
            )}
          </div>
        </section>
        <section className="panel">
          <h2>Credits</h2>
          <p className="muted">Characters and scenes: drawn for this app. Background music: composed live by the app, no recordings. Songs: the singing comes from the official YouTube videos (Super Simple Songs, Noodle &amp; Pals), so they need the internet; offline, a few public-domain tunes are played by the app without words. Voices: Microsoft Edge neural TTS. Photos: Wikimedia Commons, under the licenses listed below.</p>
          <ul className="credits">
            {Object.entries(credits).map(([k, c]) => (
              <li key={k}><b>{k}</b>: <a href={c.url} target="_blank" rel="noopener noreferrer">{c.file}</a> · {c.author || 'unknown'} · {c.license}</li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  )
}
