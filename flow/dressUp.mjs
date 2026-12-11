// Robot for dress-up: each round tap a wrong garment once (round 1 only), then the right one; the kid ends up dressed.
export default async ({ page, click, shot, sleep }) => {
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && !document.querySelector('.du-opt.right'), r, { timeout: 30000 })
    await sleep(400)
    if (r === 0) { await click('.du-opt[data-wrong]'); await sleep(500); await shot('dress-wrong') }
    await click('.du-opt[data-correct]')
    if (r === 0 || r === rounds - 1) { await sleep(450); await shot(`dress-right${r}`) }
  }
}
