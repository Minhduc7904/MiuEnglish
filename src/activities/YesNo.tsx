import { useEffect, useMemo, useState } from 'react'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { getState } from '../lib/store'
import { E, RoundDots, type StepProps, alike, reward, shuffle, tag, useAlive, wait } from './shared'

/* "Is it a dog?" A picture and a question; half the time the question names the picture, half the time
   another word of the same topic. Two huge buttons: Yes and No. */
const an = (w: string) => (/^[aeiou]/.test(w) ? 'an' : 'a')
/** the words of the recorded question (clip `more.isit`) */
export function isItText(i: Item) {
  if (i.id === 'food_grapes' || i.id === 'toy_blocks') return `Are these ${i.en}?`
  if (i.topic === 'food') return `Is it ${/^an? /.test(i.more?.want ?? '') ? i.more!.want : i.en}?`
  return `Is it ${an(i.en)} ${i.en}?`
}
const askable = (i: Item) => !!i.more?.isit

type Round = { it: Item; ask: Item }
export function YesNo({ items, pool, act, onDone, miss }: StepProps) {
  const rounds = useMemo<Round[]>(() => {
    const n = act.n ?? 6
    const all = pool.filter(askable)
    const have = getState().stickers
    const seen = new Set<string>()
    const list: Item[] = []
    // this step's words, then words the child collected, then the animals
    for (const i of [...shuffle(items.filter(askable)), ...shuffle(all.filter((p) => have.includes(p.id))), ...shuffle(all.filter((p) => p.topic === 'animals')), ...shuffle(all)]) {
      if (list.length === n) break
      if (!seen.has(i.id)) { seen.add(i.id); list.push(i) }
    }
    // an even split of "yes" and "no" questions, in a random order
    const yes = shuffle(list.map((_, k) => k % 2 === 0))
    return list.map((it, k) => {
      const others = shuffle(all.filter((p) => p.topic === it.topic && p.id !== it.id && !alike(p.id, it.id)))
      const other = others.find((p) => have.includes(p.id)) ?? others[0]
      return { it, ask: yes[k] || !other ? it : other }
    })
  }, [items, pool, act.n])
  const [r, setR] = useState(0)
  const [won, setWon] = useState(false)
  const [bad, setBad] = useState(false)
  const alive = useAlive()
  const cur = rounds[r] ?? rounds[0]
  const cue = cur?.ask.more!.isit

  useEffect(() => {
    if (!rounds.length) { onDone(); return }
    setWon(false); setBad(false)
    play(r === 0 && vi('yesno'), cue)
  }, [r]) // eslint-disable-line

  if (!cur) return null
  const { it, ask } = cur
  const truth = ask.id === it.id
  const text = isItText(ask)
  const answer = async (yes: boolean) => {
    if (won || (bad && yes !== truth)) return
    if (yes === truth) {
      setWon(true); sfx.pop(); setTimeout(sfx.ok, 120)
      reward(it, !bad)
      await play(truth ? 'e_yesitis' : 'e_noitisnt', it.clip.w)
      await wait(600)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setBad(true); sfx.bad(); miss()
      await play(it.clip.w, cue)
    }
  }
  const mood: Mood = won ? 'cheer' : bad ? 'oops' : 'idle'
  const btn = (yes: boolean) => {
    const hit = won && yes === truth
    const out = (bad || won) && yes !== truth
    return (
      <button type="button" {...tag(yes === truth)} className={`yn-btn ${yes ? 'yes' : 'no'} ${hit ? 'right' : ''} ${out ? (won ? 'fade' : 'wrong') : ''}`} onClick={() => answer(yes)}>
        <span className="yn-ico">
          <svg viewBox="0 0 48 48" aria-hidden>
            {yes ? <path d="M10 25.5l9.5 9.5L38 14" /> : <path d="M13 13l22 22M35 13L13 35" />}
          </svg>
        </span>
        <b>{yes ? 'Yes' : 'No'}</b>
      </button>
    )
  }

  return (
    <>
      <div className="yn">
        <div className={`scene-card yn-card ${won ? 'won' : ''}`}>
          <button type="button" className="prompt on-stage" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span><b>{text}</b></span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div className="yn-pic" key={r}>
            <Art art={it.art} action={won && it.art.k === 'animal' ? 'cheer' : undefined} />
          </div>
          {(won || bad) && <span className="tag yn-tag">{it.en}</span>}
        </div>
        <div className="yn-btns">{btn(true)}{btn(false)}</div>
      </div>
      <Coach mood={mood} onTap={() => play(cue)}>
        {won ? <><E>{truth ? 'Yes, it is!' : "No, it isn't!"}</E> Đây là <E>{it.en}</E>.</>
          : bad ? <>Đây là <E>{it.en}</E>. Bé nghe lại câu hỏi nhé: <E>{text}</E></>
            : <>Foxy hỏi: <E>{text}</E> Đúng thì bấm <E>Yes</E>, sai thì bấm <E>No</E>.</>}
      </Coach>
    </>
  )
}
