import { useEffect, useMemo, useState } from 'react'
import { Thing, ThingSvg } from '../characters/things'
import { Shine, stroke } from '../characters/parts'
import { Coach, Icon, type Mood } from '../components/ui'
import { COLORS, MIXES, edgeOf } from '../content/topics/colors'
import type { Item } from '../content/types'
import { play, sfx, vi } from '../lib/audio'
import { E, RoundDots, type StepProps, reward, shuffle, tag, useAlive, wait } from './shared'

/* "What do red and yellow make?" Two pots pour into the bowl; the child picks the colour that comes out
   and the whole bowl turns that colour. One round per mix. */
const col = (c: string) => COLORS.find((x) => x.id === `col_${c}`)!
const lineOf = (hex: string) => (hex.toLowerCase() === '#ffffff' ? '#8f9ab3' : edgeOf(hex))
const DROPS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

export function MixColor({ onDone, miss }: StepProps) {
  const rounds = useMemo(() => shuffle(MIXES).map(([a, b, m]) => {
    const [A, B] = shuffle([col(a), col(b)]), M = col(m)
    const others = shuffle(COLORS.filter((c) => ![A.id, B.id, M.id].includes(c.id))).slice(0, 2)
    return { clip: `mix_${a}_${b}`, a: col(a), b: col(b), A, B, M, opts: shuffle([M, ...others]) }
  }), [])
  const [r, setR] = useState(0)
  const [wrong, setWrong] = useState<string[]>([])
  const [won, setWon] = useState(false)
  const alive = useAlive()
  const q = rounds[r]
  const it = q.M
  const cue = q.clip

  useEffect(() => {
    setWrong([]); setWon(false)
    play(r === 0 && vi('mixcolor'), cue)
  }, [r]) // eslint-disable-line

  const choose = async (o: Item) => {
    if (won || wrong.includes(o.id)) return
    if (o.id === it.id) {
      setWon(true); sfx.pop(); setTimeout(sfx.ok, 140)
      reward(it, wrong.length === 0)
      await play('e_wow', it.clip.w)
      await wait(700)
      if (!alive.current) return
      if (r + 1 < rounds.length) setR(r + 1)
      else onDone()
    } else {
      setWrong((w) => [...w, o.id]); sfx.bad(); miss()
      await play(o.clip.w, vi('wrong'), cue)
    }
  }
  const mood: Mood = won ? 'cheer' : wrong.length ? 'oops' : 'idle'
  const last = q.opts.find((o) => o.id === wrong[wrong.length - 1])
  const [ca, cb, cm] = [q.A.color!, q.B.color!, it.color!]

  return (
    <>
      <div className="move">
        <div className="scene-card wide mix-card">
          <button type="button" className="prompt on-stage" onClick={() => play(cue)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span className="mix-sum"><b>{q.a.en}</b> + <b>{q.b.en}</b> = ?</span>
          </button>
          <RoundDots n={rounds.length} at={r} won={won} onStage />
          <div className={`mix-lab ${won ? 'done' : ''}`} key={r}>
            <svg viewBox="0 0 300 250" aria-hidden>
              {/* streams of paint */}
              {!won && <>
                <path className="mix-stream" d="M92 74 Q112 96 122 168" fill="none" stroke={lineOf(ca)} strokeWidth={15} strokeLinecap="round" />
                <path className="mix-stream" d="M92 74 Q112 96 122 168" fill="none" stroke={ca} strokeWidth={10} strokeLinecap="round" />
                <path className="mix-stream" d="M208 74 Q188 96 178 168" fill="none" stroke={lineOf(cb)} strokeWidth={15} strokeLinecap="round" />
                <path className="mix-stream" d="M208 74 Q188 96 178 168" fill="none" stroke={cb} strokeWidth={10} strokeLinecap="round" />
              </>}
              {/* the two pots, tipped towards the bowl */}
              <g className="mix-pot l"><g transform="translate(58 58) rotate(62) scale(0.86)"><Thing id="pot" color={ca} /></g></g>
              <g className="mix-pot r"><g transform="translate(242 58) rotate(-62) scale(0.86)"><Thing id="pot" color={cb} /></g></g>
              <text className="mix-plus" x={150} y={66} fontSize={50} fontFamily="'Baloo 2', sans-serif" fontWeight={800} textAnchor="middle" fill="#fff" stroke="#7a5cc9" strokeWidth={6} paintOrder="stroke">+</text>
              {/* the bowl */}
              <ellipse cx={150} cy={236} rx={78} ry={9} fill="#3a2a66" opacity={0.16} />
              <path d="M54 164 Q54 236 150 236 Q246 236 246 164z" fill="#fff6e4" {...stroke('#c9a877', 4)} />
              <path d="M70 196 q30 26 80 28" fill="none" stroke="#ffd98f" strokeWidth={7} strokeLinecap="round" />
              <ellipse cx={150} cy={164} rx={96} ry={24} fill="#fff6e4" {...stroke('#c9a877', 4)} />
              <clipPath id="mix-in"><ellipse cx={150} cy={165} rx={84} ry={17} /></clipPath>
              <g clipPath="url(#mix-in)">
                <rect x={60} y={140} width={90} height={50} fill={ca} />
                <rect x={150} y={140} width={90} height={50} fill={cb} />
                <path className="mix-swirl" d="M150 148 q-22 8 0 17 q22 9 0 17" fill="none" stroke={ca} strokeWidth={14} strokeLinecap="round" />
                <ellipse className="mix-made" cx={150} cy={165} rx={86} ry={19} style={{ fill: cm }} />
              </g>
              <ellipse cx={150} cy={165} rx={84} ry={17} fill="none" {...stroke(won ? lineOf(cm) : '#c9a877', 3.5)} />
              <Shine cx={112} cy={158} rx={20} ry={4} r={-4} />
              {!won && <text className="mix-ask" x={150} y={222} fontSize={40} fontFamily="'Baloo 2', sans-serif" fontWeight={800} textAnchor="middle" fill="#c9a877">?</text>}
            </svg>
            {won && <span className="mix-splash" aria-hidden>{DROPS.map((k) => <i key={k} style={{ rotate: `${-80 + k * 18}deg`, background: cm, boxShadow: `0 0 0 2.5px ${lineOf(cm)}`, animationDelay: `${(k % 3) * 0.05}s` }} />)}</span>}
            {won && <span className="tag mix-tag">{it.en}</span>}
          </div>
          <div className="mix-opts">
            {q.opts.map((o) => (
              <button key={`${r}-${o.id}`} type="button" {...tag(o.id === it.id)} className={`pnt-pot ${won && o.id === it.id ? 'right' : ''} ${wrong.includes(o.id) ? 'wrong' : ''} ${won && o.id !== it.id ? 'fade' : ''}`} onClick={() => choose(o)} aria-label={`Hũ sơn ${o.vi}`}>
                <ThingSvg id="pot" color={o.color} />
                {wrong.includes(o.id) && <span className="tag">{o.en}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(cue)}>
        {won ? <><E>Wow!</E> <E>{q.a.en}</E> trộn với <E>{q.b.en}</E> ra <E>{it.en}</E> ({it.vi})!</>
          : last ? <>Đó là <E>{last.en}</E>. Bé đoán lại xem trộn ra màu gì nhé!</>
            : <>Trộn <E>{q.a.en}</E> với <E>{q.b.en}</E> thì ra màu gì nhỉ? Bé chạm vào hũ sơn đúng màu nhé.</>}
      </Coach>
    </>
  )
}
