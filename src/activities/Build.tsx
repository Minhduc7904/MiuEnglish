import { useEffect, useMemo, useState } from 'react'
import { ROBOT_BOX, Robot, RobotPiece, robotAnim } from '../characters/props'
import { Coach, Icon, type Mood } from '../components/ui'
import { item } from '../content/islands'
import { ROBOT_PARTS, robotNeeds } from '../content/topics/body'
import { play, sfx, vi } from '../lib/audio'
import { Rig } from '../rig/Rig'
import { E, type StepProps, mark, reward, shuffle, useAlive, wait } from './shared'

/* Build a robot: Foxy names the body part it needs, the child picks the piece and it snaps on. */
const TRAY: Record<string, { box: string; piece: string; at: [number, number][] }> = {
  head: { box: '-54 -66 108 102', piece: 'head', at: [[0, 0]] },
  eyes: { box: '-34 -18 68 36', piece: 'eyes', at: [[0, 0]] },
  mouth: { box: '-26 -14 52 28', piece: 'mouth', at: [[0, 0]] },
  arms: { box: '-34 -14 68 66', piece: 'arm', at: [[-17, 0], [17, 0]] },
  hands: { box: '-30 -16 60 30', piece: 'hand', at: [[-15, -2], [15, -2]] },
  legs: { box: '-32 -6 64 52', piece: 'leg', at: [[-16, 0], [16, 0]] },
  feet: { box: '-42 -22 84 28', piece: 'foot', at: [[-20, 0], [20, 0]] },
}
export function Build({ onDone, miss }: StepProps) {
  const tray = useMemo(() => shuffle(ROBOT_PARTS), [])
  const [has, setHas] = useState<string[]>([])
  const [bad, setBad] = useState<string | null>(null)
  const [tries, setTries] = useState(0)
  const [act, setAct] = useState({ a: 'idle', k: 0 })
  const alive = useAlive()
  const need = ROBOT_PARTS[has.length]
  const done = !need
  useEffect(() => { play(vi('build'), 'robot_head') }, [])

  const tap = async (p: string) => {
    if (done || has.includes(p)) return
    if (p !== need) {
      setBad(p); setTries(tries + 1); sfx.bad(); miss()
      play(`part_${p}`, vi('wrong'), `robot_${need}`)
      return
    }
    const now = [...has, p]
    setHas(now); setBad(null); sfx.pop(); setTimeout(sfx.ok, 110)
    setAct((x) => ({ a: 'snap', k: x.k + 1 }))
    reward(item(`body_${p}`), tries === 0); setTries(0)
    const next = ROBOT_PARTS[now.length]
    if (next) { play(`part_${p}`, `robot_${next}`); return }
    await play(`part_${p}`)
    if (!alive.current) return
    sfx.win(); setAct((x) => ({ a: 'wave', k: x.k + 1 }))
    await play('e_robot')
    await wait(1800)
    if (alive.current) onDone()
  }
  const mood: Mood = done ? 'cheer' : bad ? 'oops' : 'idle'

  return (
    <>
      <div className="build">
        <div className="scene-card robot-card">
          <svg viewBox={ROBOT_BOX} className="robot" role="img" aria-label="Rô-bốt">
            <Rig animator={robotAnim} action={act.a} actionKey={act.k}><Robot has={has} next={need} /></Rig>
          </svg>
          <button type="button" className="prompt on-stage" onClick={() => play(done ? 'e_robot' : `robot_${need}`)}>
            <span className="say"><Icon name="speaker" size={28} /></span>
            <span>{done ? <b>Hello! I am a robot!</b> : <>The robot needs {/s$|feet/.test(need) ? '' : 'a '}<b>{need}</b>!</>}</span>
          </button>
          <div className="round-dots on-stage">{ROBOT_PARTS.map((p, i) => <i key={p} className={i < has.length ? 'ok' : i === has.length ? 'now' : ''} />)}</div>
        </div>
        <div className="parts-tray">
          {tray.map((p) => {
            const t = TRAY[p], used = has.includes(p)
            return (
              <button key={p} type="button" {...mark(p === need)} className={`piece ${used ? 'used' : ''} ${bad === p ? 'wrong' : ''}`} disabled={used} onClick={() => tap(p)} aria-label={used ? p : 'Một bộ phận của rô-bốt'}>
                <svg viewBox={t.box} aria-hidden>{t.at.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><RobotPiece part={t.piece} /></g>)}</svg>
                {(used || bad === p) && <span className="tag">{p}</span>}
              </button>
            )
          })}
        </div>
      </div>
      <Coach mood={mood} onTap={() => play(done ? 'e_robot' : `robot_${need}`)}>
        {done ? <><E>Hello! I am a robot!</E> Bé lắp xong rô-bốt rồi!</>
          : bad ? <>Đó là <E>{bad}</E>. Rô-bốt đang cần <E>{need}</E> cơ!</>
            : <><E>{robotNeeds(need)}</E> Bé chọn đúng bộ phận để lắp cho rô-bốt nhé.</>}
      </Coach>
    </>
  )
}
