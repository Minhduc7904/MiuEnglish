import { useEffect, useMemo, useRef, useState } from 'react'
import type { AnimalId } from '../characters'
import { Art } from '../components/Art'
import { Coach, Icon, type Mood } from '../components/ui'
import type { Item } from '../content/types'
import { play, sfx, how } from '../lib/audio'
import { E, RoundDots, type StepProps, mark, reward, shuffle, useAlive, wait } from './shared'
import { Guest, Stock, isFruit, juiceOf, ms, said } from './stock'

/* Juice bar: a thirsty friend asks for a fruit (two fruits when `hard`). The child drops the fruit into the blender,
   presses the big button, the blender whirls and fills with juice of that fruit's colour, and the friend gets the glass. */
const GUESTS: AnimalId[] = ['rabbit', 'monkey', 'cat', 'bear', 'dog', 'pig', 'sheep', 'mouse']
type Phase = 'ask' | 'ready' | 'whirl' | 'drink'

export function Juice({ items, pool, act, onDone, miss }: StepProps) {
  const two = !!act.hard
  const fruit = useMemo(() => {
    const mine = items.filter((i) => isFruit(i) && i.more?.feed)
    const more = pool.filter((i) => isFruit(i) && i.more?.feed && !mine.includes(i))
    return shuffle([...mine, ...shuffle(more).slice(0, Math.max(0, 4 - mine.length))]).slice(0, 6)
  }, [items, pool])
  const n = act.n ?? 3
  const plan = useMemo(() => {
    const who = shuffle(GUESTS), mine = fruit.filter((f) => items.includes(f))
    const order = [...shuffle(mine.length ? mine : fruit), ...shuffle(fruit), ...shuffle(fruit)]
    return Array.from({ length: n }, (_, k) => {
      const a = order[k], b = shuffle(fruit.filter((f) => f !== a))[0]
      return { who: who[k % who.length], wants: two && b ? [a, b] : [a] }
    })
  }, [fruit, items, n, two])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<Phase>('ask')
  const [inJar, setInJar] = useState<string[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const [talk, setTalk] = useState(false)
  const jar = useRef<string[]>([])
  const turn = useRef(0)
  const alive = useAlive()
  const { who, wants } = plan[r]
  const left = wants.filter((w) => !inJar.includes(w.id))
  const cues = (l: Item[]) => l.flatMap((w, k) => (k ? ['pal_and', w.more!.feed] : [w.more!.feed]))
  const names = (l: Item[]) => l.map((w) => (w.id === 'food_grapes' ? 'grape' : w.en)).join(' and ')

  const speak = async (...clips: Parameters<typeof play>) => {
    const t = ++turn.current
    setTalk(true)
    await said(play(...clips), 600, 7000)
    if (alive.current && turn.current === t) setTalk(false)
  }
  useEffect(() => {
    jar.current = []
    setInJar([]); setWrong([]); setPhase('ask'); sfx.pop()
    speak(r === 0 && how('juice'), ...cues(wants))
  }, [r]) // eslint-disable-line

  const pick = (o: Item) => {
    if (phase !== 'ask' || jar.current.includes(o.id)) return
    const need = wants.filter((w) => !jar.current.includes(w.id))
    if (!need.includes(o)) {
      if (wrong.includes(o.id)) return
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      speak(o.clip.w, 'pal_no', ...cues(need))
      return
    }
    reward(o, wrong.length === 0)
    jar.current = [...jar.current, o.id]
    setInJar(jar.current); setWrong([]); sfx.ok()
    if (need.length > 1) { speak(...cues(need.filter((w) => w !== o))); return }
    turn.current++
    setTalk(false); setPhase('ready')
    play(o.clip.w, r === 0 && how('juice_go'))
  }
  const blend = async () => {
    if (phase !== 'ready') return
    setPhase('whirl'); sfx.tap()
    for (let k = 0; k < 5; k++) { sfx.pop(); await wait(ms(240)); if (!alive.current) return }
    setPhase('drink'); sfx.win()
    await said(play('juice_done', 'pal_yum'), 1700, 4200)
    if (!alive.current) return
    if (r + 1 < n) setR(r + 1)
    else onDone()
  }
  const mood: Mood = phase === 'drink' ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = fruit.find((o) => o.id === wrong[wrong.length - 1])
  const c1 = juiceOf(wants[0]), c2 = juiceOf(wants[wants.length - 1])
  const grad = `linear-gradient(${c1}, ${c2})`

  return (
    <>
      <div className="move">
        <div className={`scene-card wide feed-card juice-card ph-${phase}`} style={{ '--juice': grad, '--juice1': c1 } as React.CSSProperties}>
          <div className="juice-stage" data-drop="blender">
            <span className="juice-tiles" aria-hidden />
            <Guest who={who} action={phase === 'drink' ? 'cheer' : wrong.length && !talk ? 'oops' : talk ? 'talk' : 'idle'} wants={wants} done={inJar} hide={!wrong.length} onTap={() => { if (phase === 'ask') speak(...cues(left)) }} />
            <span className="juice-blender" key={r}>
              <span className="juice-lid" aria-hidden />
              <span className="juice-jar">
                <span className="juice-liquid" aria-hidden><i /></span>
                {wants.map((w, k) => inJar.includes(w.id) && <Art key={w.id} art={w.art} still className={`juice-in p${wants.length > 1 ? k + 1 : 0}`} />)}
                <span className="juice-shine" aria-hidden />
              </span>
              <span className="juice-base" aria-hidden />
              <button type="button" className="juice-go" {...mark(phase === 'ready')} disabled={phase !== 'ready'} onClick={blend} aria-label="Blend"><Icon name="play" size={30} /></button>
            </span>
            {phase === 'drink' && <span className="juice-glass" aria-hidden><i /><b /></span>}
            <span className="buffet-shelf" aria-hidden />
          </div>
          <Stock items={fruit} zones={['blender']} live={phase === 'ask'} cls="juice-fruit"
            state={(o) => (wrong.includes(o.id) ? 'wrong' : '')} correct={(o) => left.includes(o)} onPick={(o) => { pick(o) }} />
          <button type="button" className="prompt on-stage feed-prompt" onClick={() => { if (phase === 'ask') speak(...cues(left)); else if (phase === 'ready') play(how('juice_go')) }}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'ask' ? (!wrong.length ? <>Listen! <b>What juice?</b></> : <><b>{names(left)}</b> juice, please!</>) : phase === 'ready' ? <b>Press the button!</b> : phase === 'whirl' ? <b>Whirr!</b> : <b>Here is your juice!</b>}</span>
          </button>
          <RoundDots n={n} at={r} won={phase === 'drink'} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how(phase === 'ready' ? 'juice_go' : 'juice'), ...(phase === 'ask' ? cues(left) : []))}>
        {phase === 'drink' ? <><E>{names(wants)}</E> juice! Yum, yum!</>
          : phase === 'whirl' ? <>Whirr, whirr, whirr!</>
            : phase === 'ready' ? <>Now press the <E>big button</E>!</>
              : last ? <>That is <E>{last.en}</E>. The {who} wants <E>{names(left)}</E>.</>
                : <><E>Listen</E> to the {who}. Then put the right fruit in the blender!</>}
      </Coach>
    </>
  )
}
