import { useEffect, useRef, useState } from 'react'
import { Art, ItemStage } from '../components/Art'
import { Btn, Coach, Icon } from '../components/ui'
import { play, useClip, how } from '../lib/audio'
import { NumberTile, Thing } from '../characters/props'
import { Thing as Clay } from '../characters/things'
import { E, type StepProps } from './shared'

const INTRO: Record<string, string> = { actions: 'learn_act', numbers: 'learn_num', body: 'learn_body', feelings: 'learn_body', animals: 'learn' }
/** a clay thing (food, toy, colour…) shown big on the stage; it pops each time it is tapped */
const ThingScene = ({ id, color, pop }: { id: string; color?: string; pop: number }) => (
  <g transform="translate(0 -84)"><g key={pop} className="tile-pop"><g transform="scale(1.55)"><Clay id={id} color={color} /></g></g></g>
)
/** a number with that many apples to count */
function NumberScene({ n, pop }: { n: number; pop: number }) {
  const cols = n <= 5 ? n : n <= 10 ? 5 : Math.ceil(n / 2), rows = Math.ceil(n / cols)
  const gap = Math.min(46, 250 / cols), s = gap / 62
  return (
    <>
      <g key={pop} className="tile-pop" transform={`translate(0 ${-112 - rows * gap * 0.5})`}><NumberTile n={n} /></g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${((i % cols) - (cols - 1) / 2) * gap} ${-22 - (rows - 1 - Math.floor(i / cols)) * gap}) scale(${s})`}><Thing kind="apples" /></g>
      ))}
    </>
  )
}

/* Meet the new words: tap the character, hear the word, its sentence and its Vietnamese meaning. */
export function Learn({ items, onDone }: StepProps) {
  const [i, setI] = useState(0)
  const [seen, setSeen] = useState(() => new Set([0]))
  const [cheer, setCheer] = useState(0)
  const [key, setKey] = useState(0)
  const [photo, setPhoto] = useState(false)
  const clip = useClip()
  const it = items[i]
  const body = it.topic !== 'animals' // everything the companion or a prop shows (no animal noise)
  const num = it.topic === 'numbers'
  const prop = it.art.k === 'prop' ? it.art : null
  const all = seen.size === items.length
  const told = useRef(false)

  useEffect(() => {
    const last = seen.size === items.length && !told.current
    if (last) told.current = true
    const intro = i === 0 && seen.size === 1 && how(INTRO[it.topic] ?? 'learn_thing')
    play(intro, it.clip.w, it.clip.n, it.clip.s, last && how('learn_all'))
  }, [i]) // eslint-disable-line

  const go = (n: number) => {
    const k = (n + items.length) % items.length
    setI(k)
    setSeen((s) => new Set(s).add(k))
    setPhoto(false)
  }
  const tap = () => {
    if (body) { setKey(key + 1); play(it.clip.w, prop && it.clip.s) }
    else { setCheer(1); setTimeout(() => setCheer(0), 1800); play(it.clip.n, it.clip.w) }
  }
  const action = body ? undefined : clip === it.clip.n ? 'talk' : cheer ? 'cheer' : 'idle'

  return (
    <>
      <div className="learn">
        <div className="scene-card">
          <ItemStage item={it} action={action} actionKey={key} onTap={tap} k={num ? 1.25 : it.topic === 'feelings' ? 1.55 : body ? 1.35 : 1.5} custom={num ? <NumberScene n={it.n!} pop={key} /> : prop ? <ThingScene id={prop.id} color={prop.color} pop={key} /> : undefined} />
          {it.photo && (
            <button type="button" className={`polaroid ${photo ? 'big' : ''}`} onClick={() => setPhoto(!photo)} aria-label="See the real photo">
              <img src={`${import.meta.env.BASE_URL}photos/${it.id}.jpg`} alt={`Real photo: ${it.en}`} />
              <span><Icon name="camera" size={14} /> Real photo</span>
            </button>
          )}
          <Btn tone="paper" size="icon" icon="left" className="nav-l" aria-label="Back" onClick={() => go(i - 1)} />
          <Btn tone="paper" size="icon" icon="right" className="nav-r" aria-label="Next" onClick={() => go(i + 1)} />
        </div>
        <div className="word-panel">
          <button type="button" className="word" onClick={() => play(it.clip.w)} aria-label={`Listen: ${it.en}`}>
            <span className={`word-txt ${it.en.length > 13 ? 'xlong' : it.en.length > 8 ? 'long' : ''}`}>{it.en}</span>
            <span className="say"><Icon name="speaker" size={30} /></span>
          </button>
          <div className="chips">
            {it.sentence && it.clip.s && (
              <button type="button" className="chip" onClick={() => play(it.clip.s)}>
                <Icon name="speaker" size={18} /> {it.sentence}
              </button>
            )}
          </div>
          <div className="dots" role="tablist" aria-label="Words">
            {items.map((x, k) => (
              <button key={x.id} type="button" role="tab" aria-selected={k === i} aria-label={x.en} className={`${seen.has(k) ? 'seen' : ''} ${k === i ? 'cur' : ''}`} onClick={() => go(k)}>
                <Art art={x.art} still />
              </button>
            ))}
          </div>
          <Btn tone="leaf" size="lg" icon="play" disabled={!all} pulse={all} onClick={onDone}>Play!</Btn>
        </div>
      </div>
      <Coach onTap={() => play(it.clip.w, it.clip.s)}>
        {all ? <>You saw them all. Tap <E>Play!</E></>
          : num ? <>Count the apples and say: <E>{it.en}</E>! {items.length - seen.size} more to go.</>
          : prop ? <>Tap the picture and say: <E>{it.en}</E>! {items.length - seen.size} more to go.</>
          : it.topic === 'body' ? <>Touch your own {it.en} and say: <E>{it.en}</E>! {items.length - seen.size} more to go.</>
          : it.topic === 'feelings' ? <>Make the same face and say: <E>I'm {it.en}!</E> {items.length - seen.size} more to go.</>
          : body ? <>Watch your friend and say: <E>{it.en}</E> {items.length - seen.size} more to go.</>
            : <>Tap the <E>{it.en}</E> {it.clip.n ? 'to hear it' : 'and say its name'}! {items.length - seen.size} more to go.</>}
      </Coach>
    </>
  )
}
