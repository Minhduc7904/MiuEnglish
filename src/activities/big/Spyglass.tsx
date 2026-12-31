import { useEffect, useMemo, useRef, useState } from 'react'
import { ThingSvg } from '../../characters/things'
import { Coach, Icon, type Mood } from '../../components/ui'
import type { Item } from '../../content/types'
import { how, play, sfx } from '../../lib/audio'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive } from '../shared'
import { said } from '../stock'

/* Spyglass: the room is dark and twelve things hide in it. The child drags a magic glass over the room; inside the glass
   the room is bright and bigger. The voice asks for one thing ("Find the nose!"); letting go of the glass on it (or
   tapping it) wins. Nothing tells which thing is asked for until the child has tried a wrong one. */
type Hid = { key: string; pic: string; en: string; clip: string }
/** what else hides in the room: [picture, name, clip that names it] */
const EXTRA: [string, string, string][] = [
  ['sense_tongue', 'tongue', 'w_sense_tongue'], ['sn_flower', 'flower', 'sn_see_flower'], ['sn_bell', 'bell', 'sn_see_bell'], ['sn_star', 'star', 'sn_see_star'],
  ['sn_rainbow', 'rainbow', 'sn_see_rainbow'], ['sn_teddy', 'teddy', 'sn_touch_teddy'], ['sn_drum', 'drum', 'sn_hear_drum'], ['sn_feather', 'feather', 'sn_touch_feather'],
  ['food_icecream', 'ice cream', 'sn_see_icecream'], ['food_cake', 'cake', 'sn_taste_cake'], ['sn_sock', 'sock', 'sn_smell_sock'],
]
const hid = (i: Item): Hid => (i.art.k === 'part' ? { key: i.id, pic: `sn_${i.art.part}`, en: i.en, clip: i.clip.w } : { key: i.id, pic: i.id, en: i.en, clip: i.clip.w })
const cueOf = (i: Item) => (i.art.k === 'part' ? `sn_find_${i.art.part}` : i.clip.f)
const sayOf = (i: Item) => (i.art.k === 'part' ? `Find the ${i.en}!` : i.prompt)
const TWIN: Record<string, string> = { sense_see: 'eyes', sense_hear: 'ears', sense_smell: 'nose', sense_touch: 'hands' }
const ZOOM = 1.4
const rnd = (a: number, b: number) => { const x = Math.sin(a * 91.7 + b * 37.3) * 43758.5; return (x - Math.floor(x)) * 2 - 1 }

