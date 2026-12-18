import { Animal, CHARS, type AnimalId } from '../characters'
import { TOUCH } from '../characters/kidParts'
import { ACTIONS } from '../content/topics/actions'
import { VERBS, VerbArt, VerbFigure, VerbStage } from '../characters/verbs'

const cell = { background: '#fff', borderRadius: 10, font: '11px sans-serif', textAlign: 'center' as const }
/** Dev contact sheet (#gallery): every animal frozen at several moments of its movement. */
export function Gallery() {
  if (location.hash === '#gallery-kid') return <KidGallery />
  if (location.hash === '#gallery-body') return <BodyGallery />
  if (location.hash.startsWith('#gallery-verbz-')) return <VerbZoom />
  if (location.hash.startsWith('#gallery-verb1-')) return <VerbOne />
  if (location.hash.startsWith('#gallery-verbs')) return <VerbGallery />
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
  const acts = ['swim', 'fly', 'idle', ...new Set(ACTIONS.map((a) => a.move!.action))] // swim and fly: the song moves
  const span: Record<string, number> = { sit: 3.4, stand: 3.4, swim: 1.5, handsUp: 3, handsDown: 3, turn: 2.8, toes: 3.2, stretch: 4.2, wake: 4.2, sleep: 3, jump: 1.25, stomp: 1.5 }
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

/** Dev contact sheet (#gallery-verbs[-name]): each action-word scene at 4 moments (one scene: 12 moments). */
function VerbGallery() {
  const one = /#gallery-verbs-(\w+)/.exec(location.hash)?.[1]
  const ids = one ? [one] : Object.keys(VERBS)
  const ts = one ? [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75] : [-1, 0.3, 0.9, 1.6]
  return (
    <div style={{ background: '#dff3ff', padding: 6, display: 'grid', gridTemplateColumns: `repeat(${one ? 4 : 8}, 1fr)`, gap: 4, height: '100vh', overflow: 'auto' }}>
      {ids.flatMap((id, n) => ts.map((t) => (
        <div key={id + t} style={cell}>
          <VerbStage id={id} kid={n % 2 ? 'boy' : 'girl'} still={t < 0 ? true : t} className="" />
          {id} {t < 0 ? 'poster' : t}
        </div>
      )))}
    </div>
  )
}
/** Dev close-up (#gallery-verbz-<id>[-<seconds>][-boy][?t0=<start>]): one scene's figure in its thumbnail box at 12 moments spread over the span. */
function VerbZoom() {
  const [, id, span = '3', who] = /#gallery-verbz-([a-zA-Z]+)(?:-([\d.]+))?(?:-(boy))?/.exec(location.hash) ?? []
  const def = VERBS[id]
  const t0 = +(/t0=([\d.]+)/.exec(location.hash)?.[1] ?? 0)
  if (!def) return <p>no scene "{id}"</p>
  return (
    <div style={{ background: '#dff3ff', padding: 6, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
      {Array.from({ length: 12 }, (_, i) => +(t0 + (+span * i) / 12).toFixed(3)).map((t) => (
        <div key={t} style={cell}>
          <svg viewBox={def.box} style={{ display: 'block', width: '100%', background: '#f4fbff' }}><VerbFigure id={id} kid={who ? 'boy' : 'girl'} still={t} /></svg>
          {id} {t}
        </div>
      ))}
    </div>
  )
}
/** Dev (#gallery-verb1-<id>[-boy]): the scene live on the full window (try it at phone size), its poster as small pictures on top. */
function VerbOne() {
  const [, id, who] = /#gallery-verb1-([a-zA-Z]+)(?:-(boy))?/.exec(location.hash) ?? []
  if (!VERBS[id]) return <p>no scene "{id}"</p>
  const kid = who ? 'boy' : 'girl'
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#dff3ff', padding: 14 }}>
      {/* the lesson's picture area on a phone is about 360 × 335 */}
      <div style={{ width: 'min(100%, 520px)', aspectRatio: '360 / 335', borderRadius: 24, overflow: 'hidden' }}><VerbStage id={id} kid={kid} className="stage" /></div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginTop: 12 }}>
        {[56, 84, 120].map((w) => <div key={w} style={{ ...cell, width: w, height: w, display: 'grid' }}><VerbArt id={id} kid={kid} still /></div>)}
      </div>
    </div>
  )
}
