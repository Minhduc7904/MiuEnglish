// Robot for "shop": for every customer, hand over a wrong thing once (first customer), then what it asked for (one or two things), then put the coins in the jar.
export default async ({ page, click, drag, sleep, shot }) => {
  const rounds = await page.locator('.round-dots i').count()
  const t0 = Date.now()
  for (let r = 0; r < rounds; r++) {
    await page.waitForSelector('.shop-card.ph-ask .good[data-correct]', { timeout: 40000 }); await sleep(250)
    if (r === 0) { console.log(`  first customer asks after ${Date.now() - t0} ms`); await shot('shop-ask'); if (await page.locator('.good[data-wrong]').count()) { await drag('.good[data-wrong]', '.shop-stage', 0.3, 0.55); await sleep(600) } }
    for (let k = 0; k < 4 && !(await page.locator('.shop-coin').count()); k++) {
      await page.waitForSelector('.shop-card.ph-ask .good[data-correct], .shop-coin', { timeout: 30000 })
      if (await page.locator('.shop-coin').count()) break
      if (r === 1) await click('.good[data-correct]') // a tap works too
      else await drag('.good[data-correct]', '.shop-stage', 0.3, 0.55)
      await sleep(500)
      if (r === 0 && k === 0) await shot('shop-given')
      await page.waitForSelector('.shop-card.ph-ask, .shop-card.ph-pay', { timeout: 30000 })
    }
    await page.waitForSelector('.shop-coin', { timeout: 30000 }); await sleep(450)
    if (r === 0) await shot('shop-pay')
    const coins = await page.locator('.shop-coin').count()
    for (let c = 0; c < coins; c++) {
      if (r === 0 && c === 0) await drag('.shop-coin:not([data-in])', '.shop-jar')
      else await click('.shop-coin:not([data-in])')
      await sleep(300)
    }
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length > k || !document.querySelector('.shop-card'), r, { timeout: 40000 })
  }
  console.log(`  shop shift: ${Date.now() - t0} ms for ${rounds} customers`)
}
