/* One shared AudioContext for music and sound effects. Browsers only let it start after a touch. */
let ac: AudioContext | null = null
export function audioCtx() {
  try {
    ac ??= new AudioContext()
    return ac
  } catch {
    return null
  }
}
if (typeof window !== 'undefined') {
  const wake = () => { void audioCtx()?.resume() }
  window.addEventListener('pointerdown', wake, { passive: true })
  window.addEventListener('keydown', wake)
}
