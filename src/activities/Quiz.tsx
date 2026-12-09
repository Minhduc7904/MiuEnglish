import { useEffect, useMemo, useState } from 'react'
import { ItemStage } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import { Cake } from '../characters/props'
import { NUM_EN } from '../content/topics/numbers'
import { play, sfx, vi } from '../lib/audio'
import { actions } from '../lib/store'
import { Stage } from '../scenes/Stage'
import { E, RoundDots, type StepProps, mark, options, reward, shuffle, useAlive, wait } from './shared'

/* Question and answer with full sentences: the child hears the question and picks the spoken answer. */
type Opt = { id: string; clip: string; text: React.ReactNode }
function Sheet({ rounds, r, stage, q, qClip, opts, right, onPick, coach, intro }: {
  rounds: number; r: number; stage: React.ReactNode; q: string; qClip: string; opts: Opt[]; right: string
  onPick: (ok: boolean, first: boolean) => Promise<void>; coach: (won: boolean, wrong: boolean) => React.ReactNode; intro: string
}) {
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  useEffect(() => { setWrong([]); setWon(false); play(r === 0 && vi(intro), qClip) }, [r]) // eslint-disable-line
  const choose = async (o: Opt) => {
    if (won || wrong.includes(o.id)) return
    if (o.id === right) { setWon(true); sfx.ok(); await onPick(true, wrong.length === 0) }
    else { setWrong((w) => [...w, o.id]); sfx.bad(); onPick(false, false); play(o.clip, vi('wrong'), qClip) }
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  return (
    <>
      <div className="doing">
        <div className="scene-card">
          {stage}
          <button type="button" className="prompt on-stage" onClick={() => play(qClip)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{q}</span>
          </button>
          <RoundDots n={rounds} at={r} won={won} onStage />
        </div>
        <div className="answers">
          {opts.map((o) => (
            <button key={o.id} type="button" {...mark(o.id === right)} className={`answer ${wrong.includes(o.id) ? 'wrong' : ''} ${won && o.id === right ? 'right' : ''} ${won && o.id !== right ? 'fade' : ''}`} onClick={() => choose(o)}>
              <span className="say sm"><Icon name="speaker" size={22} /></span>
              <span>{o.text}</span>
            </button>
          ))}
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(qClip)}>{coach(won, wrong.length > 0)}</Coach>
    </>
  )
}

/** "How do you feel?" → "I'm happy!" */
export function HowFeel({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(items.filter((i) => i.topic === 'feelings')).slice(0, act.n ?? 5), [items, act.n])
  const [r, setR] = useState(0)
  const alive = useAlive()
  const it = rounds[r]
  const opts = useMemo(() => options(it, pool), [it, pool])
  const pick = async (ok: boolean, first: boolean) => {
    if (!ok) return miss()
    reward(it, first)
    await play('e_yes', it.clip.s)
    await wait(600)
    if (!alive.current) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }
  return (
    <Sheet rounds={rounds.length} r={r} q="How do you feel?" qClip="q_feel" intro="feel" right={it.id} onPick={pick}
      stage={<ItemStage item={it} actionKey={r} k={1.6} />}
      opts={opts.map((o) => ({ id: o.id, clip: o.clip.s!, text: <>I'm <b>{o.en}</b>!</> }))}
      coach={(won, wrong) => won ? <><E>Yes! I'm {it.en}!</E> Bạn nhỏ đang {it.vi}.</> : wrong ? <>Chưa đúng rồi. Bé nhìn kỹ <E>khuôn mặt</E> của bạn nhé!</> : <>Bạn nhỏ thấy thế nào nhỉ? Bé nhìn mặt bạn rồi <E>chọn câu đúng</E>.</>} />
  )
}

/** "How old are you?" → count the candles → "I'm five." */
export function HowOld({ onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle([3, 4, 5, 6, 7, 8]).slice(0, 4), [])
  const [r, setR] = useState(0)
  const [lit, setLit] = useState(0)
  const alive = useAlive()
  const n = rounds[r]
  const opts = useMemo(() => shuffle([n, ...shuffle([3, 4, 5, 6, 7, 8].filter((x) => x !== n)).slice(0, 2)]), [n])
  useEffect(() => setLit(0), [r])
  const candle = () => { if (lit < n) { setLit(lit + 1); sfx.pop(); play(`num_${lit + 1}`) } }
  const pick = async (ok: boolean, first: boolean) => {
    if (!ok) { setLit(0); return miss() }
    setLit(n); actions.addStars(first ? 2 : 1)
    await play('e_yes', `im_${n}`)
    await wait(600)
    if (!alive.current) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }
  return (
    <Sheet rounds={rounds.length} r={r} q="How old are you?" qClip="q_howold" intro="howold" right={String(n)} onPick={pick}
      stage={<Stage animal="fox" scene="meadow" k={1.55} className="stage" label={`Bánh sinh nhật ${n} nến`} custom={<g className="cake" key={r}><Cake n={n} lit={lit} onCandle={candle} /></g>} />}
      opts={opts.map((x) => ({ id: String(x), clip: `im_${x}`, text: <>I'm <b>{NUM_EN[x]}</b>.</> }))}
      coach={(won, wrong) => won ? <><E>Yes! I'm {NUM_EN[n]}.</E> Bé {n} tuổi!</> : wrong ? <>Chưa đúng. Bé chạm vào từng cây nến để <E>đếm lại</E> nhé!</> : <><E>How old are you?</E> Đếm số nến trên bánh rồi <E>chọn câu trả lời</E>.</>} />
  )
}
