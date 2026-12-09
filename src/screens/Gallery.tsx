import { Animal, CHARS, type AnimalId } from '../characters'

/** Dev contact sheet (open with #gallery): every character, frozen at several moments of its movement. */
export function Gallery() {
  const ids = Object.keys(CHARS) as AnimalId[]
  return (
    <div style={{ background: '#dff3ff', padding: 12, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
      {ids.flatMap((id) => {
        const mv = CHARS[id].move
        const frames: [string, number][] = [['idle', 0.5], ['talk', 0.2], [mv, 0.25], [mv, 0.5], [mv, 0.75], [mv, 1.1]]
        return frames.map(([a, t], i) => (
          <div key={id + i} style={{ background: '#fff', borderRadius: 10, font: '11px sans-serif', textAlign: 'center' }}>
            <Animal id={id} action={a} still={t} />
            {id} {a} {t}
          </div>
        ))
      })}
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
