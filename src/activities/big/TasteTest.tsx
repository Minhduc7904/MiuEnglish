import { useEffect, useMemo, useRef, useState } from 'react'
import { ThingSvg } from '../../characters/things'
import { Coach, Icon, type Mood } from '../../components/ui'
import { item } from '../../content/islands'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { drag } from '../drag'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive, wait } from '../shared'
import { ms, said } from '../stock'
import { type FacePart, SenseFace, faceAt, faceSpot, partClip } from './MysteryBox'

/* Taste it: the friend asks for a food ("I want a lemon, please!"); the child drags it to the tongue and the face shows
   how it tastes. Then the voice names a place ("Use your nose!") and the child taps it on the big face. */
const FOODS: [id: string, pic: string, taste: 'sweet' | 'sour' | 'yum'][] = [
  ['food_lemon', 'sn_lemon', 'sour'], ['food_icecream', 'food_icecream', 'sweet'], ['food_cake', 'food_cake', 'sweet'],
  ['food_carrot', 'food_carrot', 'yum'], ['food_apple', 'food_apple', 'yum'], ['food_banana', 'food_banana', 'sweet'], ['food_orange', 'food_orange', 'yum'],
]
const PARTS: FacePart[] = ['eyes', 'ears', 'nose', 'tongue', 'hands']
const WORD: Record<FacePart, string> = { eyes: 'body_eyes', ears: 'body_ears', nose: 'body_nose', hands: 'body_hands', tongue: 'sense_tongue' }
type Food = { it: Item; pic: string; taste: 'sweet' | 'sour' | 'yum' }
const isAre = (p: string) => (/s$/.test(p) ? 'Those are the' : 'That is the')

