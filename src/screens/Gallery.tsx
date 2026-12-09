import { Animal, CHARS, type AnimalId } from '../characters'
import { TOUCH } from '../characters/kidParts'
import { ACTIONS } from '../content/topics/actions'

const cell = { background: '#fff', borderRadius: 10, font: '11px sans-serif', textAlign: 'center' as const }
/** Dev contact sheet (#gallery): every animal frozen at several moments of its movement. */
export function Gallery() {
  if (location.hash === '#gallery-kid') return <KidGallery />
  if (location.hash === '#gallery-body') return <BodyGallery />
  const ids = (Object.keys(CHARS) as AnimalId[]).filter((i) => i !== 'boy' && i !== 'girl')
  return (
    <div style={{ background: '#dff3ff', padding: 12, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
      {ids.flatMap((id) => {
        const mv = CHARS[id].move
        const frames: [string, number][] = [['idle', 0.5], ['talk', 0.2], [mv, 0.25], [mv, 0.5], [mv, 0.75], [mv, 1.1]]
        return frames.map(([a, t], i) => (
          <div key={id + i} style={cell}>
            <Animal id={id} action={a} still={t} />
            {id} {a} {t}
          </div>
        ))
      })}
    </div>
  )
}

/** Dev contact sheet (#gallery-kid): each body action of the companion at 5 moments. */
function KidGallery() {
  const acts = ['idle', ...new Set(ACTIONS.map((a) => a.move!.action))]
  const span: Record<string, number> = { sit: 3.4, stand: 3.4, handsUp: 3, handsDown: 3, turn: 2.8, toes: 3.2, stretch: 4.2, wake: 4.2, sleep: 3, jump: 1.25, stomp: 1.5 }
  return (
    <div style={{ background: '#dff3ff', padding: 8, display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 4, height: '100vh', overflow: 'auto' }}>
      {acts.flatMap((a, n) => [0.12, 0.3, 0.5, 0.7, 0.9].map((f, i) => {
        const t = +(f * (span[a] ?? 1)).toFixed(2)
        return (
          <div key={a + i} style={cell}>
            <Animal id={n % 2 ? 'boy' : 'girl'} action={a} still={t} />
            {a} {t}
          </div>
        )
      }))}
    </div>
  )
}

/** Dev contact sheet (#gallery-body): "touch your …" and feelings. */
function BodyGallery() {
  const frames: [string, number][] = [
    ...Object.keys(TOUCH).map((p): [string, number] => [`touch:${p}`, 1]),
    ...['happy', 'sad', 'angry', 'scared', 'tired', 'hungry', 'surprised'].flatMap((m): [string, number][] => [[`feel:${m}`, 0.5], [`feel:${m}`, 1.2]]),
    ['idle', 0.5], ['show:teeth', 0.5],
  ]
  return (
    <div style={{ background: '#dff3ff', padding: 8, display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', gap: 4, height: '100vh', overflow: 'auto' }}>
      {frames.map(([a, t], i) => (
        <div key={i} style={cell}>
          <Animal id={i % 2 ? 'boy' : 'girl'} action={a} still={t} />
          {a} {t}
        </div>
      ))}
    </div>
  )
}

/** Source for the PWA icon (open with #icon, captured by the build helper). */
export function AppIcon() {
  return (
    <div id="app-icon" style={{ width: 512, height: 512, background: 'linear-gradient(#6fd0ff, #2b8fe8)', overflow: 'hidden', position: 'relative' }}>
      <div style={{ position: 'absolute', left: -150, top: 40, width: 812 }}>
        <Animal id="fox" action="idle" still={0.5} />
      </div>
    </div>
  )
}
