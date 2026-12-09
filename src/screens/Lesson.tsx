import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animal, CHARS } from '../characters'
import { Btn, Coach, Confetti, Icon, type Mood, Stars, TopBar } from '../components/ui'
import { ALL_WORDS, LESSONS, type LessonId, MOVES, VI, type WordId, sentence } from '../data/lessons'
import { play, sfx, stop, useClip, vi } from '../lib/audio'
import { actions, dueWords, getState } from '../lib/store'
import { Stage } from '../scenes/Stage'

const shuffle = <T,>(a: T[]) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const E = ({ children }: { children: React.ReactNode }) => <em>{children}</em>
type StepProps = { words: WordId[]; onDone: () => void; miss: () => void; review?: boolean }

/* ───────────── 1. Meet the animals ───────────── */
function Learn({ words, onDone }: StepProps) {
  const [i, setI] = useState(0)
  const [seen, setSeen] = useState(() => new Set([0]))
  const [cheer, setCheer] = useState(0)
  const [photo, setPhoto] = useState(false)
  const clip = useClip()
  const w = words[i]
  const all = seen.size === words.length
  const told = useRef(false)

  useEffect(() => {
    const last = seen.size === words.length && !told.current
    if (last) told.current = true
    play(i === 0 && seen.size === 1 && vi('learn'), `w_${w}`, `n_${w}`, `s_${w}`, last && vi('learn_all'))
  }, [i]) // eslint-disable-line

  const go = (n: number) => {
    const k = (n + words.length) % words.length
    setI(k)
    setSeen((s) => new Set(s).add(k))
    setPhoto(false)
  }
  const tapAnimal = () => {
    setCheer(1)
    setTimeout(() => setCheer(0), 1800)
    play(`n_${w}`, `w_${w}`)
  }
  const action = clip === `n_${w}` ? 'talk' : cheer ? 'cheer' : 'idle'

  return (
    <>
      <div className="learn">
        <div className="scene-card">
          <Stage animal={w} action={action} onTap={tapAnimal} label={w} className="stage" />
          <button type="button" className={`polaroid ${photo ? 'big' : ''}`} onClick={() => setPhoto(!photo)} aria-label="Xem ảnh thật">
            <img src={`${import.meta.env.BASE_URL}photos/${w}.jpg`} alt={`Ảnh thật: ${w}`} />
            <span><Icon name="camera" size={14} /> Ảnh thật</span>
          </button>
          <Btn tone="paper" size="icon" icon="left" className="nav-l" aria-label="Bạn trước" onClick={() => go(i - 1)} />
          <Btn tone="paper" size="icon" icon="right" className="nav-r" aria-label="Bạn tiếp theo" onClick={() => go(i + 1)} />
        </div>
        <div className="word-panel">
          <button type="button" className="word" onClick={() => play(`w_${w}`)} aria-label={`Nghe từ ${w}`}>
            <span className="word-txt">{w}</span>
            <span className="say"><Icon name="speaker" size={30} /></span>
          </button>
          <div className="chips">
            <button type="button" className="chip chip-vi" onClick={() => play(`vi_${w}`)}>
              <b>VI</b> {VI[w]}
            </button>
            <button type="button" className="chip" onClick={() => play(`s_${w}`)}>
              <Icon name="speaker" size={18} /> {sentence(w)}
            </button>
          </div>
          <div className="dots" role="tablist" aria-label="Các bạn trong bài">
            {words.map((x, k) => (
              <button key={x} type="button" role="tab" aria-selected={k === i} aria-label={x} className={`${seen.has(k) ? 'seen' : ''} ${k === i ? 'cur' : ''}`} onClick={() => go(k)}>
                <Animal id={x} still={0.5} />
              </button>
            ))}
          </div>
          <Btn tone="leaf" size="lg" icon="play" disabled={!all} pulse={all} onClick={onDone}>Chơi thôi!</Btn>
        </div>
      </div>
      <Coach onTap={() => play(`w_${w}`, `s_${w}`)}>
        {all ? <>Bé đã gặp hết các bạn rồi. Bấm <E>Chơi thôi!</E></> : <>Chạm vào bạn <E>{w}</E> để nghe bạn ấy kêu nhé! Còn {words.length - seen.size} bạn nữa.</>}
      </Coach>
    </>
  )
}

