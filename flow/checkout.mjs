// Robot for "checkout": every thing over the scanner (drag across, drop on it, or tap), then one wrong thing, then what each customer asks for goes in the bag.
export default async ({ page, click, drag, sleep, shot, has }) => {
  let s = 0, n = 0
  for (let guard = 0; guard < 300 && await has('.mk-till-card'); guard++) {
    if (await has('.mk-till-card.ph-scan .mk-good[data-correct]')) {
      if (s === 0) { // carry it across the glass and let go below it again
        const a = await page.locator('.mk-good[data-correct]').first().boundingBox(), g = await page.locator('.mk-glass').boundingBox()
        await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down()
        await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2, { steps: 8 }); await sleep(120); await shot('checkout-scan')
        await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2, { steps: 6 }); await page.mouse.up()
      } else if (s === 1) await click('.mk-good[data-correct]')
      else await drag('.mk-good[data-correct]', '.mk-glass')
      s++; await sleep(350); continue
    }
    if (await has('.mk-till-card.ph-ask .mk-good[data-correct]')) {
      await sleep(250)
      if (n === 0) { await shot('checkout-ask'); await drag('.mk-good[data-wrong]', '.mk-bag'); await sleep(500); await shot('checkout-wrong') }
      if (n % 2) await click('.mk-good[data-correct]'); else await drag('.mk-good[data-correct]', '.mk-bag')
      n++; await sleep(350)
      if (n === 1) await shot('checkout-bag')
      continue
    }
    await sleep(200)
  }
}