export default function Spyglass({ items, act, level, onDone, miss }: StepProps) {
  const rounds = useMemo(() => {
    const fresh = items.filter((i) => level.newItems.includes(i.id))
    // a sense is left out when its body part hides in the room too (the eye of "see" next to "eyes" would not be fair)
    const twin = (i: Item) => items.some((o) => o.art.k === 'part' && TWIN[i.id] === o.art.part)
    return [...shuffle(fresh), ...shuffle(items.filter((i) => !fresh.includes(i) && !twin(i)))].slice(0, act.n ?? 4)
  }, [items, level, act.n])
  const things = useMemo(() => {
    const mine = rounds.map(hid)
    return [...mine, ...shuffle(EXTRA).slice(0, 12 - mine.length).map(([pic, en, clip]) => ({ key: pic, pic, en, clip }))]
  }, [rounds])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const [held, setHeld] = useState(false)
  const [shake, setShake] = useState(0)
  const order = useMemo(() => shuffle(things), [things, r]) // eslint-disable-line
  const stage = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLSpanElement>(null)
  const busy = useRef(false)
  const alive = useAlive()
  const it = rounds[r]
  const cue = cueOf(it)

  const put = (x: number, y: number) => { stage.current?.style.setProperty('--lx', `${x}px`); stage.current?.style.setProperty('--ly', `${y}px`) }
  useEffect(() => {
    busy.current = false
    setWrong([]); setWon(false); sfx.pop()
    const b = stage.current?.getBoundingClientRect()
    if (b) put(b.width / 2, b.height * 0.56)
    play(r === 0 && how('spyglass'), cue)
  }, [r]) // eslint-disable-line

  /** the hidden thing under the middle of the glass */
  const under = (x: number, y: number) => {
    const s = stage.current
    if (!s) return null
    const sb = s.getBoundingClientRect()
    const reach = (lens.current?.offsetWidth ?? 120) / 2 / ZOOM + 6
    let best: Hid | undefined, bx = 0, by = 0, d = reach
    s.querySelectorAll<HTMLElement>('.spy-dim .spy-thing').forEach((el) => {
      const b = el.getBoundingClientRect(), cx = b.left + b.width / 2 - sb.left, cy = b.top + b.height / 2 - sb.top
      const k = Math.hypot(cx - x, cy - y)
      if (k < d) { d = k; best = order.find((o) => o.key === el.dataset.key); bx = cx; by = cy }
    })
    return best ? { thing: best as Hid, x: bx, y: by } : null
  }
  const judge = async (x: number, y: number) => {
    const hit = under(x, y)
    if (!hit || busy.current) return
    if (hit.thing.key !== it.id) {
      if (!wrong.includes(hit.thing.key)) { setWrong((w) => [...w, hit.thing.key]); miss() }
      setShake((k) => k + 1); sfx.bad()
      play(hit.thing.clip, how('wrong'), cue)
      return
    }
    busy.current = true
    put(hit.x, hit.y)
    setWon(true); sfx.pop(); setTimeout(sfx.win, 120)
    reward(it, wrong.length === 0)
    await said(play(it.clip.w, it.clip.s), 1100, 2000)
    if (!alive.current) return
    if (r + 1 < rounds.length) setR(r + 1)
    else onDone()
  }
  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busy.current || (e.pointerType === 'mouse' && e.button !== 0)) return
    const s = e.currentTarget, id = e.pointerId, b = s.getBoundingClientRect()
    const x0 = e.clientX, y0 = e.clientY, touch = e.pointerType !== 'mouse'
    const R = (lens.current?.offsetWidth ?? 120) / 2
    let lx = x0 - b.left, ly = y0 - b.top
    // on a touch screen the glass rides above the finger, so the finger does not cover it
    const at = (ev: { clientX: number; clientY: number }) => {
      const lift = touch ? Math.min(1, Math.hypot(ev.clientX - x0, ev.clientY - y0) / 40) * R * 0.85 : 0
      lx = Math.max(0, Math.min(b.width, ev.clientX - b.left)); ly = Math.max(0, Math.min(b.height, ev.clientY - b.top - lift))
      put(lx, ly)
    }
    at(e); setHeld(true); sfx.tap()
    const move = (ev: PointerEvent) => { if (ev.pointerId === id) { ev.preventDefault(); at(ev) } }
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
      setHeld(false)
      if (ev.type === 'pointerup') judge(lx, ly)
    }
    window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }
  const last = order.find((o) => o.key === wrong[wrong.length - 1])
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const scene = (lit: boolean) => (
    <div className={`spy-scene ${lit ? 'spy-lit' : 'spy-dim'}`} aria-hidden={lit || undefined}>
      <span className="spy-room" aria-hidden><i /><i /><i /></span>
      <div className="spy-grid">
        {order.map((o, k) => (
          <span key={o.key} data-key={lit ? undefined : o.key} {...(lit || won ? {} : tag(o.key === it.id))}
            className={`spy-thing ${!lit && wrong.length >= 2 && o.key === it.id ? 'hint' : ''} ${won && o.key === it.id ? 'found' : ''}`}
            style={{ '--jx': `${rnd(k, r + 1) * 14}%`, '--jy': `${rnd(k + 7, r + 2) * 12}%`, '--rot': `${rnd(k + 3, r + 5) * 14}deg` } as React.CSSProperties}>
            <ThingSvg id={o.pic} />
          </span>
        ))}
      </div>
    </div>
  )

  return (
    <>
      <div className="move">
        <div className={`scene-card wide spy-card ${won ? 'won' : ''} ${held ? 'held' : ''}`}>
          <div className="spy-stage" ref={stage} onPointerDown={down} key={r}>
            {scene(false)}
            {scene(true)}
            <span className="spy-lens" ref={lens} key={shake} data-shake={shake ? '' : undefined} aria-hidden><i /><b /></span>
          </div>
          <button type="button" className="prompt on-stage feed-prompt" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{won ? <b>{it.sentence ?? it.en}</b> : wrong.length ? <b>{sayOf(it)}</b> : <>Listen! <b>What is hiding?</b></>}</span>
          </button>
          {last && !won && <div className="part-tag" key={`${last.key}${shake}`}>{last.en}</div>}
          {won && <div className="part-tag ok">{it.en}</div>}
          <RoundDots n={rounds.length} at={r} won={won} onStage />
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(how('spyglass'), cue)}>
        {won ? <>You found it: <E>{it.en}</E>!</>
          : wrong.length >= 2 ? <>Look for the <E>twinkle</E> in the dark!</>
            : last ? <>That is the <E>{last.en}</E>. Listen again and look!</>
              : <><E>Listen!</E> Move the magic glass and find it. Let go when you see it.</>}
      </Coach>
    </>
  )
}
