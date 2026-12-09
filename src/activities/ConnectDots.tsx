import { useEffect, useState } from 'react'
import { Coach, type Mood } from '../components/ui'
import { hasItem, item } from '../content/islands'
import { NUM_EN } from '../content/topics/numbers'
import { play, sfx, vi } from '../lib/audio'
import { Stage } from '../scenes/Stage'
import { E, RoundDots, type StepProps, mark, reward, useAlive, wait } from './shared'

/* Join the dots 1 → 10, saying each number. The second picture comes alive and swims away. */
type Pic = { id: string; en: string; pts: [number, number][]; fill: string; line: string }
const starPts = Array.from({ length: 10 }, (_, i): [number, number] => {
  const a = (Math.PI / 5) * i - Math.PI / 2, r = i % 2 ? 58 : 128
  return [Math.round(210 + r * Math.cos(a)), Math.round(158 + r * Math.sin(a))]
})
const PICS: Pic[] = [
  { id: 'star', en: 'a star', pts: starPts, fill: '#ffd34d', line: '#d99a00' },
  { id: 'fish', en: 'a fish', pts: [[62, 150], [126, 88], [212, 72], [286, 112], [356, 60], [330, 150], [356, 240], [286, 190], [212, 228], [126, 212]], fill: '#ff9a4a', line: '#d1601c' },
]
export function ConnectDots({ onDone, miss }: StepProps) {
  const [k, setK] = useState(0)
  const [at, setAt] = useState(0)
  const [bad, setBad] = useState(-1)
  const [alive2, setAlive2] = useState(false) // the fish has come alive
  const alive = useAlive()
  const pic = PICS[k]
  const done = at === pic.pts.length
  useEffect(() => { setAt(0); setBad(-1); play(k === 0 && vi('dots'), 'num_1') }, [k])

  const tap = async (i: number) => {
    if (done || i < at) return
    if (i !== at) {
      setBad(i); sfx.bad(); miss()
      play(vi('dots_no'), `num_${at + 1}`)
      return
    }
    setBad(-1); setAt(at + 1); sfx.tick(i)
    if (hasItem(`num_${i + 1}`)) reward(item(`num_${i + 1}`), true)
    if (i + 1 < pic.pts.length) { play(`num_${i + 1}`); return }
    await play(`num_${i + 1}`)
    sfx.win()
    if (pic.id === 'fish') {
      await wait(700)
      if (!alive.current) return
      setAlive2(true)
      await play('e_wow', 'w_fish')
      await wait(2600)
    } else {
      await play('e_wow')
      await wait(900)
    }
    if (!alive.current) return
    if (k + 1 < PICS.length) setK(k + 1)
    else onDone()
  }
  const path = pic.pts.slice(0, at + (done ? 0 : 0)).map((p) => p.join(',')).join(' ')
  const mood: Mood = done ? 'cheer' : bad >= 0 ? 'oops' : 'idle'

  return (
    <>
      <div className="move">
        <div className={`scene-card wide dots-card ${pic.id}`}>
          {alive2 ? <Stage animal="fish" action="swim" k={1.5} className="stage" label="fish" /> : (
            <svg viewBox="0 0 420 300" className="dots-board" key={k} role="img" aria-label="Nối các điểm">
              {done && <polygon className="dots-fill" points={pic.pts.map((p) => p.join(',')).join(' ')} fill={pic.fill} stroke={pic.line} strokeWidth={7} strokeLinejoin="round" />}
              {done && pic.id === 'star' && <g className="dots-face"><circle cx={192} cy={150} r={7} /><circle cx={228} cy={150} r={7} /><path d="M192 172 q18 16 36 0" fill="none" strokeWidth={5} strokeLinecap="round" /></g>}
              {done && pic.id === 'fish' && <g className="dots-face"><circle cx={118} cy={138} r={9} /><path d="M150 110 q14 40 0 80" fill="none" strokeWidth={4} strokeLinecap="round" opacity={0.5} /></g>}
              {!done && <polyline points={path} fill="none" stroke={pic.line} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />}
              {!done && pic.pts.map(([x, y], i) => (
                <g key={i} transform={`translate(${x} ${y})`} {...mark(i === at)} data-wrong={import.meta.env.DEV && i === at + 2 ? '' : undefined} className={`dot ${i < at ? 'ok' : ''} ${i === bad ? 'bad' : ''} ${i === at && bad >= 0 ? 'hint' : ''}`} onClick={() => tap(i)}>
                  <circle r={26} fill="transparent" />
                  <circle className="dot-c" r={17} />
                  <text y={7}>{i + 1}</text>
                </g>
              ))}
            </svg>
          )}
          <RoundDots n={PICS.length} at={k} won={done} onStage />
          <div className="dots-count" aria-live="polite">{done ? (alive2 ? "It's a fish!" : `It's ${pic.en}!`) : at ? NUM_EN[at] : '1 → 10'}</div>
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(`num_${Math.min(at + 1, 10)}`)}>
        {done ? <><E>Wow! It's {pic.en}!</E> Bé nối giỏi quá!</>
          : bad >= 0 ? <>Chưa đúng thứ tự. Bé tìm số <E>{at + 1}</E> nhé!</>
            : <>Chạm vào các số <E>theo thứ tự từ 1 đến 10</E> và đọc to từng số nhé!</>}
      </Coach>
    </>
  )
}
