// Robot for the weather wheel: spin first (tap the wheel), wait until it lands, then answer (one deliberate mistake in round 1).
export default async ({ page, click, shot, sleep }) => {
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForSelector('.ww-wheel[data-spin]', { timeout: 30000 }); await sleep(300)
    if (r === 0) await shot('wheel-ready')
    await click('.ww-wheel[data-spin]')
    await page.waitForSelector('.ww-ans[data-correct]', { timeout: 30000 }); await sleep(350)
    if (r === 0) { await click('.ww-ans[data-wrong]'); await sleep(500); await shot('wheel-wrong') }
    await click('.ww-ans[data-correct]')
    if (r === 0) { await sleep(400); await shot('wheel-right') }
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length > k, r, { timeout: 30000 })
  }
}
