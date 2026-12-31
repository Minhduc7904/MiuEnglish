// Robot for "decorate": one wrong cake and one wrong topping, then the right cake on the stand (drag or tap), cream by holding the bag
// (or a few short presses), and the two toppings that are asked for.
export default async ({ page, click, drag, sleep, shot, has }) => {
  let n = 0, missBase = false, missTop = false, creamShot = false
  for (let guard = 0; guard < 500 && await has('.deco-card'); guard++) {
    if (await has('.deco-base[data-correct]')) {
      if (!missBase) { missBase = true; await shot('decorate-pick'); await click('.deco-base[data-wrong]'); await sleep(450); await shot('decorate-pick-wrong') }
      if (n % 2) await click('.deco-base[data-correct]'); else await drag('.deco-base[data-correct]', '.deco-stand')
      n++; await sleep(350); continue
    }
    if (await has('.deco-bag[data-correct]')) {
      const b = await page.locator('.deco-bag').boundingBox()
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await sleep(n % 2 ? 250 : 60)
      if (!creamShot) { creamShot = true; await shot('decorate-cream') }
      await sleep(n % 2 ? 500 : 0); await page.mouse.up(); await sleep(120); continue
    }
    if (await has('.deco-top[data-correct]')) {
      if (!missTop) { missTop = true; await shot('decorate-top'); await drag('.deco-top[data-wrong]', '.deco-stand'); await sleep(450); await shot('decorate-top-wrong') }
      if (n % 3 === 1) await click('.deco-top[data-correct]'); else await drag('.deco-top[data-correct]', '.deco-stand')
      n++; await sleep(350)
      if (n === 3) await shot('decorate-on')
      continue
    }
    if (n === 3 && await has('.deco-card.ph-give')) { n += 0.5; await shot('decorate-give') }
    await sleep(150)
  }
}
