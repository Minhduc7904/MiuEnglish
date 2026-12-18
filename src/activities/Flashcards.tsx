import { useEffect, useMemo, useRef, useState } from 'react'
import { Art, ItemStage } from '../components/Art'
import { Btn, Coach, Icon } from '../components/ui'
import { SongSound } from '../components/YouTube'
import { LABEL_AFTER, deckOf } from '../content/topics/verbs'
import { play, preload, sfx, stop, how } from '../lib/audio'
import { music } from '../lib/music'
import { actions } from '../lib/store'
import { E, RoundDots, type StepProps } from './shared'

/* Talking flashcards. Online, the flashcard video's own sound plays (hidden, like the sung songs) and the app shows
   its own animated scene for each card, in step with the player: the scene changes when the video's picture
   changes and the written word comes up when the video says it the second time. The player tells where it is a
   few times a second; between two reports the clock runs on by itself.
   Offline, or when the player never answers, the same timeline runs on the app's own clock and the words are
   said by the app's recorded voice. After the run (or any time it is not running) a card can be tapped to hear it. */
const fast = () => import.meta.env.DEV && location.hash.includes('fast')
type Phase = 'ready' | 'play' | 'done'

export function Flashcards({ items, level, onDone }: StepProps) {
  // the level's deck: its cards in the order of the video; without one (the play corner) the words come every 5.5 s
  const deck = useMemo(() => deckOf(level.id), [level.id])
  const cards = useMemo(() => {
    const timed = deck ? deck.cards.flatMap(([id, at]) => { const it = items.find((i) => i.id === id); return it ? [{ ...it, at }] : [] }) : []
    return timed.length ? timed : items.map((it, k) => ({ ...it, at: 3 + k * 5.5 }))
  }, [deck, items])
  const first = cards[0].at, last = cards[cards.length - 1].at
  const seg = deck && cards.length === deck.cards.length ? deck : { start: Math.floor(first) - 1, end: Math.ceil(last + LABEL_AFTER + 3) }
  const videoId = seg === deck ? deck.video : undefined
  const [video, setVideo] = useState(() => !!videoId && navigator.onLine && !fast())
  const [phase, setPhase] = useState<Phase>('ready')
  const [idx, setIdx] = useState(-1)
  const [label, setLabel] = useState(false)
  const [seen, setSeen] = useState<Set<number>>(() => new Set())
  const [take, setTake] = useState(0)
  /* where the sound is: the last known time (`base`, at `at`) plus the time since, while it runs. With the video the
     clock never runs more than a second past the player's last report, so a stalled player stops the cards too. */
  const clock = useRef({ base: seg.start, at: 0, run: false, speed: 1, cap: Infinity })
  const now = () => { const c = clock.current; return c.run ? c.base + Math.min((performance.now() - c.at) / 1000, c.cap) * c.speed : c.base }
  const heard = useRef(false) // the player has answered at least once
  const reported = useRef(0) // when the player last told its time
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const said = useRef(new Set<string>())
  const cur = cards[Math.max(0, idx)]

  useEffect(() => { play(how('flash')); preload(cards.map((c) => c.clip.w)); return () => { music.hold(false); stop() } }, []) // eslint-disable-line

  // one clock for everything: each frame asks where the sound is, and the card and its word follow
  useEffect(() => {
    if (phase !== 'play') return
    let raf = 0
    const frame = () => {
      // the player went quiet while playing (stuck, reset, an error): carry on from here with the app's own voice
      if (video && clock.current.run && reported.current && performance.now() - reported.current > 6000) { takeOver(); return }
      const t = now()
      let k = -1
      cards.forEach((c, i) => { if (c.at <= t) k = i })
      const lab = k >= 0 && t >= cards[k].at + LABEL_AFTER
      setIdx(k); setLabel(lab)
      if (k >= 0) setSeen((s) => (s.has(k) ? s : new Set(s).add(k)))
      if (!video && k >= 0) {
        // our own voice says the word when the picture comes and again with the written word
        const key = `${k}:${lab ? 1 : 0}`
        if (!said.current.has(key)) { said.current.add(key); if (!fast()) play(cards[k].clip.w) }
      }
      const over = video ? t >= seg.end - 0.15 : t >= last + LABEL_AFTER + 2.4
      if (over) { finish(); return }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [phase, video]) // eslint-disable-line

  // the player never answers (blocked, no connection after all): the app's own clock and voice take over
  useEffect(() => {
    if (!video) return
    const id = setTimeout(() => {
      if (heard.current) return
      setVideo(false)
      if (phaseRef.current === 'play') begin(false)
    }, 9000)
    return () => clearTimeout(id)
  }, [video, take]) // eslint-disable-line

  // the child tapped the hidden player (the page loses focus to it, or the player starts loading) but the video does
  // not start within a few seconds: the cards start anyway, with the app's own voice
  const tapped = useRef(0)
  const onTap = () => {
    if (tapped.current || phaseRef.current !== 'ready') return
    tapped.current = window.setTimeout(() => { if (phaseRef.current === 'ready') { setVideo(false); begin(false) } }, 6000)
  }
  useEffect(() => {
    if (!video || phase !== 'ready') return
    const blur = () => setTimeout(() => { if (document.activeElement?.tagName === 'IFRAME') onTap() }, 0)
    window.addEventListener('blur', blur)
    return () => { window.removeEventListener('blur', blur); clearTimeout(tapped.current); tapped.current = 0 }
  }, [video, phase, take]) // eslint-disable-line

  const begin = (withVideo: boolean) => {
    stop()
    said.current = new Set()
    reported.current = 0
    music.hold(true)
    clock.current = withVideo
      ? { base: seg.start, at: performance.now(), run: false, speed: 1, cap: 1 }
      : { base: first - 1.2, at: performance.now(), run: true, speed: fast() ? 8 : 1, cap: Infinity }
    setIdx(-1); setLabel(false); setPhase('play')
  }
  const finish = () => {
    clock.current.run = false
    music.hold(false)
    if (phaseRef.current === 'play') { sfx.win(); actions.addStars(3); play('e_super', how('flash_done')) }
    phaseRef.current = 'done'
    setPhase('done')
    setIdx(cards.length - 1); setLabel(true)
    setSeen(new Set(cards.map((_, i) => i)))
  }
  const takeOver = () => {
    const t = now()
    // what was already said on screen is not said again
    cards.forEach((c, i) => { if (c.at <= t) said.current.add(`${i}:0`); if (c.at + LABEL_AFTER <= t) said.current.add(`${i}:1`) })
    clock.current = { base: t, at: performance.now(), run: true, speed: 1, cap: Infinity }
    setVideo(false)
  }
  const onState = (st: number) => {
    heard.current = true
    if (st === -1 && phaseRef.current === 'play' && reported.current) { takeOver(); return }
    if (st === 3 && phaseRef.current === 'ready') onTap()
    if (st === 1) {
      if (phaseRef.current === 'ready') begin(true)
      clock.current = { ...clock.current, base: now(), at: performance.now(), run: true }
    }
    if (st === 2 || st === 3) clock.current = { ...clock.current, base: now(), run: false }
    if (st === 0 && phaseRef.current === 'play') finish()
  }
  const onTime = (t: number) => {
    heard.current = true
    if (clock.current.run) reported.current = performance.now()
    clock.current = { ...clock.current, base: t, at: performance.now() }
  }
  const again = () => { setTake(take + 1); heard.current = false; setPhase('ready'); setIdx(-1); setLabel(false); setVideo(!!videoId && navigator.onLine && !fast()) }

  // not running: a card can be looked at and heard on its own
  const show = (k: number) => {
    if (phase === 'play') return
    setIdx(k); setLabel(true)
    setSeen((s) => new Set(s).add(k))
    play(cards[k].clip.w)
  }
  const tapStage = () => { if (phase !== 'play' && idx >= 0) play(cur.clip.w) }
  const running = phase === 'play'
  const all = phase === 'done' || seen.size === cards.length

  return (
    <>
      <div className="learn flash">
        <div className={`scene-card ${video ? 'sung' : ''}`}>
          <ItemStage item={cur} action={running && idx >= 0 ? 'go' : phase === 'ready' ? 'idle' : 'go'} actionKey={idx * 100 + take} onTap={tapStage} />
          {idx >= 0 && label && <div className="flash-word" key={`w${idx}`}>{cur.en}</div>}
          {running && idx < 0 && <div className="flash-word ready">Here we go!</div>}
          {phase === 'ready' && (
            <div className={`tap-cta ${video ? '' : 'live'}`}>
              <Btn size="lg" icon="play" pulse tabIndex={video ? -1 : undefined} onClick={video ? undefined : () => begin(false)}>Go!</Btn>
            </div>
          )}
          {video && <SongSound key={`yt${take}`} armed={phase === 'ready'} id={videoId!} title="Talking cards" start={seg.start} end={seg.end} onState={onState} onTime={onTime} />}
          <RoundDots n={cards.length} at={phase === 'done' ? cards.length : Math.max(0, idx)} won={label || phase === 'done'} onStage />
        </div>
        <div className="word-panel">
          <button type="button" className="word" onClick={() => idx >= 0 && !running && play(cur.clip.w)} aria-label={idx >= 0 ? `Listen: ${cur.en}` : 'Talking cards'}>
            <span className={`word-txt ${idx < 0 ? 'xlong' : cur.en.length > 13 ? 'xlong' : cur.en.length > 8 ? 'long' : ''}`}>{idx < 0 ? 'Ready?' : label ? cur.en : '…'}</span>
            {idx >= 0 && <span className="say"><Icon name="speaker" size={30} /></span>}
          </button>
          <div className="dots" role="tablist" aria-label="Cards">
            {cards.map((x, k) => (
              <button key={x.id} type="button" role="tab" aria-selected={k === idx} aria-label={x.en} disabled={running} className={`${seen.has(k) ? 'seen' : ''} ${k === idx ? 'cur' : ''}`} onClick={() => show(k)}>
                <Art art={x.art} still />
              </button>
            ))}
          </div>
          <div className="flash-ctl">
            {phase === 'done' && <Btn tone="paper" icon="replay" onClick={again}>Again</Btn>}
            {running && <Btn tone="paper" icon="right" onClick={finish}>Skip</Btn>}
            {!running && <Btn tone="leaf" size="lg" icon="play" disabled={!all} pulse={all} onClick={onDone} {...(import.meta.env.DEV && all ? { 'data-correct': '' } : {})}>Play!</Btn>}
          </div>
        </div>
      </div>
      <Coach mood={phase === 'done' ? 'cheer' : 'idle'} onTap={() => idx >= 0 && !running && play(cur.clip.w)}>
        {phase === 'done' ? <>You saw all the cards! Tap a card to hear it again. Then tap <E>Play!</E></>
          : running ? <>Listen, then <E>say it out loud</E>!</>
            : <>Let's watch the <E>talking cards</E>. Tap <E>Go!</E></>}
      </Coach>
    </>
  )
}