/* ───────────── 2. Listen and find ───────────── */
function Find({ words, onDone, miss, review }: StepProps) {
  const rounds = useMemo(() => shuffle(words), [words])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<WordId[]>([])
  const [won, setWon] = useState(false)
  const [mood, setMood] = useState<Mood>('idle')
  const w = rounds[r]
  const opts = useMemo(() => shuffle([w, ...shuffle(ALL_WORDS.filter((x) => x !== w)).slice(0, 2)]), [w])
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  useEffect(() => {
    setWrong([]); setWon(false); setMood('idle')
    play(r === 0 && vi(review ? 'review' : 'find'), `f_${w}`)
  }, [r]) // eslint-disable-line

  const pick = async (id: WordId) => {
    if (won || wrong.includes(id)) return
    if (id === w) {
      setWon(true); setMood('cheer'); sfx.pop(); setTimeout(sfx.ok, 120)
      actions.grade(w, wrong.length === 0)
      actions.addSticker(w)
      actions.addStars(wrong.length ? 1 : 2)
      await play(`y_${w}`)
      await new Promise((res) => setTimeout(res, 500))
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((x) => [...x, id]); setMood('oops'); sfx.bad(); miss()
      await play(`w_${id}`, vi('wrong'), `f_${w}`)
      if (alive.current) setMood('idle')
    }
  }

  return (
    <>
      <div className="find">
        <button type="button" className="prompt" onClick={() => play(`f_${w}`)}>
          <span className="say"><Icon name="speaker" size={30} /></span>
          <span>Find the <b>{w}</b>!</span>
        </button>
        <div className="options">
          {opts.map((o, k) => (
            <button key={o} type="button" className={`opt tint${k} ${wrong.includes(o) ? 'wrong' : ''} ${won && o === w ? 'right' : ''} ${won && o !== w ? 'fade' : ''}`} onClick={() => pick(o)} aria-label={`Lựa chọn ${k + 1}`}>
              <Animal id={o} action={won && o === w ? 'cheer' : 'idle'} />
              {(wrong.includes(o) || (won && o === w)) && <span className="tag">{o}</span>}
            </button>
          ))}
        </div>
        <div className="round-dots" aria-label={`Câu ${r + 1} trên ${rounds.length}`}>
          {rounds.map((x, k) => <i key={x} className={k < r || (k === r && won) ? 'ok' : k === r ? 'now' : ''} />)}
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(`f_${w}`)}>
        {won ? <><E>Great job!</E> Đúng rồi, đó là <E>{w}</E>!</> : wrong.length ? <>Đó là <E>{wrong[wrong.length - 1]}</E>. Bé nghe lại và thử nữa nhé!</> : <>Nghe kỹ nhé: <E>Find the {w}!</E> Chạm vào bạn có tên đúng.</>}
      </Coach>
    </>
  )
}

