// Robot for "petBath": one wrong thing first; then the right thing for every word, used on the pet
// (a real rub the first time, a real press-and-hold for the shower of the first pet, taps after that).
import { play } from './germs.mjs'
export default (t) => {
  let held = false
  return play(t, {
    card: '.pb-card', zone: '.pb-zone', name: 'petbath',
    extra: async () => {
      if (held || !(await t.has('.pb-zone.tool-shower[data-correct]'))) return false
      held = true
      const b = await t.page.locator('.pb-zone').first().boundingBox()
      await t.page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.45); await t.page.mouse.down()
      await t.sleep(160); await t.shot('petbath-hold'); await t.sleep(500)
      await t.page.mouse.up()
      return true
    },
  })
}
