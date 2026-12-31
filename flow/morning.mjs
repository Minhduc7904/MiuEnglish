// Robot for "morning": the friend asks for a thing: one wrong thing first, then the right one
// (dragged to the friend the first time, tapped after that), then the job with the finger (a rub, then taps).
import { play } from './germs.mjs'
export default (t) => {
  let dragged = false
  return play(t, {
    card: '.mo-card', zone: '.mo-zone', name: 'morning',
    extra: async (n) => {
      if (dragged || n === 0 || !(await t.has('.mo-card .cl-tool[data-correct]'))) return false
      dragged = true
      await t.drag('.cl-tool[data-correct]', '.mo-zone'); await t.sleep(300); await t.shot('morning-given')
      return true
    },
  })
}