/* ───────────── 3. Move like the animals ───────────── */
const MOVE_SECS = 6
function Move({ words, onDone }: StepProps) {
  const list = useMemo(() => shuffle(words).slice(0, 3), [words])
  const [k, setK] = useState(0)
  const [phase, setPhase] = useState<'ready' | 'go' | 'done'>('ready')
  const [left, setLeft] = useState(MOVE_SECS)
  const w = list[k]
  const mv = MOVES[w]

  useEffect(() => {
    setPhase('ready'); setLeft(MOVE_SECS)
    play(k === 0 && vi('go'), `m_${w}`)
  }, [k]) // eslint-disable-line

  useEffect(() => {
    if (phase !== 'go') return
    if (left <= 0) {
      setPhase('done'); sfx.win()
      play('e_super', k === 0 && vi('move_done'))
      actions.addStars(1)
      return
    }
    const id = setTimeout(() => { sfx.tick(MOVE_SECS - left); setLeft(left - 1) }, 1000)
    return () => clearTimeout(id)
  }, [phase, left]) // eslint-disable-line

  const start = () => {
    if (phase === 'go') return
    setLeft(MOVE_SECS); setPhase('go')
    play(CHARS[w].move === 'roar' ? 'n_lion' : 'e_go', `m_${w}`)
  }
  const action = phase === 'go' ? CHARS[w].move : phase === 'done' ? 'cheer' : 'idle'

  return (
    <>
      <div className="move">
        <div className="scene-card wide">
          <Stage animal={w} action={action} actionKey={k} onTap={start} k={1.15} className="stage" />
          <button type="button" className="prompt on-stage" onClick={() => play(`m_${w}`)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{mv.en}</span>
          </button>
          <div className="move-ctl">
            {phase === 'ready' && <Btn size="lg" icon="play" pulse onClick={start}>Go!</Btn>}
            {phase === 'go' && (
              <div className="count" aria-live="polite">
                <svg viewBox="0 0 80 80"><circle cx={40} cy={40} r={34} className="ring-bg" /><circle cx={40} cy={40} r={34} className="ring" style={{ strokeDashoffset: 214 * (1 - left / MOVE_SECS) }} /></svg>
                <b>{left}</b>
              </div>
            )}
            {phase === 'done' && (
              <>
                <Btn tone="paper" icon="replay" onClick={start}>Lần nữa</Btn>
                <Btn tone="leaf" size="lg" icon="check" pulse onClick={() => (k + 1 < list.length ? setK(k + 1) : onDone())}>Xong rồi!</Btn>
              </>
            )}
          </div>
          <div className="round-dots on-stage">{list.map((x, n) => <i key={x} className={n < k || (n === k && phase === 'done') ? 'ok' : n === k ? 'now' : ''} />)}</div>
        </div>
      </div>
      <Coach mood={phase === 'done' ? 'cheer' : 'idle'} onTap={() => play(`m_${w}`)}>
        {phase === 'done' ? <><E>Super!</E> Bé vận động giỏi lắm!</> : phase === 'go' ? <>Đứng dậy làm theo bạn <E>{w}</E> nào! {mv.vi}</> : <><E>{mv.en}</E> Bấm <E>Go!</E> rồi làm theo bạn ấy nhé.</>}
      </Coach>
    </>
  )
}

/* ───────────── 4. Match picture and word ───────────── */
type Card = { id: WordId; kind: 'pic' | 'word' }
function Match({ words, onDone, miss }: StepProps) {
  const cards = useMemo<Card[]>(() => shuffle(shuffle(words).slice(0, 4).flatMap((id) => [{ id, kind: 'pic' as const }, { id, kind: 'word' as const }])), [words])
  const [open, setOpen] = useState<number[]>([])
  const [found, setFound] = useState<WordId[]>([])
  const [msg, setMsg] = useState<'start' | 'ok' | 'no'>('start')
  const lock = useRef(false)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; play('e_match', vi('memory')); return () => { alive.current = false } }, [])

  const flip = (n: number) => {
    const c = cards[n]
    if (lock.current || open.includes(n) || found.includes(c.id)) return
    sfx.flip()
    play(`w_${c.id}`)
    const now = [...open, n]
    setOpen(now)
    if (now.length < 2) return
    lock.current = true
    const [a, b] = now.map((x) => cards[x])
    setTimeout(() => {
      if (!alive.current) return
      if (a.id === b.id) {
        const f = [...found, a.id]
        setFound(f); setMsg('ok'); sfx.ok(); actions.addStars(1)
        play(`w_${a.id}`, vi('mem_ok'))
        if (f.length * 2 === cards.length) setTimeout(() => alive.current && onDone(), 1900)
      } else {
        setMsg('no'); sfx.bad(); miss(); play(vi('mem_wrong'))
      }
      setOpen([]); lock.current = false
    }, 950)
  }

  return (
    <>
      <div className="match">
        <h2 className="title">Match the pairs!</h2>
        <div className={`cards n${cards.length}`}>
          {cards.map((c, n) => {
            const up = open.includes(n) || found.includes(c.id)
            return (
              <button key={n} type="button" className={`flip ${up ? 'up' : ''} ${found.includes(c.id) ? 'done' : ''}`} onClick={() => flip(n)} aria-label={up ? c.id : `Thẻ ${n + 1}`}>
                <span className="flip-in">
                  <span className="face back"><Icon name="star" size={44} /></span>
                  <span className="face front">
                    {c.kind === 'pic' ? <Animal id={c.id} action={found.includes(c.id) ? 'cheer' : 'idle'} still={found.includes(c.id) ? undefined : 0.5} /> : <b>{c.id}</b>}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <Coach mood={msg === 'ok' ? 'cheer' : msg === 'no' ? 'oops' : 'idle'}>
        {msg === 'ok' ? <>Ghép đúng rồi, <E>giỏi quá!</E></> : msg === 'no' ? <>Chưa khớp. Bé nhớ vị trí rồi thử lại nhé!</> : <>Lật 2 thẻ: tìm <E>hình</E> và <E>chữ</E> của cùng một bạn nhé!</>}
      </Coach>
    </>
  )
}

/* ───────────── 5. Reward ───────────── */
function Reward({ words, stars, fresh, onHome, onAlbum, onAgain }: { words: WordId[]; stars: number; fresh: WordId[]; onHome: () => void; onAlbum: () => void; onAgain: () => void }) {
  useEffect(() => {
    sfx.win()
    play('e_hooray', fresh.length > 0 && vi('sticker'), vi('reward'))
  }, []) // eslint-disable-line
  const show = fresh.length ? fresh : words
  return (
    <>
      <Confetti />
      <div className="reward">
        <h2 className="title big">You did it!</h2>
        <div className="big-stars"><Stars n={stars} size={64} /></div>
        <p className="sub">{fresh.length ? `Bé nhận được ${fresh.length} sticker mới!` : 'Bé đã ôn lại thật giỏi!'}</p>
        <div className="sticker-row">
          {show.map((id) => (
            <div key={id} className="sticker pop">
              <Animal id={id} action="cheer" />
              <span>{id}</span>
            </div>
          ))}
        </div>
        <div className="row">
          <Btn size="lg" icon="home" onClick={onHome}>Về đảo</Btn>
          <Btn tone="paper" icon="book" onClick={onAlbum}>Album</Btn>
          <Btn tone="paper" icon="replay" onClick={onAgain}>Chơi lại</Btn>
        </div>
      </div>
      <Coach mood="cheer">Tuyệt vời! Ngày mai Foxy sẽ nhắc bé <E>ôn lại</E> nhé!</Coach>
    </>
  )
}

/* ───────────── lesson flow ───────────── */
const STEPS = ['Làm quen', 'Tìm bạn', 'Vận động', 'Ghép thẻ', 'Phần quà']
const REVIEW_STEPS = ['Tìm bạn', 'Ghép thẻ', 'Phần quà']

export function LessonScreen({ id, onHome, onAlbum, startAt }: { id: LessonId | 'review'; onHome: () => void; onAlbum: () => void; startAt?: string }) {
  const review = id === 'review'
  const words = useMemo<WordId[]>(() => {
    if (!review) return LESSONS.find((l) => l.id === id)!.words
    const s = getState()
    const due = shuffle(dueWords(s))
    const rest = shuffle(s.stickers.filter((w) => !due.includes(w)))
    const pool = [...due, ...rest].slice(0, 6)
    return pool.length >= 4 ? pool : shuffle(ALL_WORDS).slice(0, 6)
  }, [id, review])
  const flow = review ? ['find', 'match', 'reward'] : ['learn', 'find', 'move', 'match', 'reward']
  const [step, setStep] = useState(() => Math.max(0, flow.indexOf(startAt ?? '')))
  const [run, setRun] = useState(0)
  const before = useRef(getState().stickers)
  const misses = useRef(0)
  const miss = useCallback(() => { misses.current++ }, [])
  const cur = flow[step]
  const next = () => setStep((s) => s + 1)
  const stars = misses.current === 0 ? 3 : misses.current <= 3 ? 2 : 1

  useEffect(() => {
    if (cur === 'reward') actions.finish(id, stars)
    return stop
  }, [step]) // eslint-disable-line

  const again = () => { misses.current = 0; before.current = getState().stickers; setStep(0); setRun(run + 1) }
  const p = { words, onDone: next, miss, review }
  return (
    <div className={`screen lesson step-${cur}`} key={run}>
      <TopBar onHome={onHome} steps={review ? REVIEW_STEPS : STEPS} step={step} />
      <main className="content">
        {cur === 'learn' && <Learn {...p} />}
        {cur === 'find' && <Find {...p} />}
        {cur === 'move' && <Move {...p} />}
        {cur === 'match' && <Match {...p} />}
        {cur === 'reward' && <Reward words={words} stars={stars} fresh={words.filter((w) => !before.current.includes(w))} onHome={onHome} onAlbum={onAlbum} onAgain={again} />}
      </main>
    </div>
  )
}
