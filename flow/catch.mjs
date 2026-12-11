// Robot for the "catch" game: things fall, so clicks are dispatched (as flow.mjs does for balloons).
// Each round: one deliberate wrong tap in round 0, then three catches of the named kind.
export default async ({ page, shot, sleep, has }) => {
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click')
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && !document.querySelector('.cat-won') && document.querySelector('.cat-fall[data-correct]'), r, { timeout: 40000 })
    await sleep(400)
    if (r === 0 && await has('.cat-fall[data-wrong]')) { await hit('.cat-fall[data-wrong]'); await sleep(500); await shot('catch-wrong') }
    for (let c = 0; c < 3; c++) {
      await page.waitForSelector('.cat-fall[data-correct]', { state: 'attached', timeout: 20000 })
      await hit('.cat-fall[data-correct]'); await sleep(300)
    }
    if (r === 0) await shot('catch-won')
  }
  await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k || !document.querySelector('.round-dots'), rounds, { timeout: 40000 }).catch(() => {})
}