export default function TasteTest({ act, onDone, miss }: StepProps) {
  const n = act.n ?? 5
  const tray = useMemo<Food[]>(() => {
    const all = FOODS.filter(([id]) => item(id)?.more?.feed).map(([id, pic, taste]) => ({ it: item(id), pic, taste }))
    return shuffle([...all.slice(0, 2), ...shuffle(all.slice(2)).slice(0, 2)])
  }, [])
  const plan = useMemo(() => {
    const food = [...shuffle(tray), ...shuffle(tray)], part = [...shuffle(PARTS), ...shuffle(PARTS)]
    return Array.from({ length: n }, (_, k) => ({ food: food[k % food.length], part: part[k % part.length] }))
  }, [tray, n])
  const [r, setR] = useState(0)
  const [phase, setPhase] = useState<'taste' | 'chew' | 'use' | 'won'>('taste')
  const [wrong, setWrong] = useState<string[]>([])
  const [bad, setBad] = useState<FacePart | null>(null)
  const [misses, setMisses] = useState(0)
  const busy = useRef(false)
  const face = useRef<SVGSVGElement>(null)
  const alive = useAlive()
  const { food, part } = plan[r]
  const word = item(WORD[part])
  const cue = phase === 'taste' ? food.it.more!.feed : `sn_use_${part}`

  useEffect(() => {
    busy.current = false
    setPhase('taste'); setWrong([]); setBad(null); setMisses(0); sfx.pop()
    play(r === 0 && how('tastetest'), food.it.more!.feed)
  }, [r]) // eslint-disable-line

  const give = (o: Food, el: HTMLElement, dragged: boolean): boolean => {
    if (phase !== 'taste' || busy.current) return false
    if (o !== food) {
      if (!wrong.includes(o.it.id)) { setWrong((w) => [...w, o.it.id]); sfx.bad(); miss(); play(o.it.clip.w, 'pal_no', cue) }
      return false
    }
    busy.current = true
    const piece = el.querySelector<HTMLElement>('.tt-grab') ?? el
    const to = faceSpot(face.current, 'tongue')
    if (to) {
      const b = piece.getBoundingClientRect()
      const [tx, ty] = (piece.style.translate || '0px 0px').split(' ').map(parseFloat)
      piece.style.transition = 'translate 0.3s cubic-bezier(0.4, 0, 0.3, 1), scale 0.45s 0.25s'
      piece.style.translate = `${(tx || 0) + to.x - (b.left + b.width / 2)}px ${(ty || 0) + to.y - (b.top + b.height / 2)}px`
      piece.style.scale = '0'
    }
    void dragged
    chew()
    return true
  }
  const chew = async () => {
    await wait(ms(260))
    if (!alive.current) return
    setPhase('chew'); setWrong([]); sfx.ok()
    await said(play(food.taste === 'sour' ? 'sn_sour' : food.taste === 'sweet' ? 'sn_sweet' : 'sn_yum'), 1100, 1800)
    if (!alive.current) return
    busy.current = false
    setPhase('use')
    play(r === 0 && how('tastetest_use'), `sn_use_${part}`)
  }
  const tap = async (p: FacePart) => {
    if (phase !== 'use' || busy.current) return
    if (p !== part) {
      setBad(p); setMisses((m) => m + 1); sfx.bad(); miss()
      play(partClip(p), how('wrong'), cue)
      return
    }
    busy.current = true
    setPhase('won'); setBad(null); sfx.pop(); setTimeout(sfx.ok, 120)
    reward(word, misses === 0)
    await said(play(word.clip.s ?? word.clip.w), 1100, 2000)
    if (!alive.current) return
    if (r + 1 < n) setR(r + 1)
    else onDone()
  }
  const mood: Mood = phase === 'won' ? 'cheer' : wrong.length || bad ? 'oops' : 'idle'
  const lastFood = tray.find((o) => o.it.id === wrong[wrong.length - 1])
  const using = phase === 'use' || phase === 'won'

  return (
    <>
      <div className="move">
        <div className={`scene-card wide tt-card ph-${phase}`}>
          <span className="tt-wall" aria-hidden />
          <div className="tt-face">
            <SenseFace parts={PARTS} svgRef={face} mood={phase === 'chew' ? (food.taste === 'sour' ? 'sour' : 'yum') : 'idle'} react={phase === 'chew' ? 'tongue' : phase === 'won' ? part : null}
              bad={phase === 'use' ? bad : null} glow={phase === 'use' && misses >= 2 ? part : phase === 'taste' && wrong.length ? 'tongue' : null} target={phase === 'use' ? part : null} onPart={tap} />
          </div>
          <div className={`tt-tray ${phase === 'taste' ? '' : 'rest'}`} key={r}>
            {tray.map((o, k) => {
              const no = wrong.includes(o.it.id)
              return (
                <button key={o.it.id} type="button" className={`tt-food ${no ? 'wrong' : ''}`} style={{ animationDelay: `${k * 0.05}s` }} aria-label={`Food ${k + 1}`} {...(phase === 'taste' ? tag(o === food) : {})}
                  onClick={(e) => { if (!no) give(o, e.currentTarget, false) }}
                  {...drag({
                    part: '.tt-grab', off: phase !== 'taste' || no, onStart: () => sfx.tap(),
                    onDrop: ({ el }) => {
                      const b = el.querySelector('.tt-grab')!.getBoundingClientRect()
                      const near = faceAt(face.current, b.left + b.width / 2, b.top + b.height / 2, ['tongue', 'nose'], 64)
                      return near && give(o, el as HTMLElement, true) ? 'keep' : undefined
                    },
                  })}>
                  <span className="tt-plate" aria-hidden />
                  <span className="tt-grab"><ThingSvg id={o.pic} /></span>
                  {no && <span className="tag">{o.it.en}</span>}
                </button>
              )
            })}
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{phase === 'taste' ? (wrong.length ? <>I want <b>{food.it.more?.want ?? food.it.en}</b>, please!</> : <>Listen! <b>What do I want?</b></>)
              : phase === 'chew' ? <b>{food.taste === 'sour' ? 'Ooh! It is sour!' : food.taste === 'sweet' ? 'Mmm! It is sweet!' : 'Yum, yum!'}</b>
                : phase === 'use' ? (misses ? <>Use your <b>{part}</b>!</> : <>Listen! <b>Tap your friend.</b></>) : <b>{word.sentence}</b>}</span>
          </button>
          {phase === 'use' && bad && <div className="part-tag" key={`${bad}${misses}`}>{bad}</div>}
          {phase === 'won' && <div className="part-tag ok">{part}</div>}
          <RoundDots n={n} at={r} won={phase === 'won'} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how(using ? 'tastetest_use' : 'tastetest'), cue)}>
        {phase === 'won' ? <><E>{word.sentence}</E> Yes, well done!</>
          : phase === 'use' ? (misses >= 2 ? <>Look at the <E>glowing</E> place: <E>{part}</E>.</> : bad ? <>{isAre(bad)} <E>{bad}</E>. Listen and try again!</> : <><E>Listen!</E> Then tap the right place on your friend.</>)
            : phase === 'chew' ? <>I <E>taste</E> with my <E>tongue</E>.</>
              : lastFood ? <>That is <E>{lastFood.it.en}</E>. Your friend wants <E>{food.it.more?.want ?? food.it.en}</E>.</>
                : <><E>Listen</E> to your friend. Then drag the food to the tongue.</>}
      </Coach>
    </>
  )
}
