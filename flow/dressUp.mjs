// Robot for dress-up: each round drag a wrong garment onto the kid once (round 1 only), then the right one.
export default async ({ page, shot, sleep, drag }) => {
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && !document.querySelector('.du-opt.right'), r, { timeout: 30000 })
    await sleep(400)
    if (r === 0) { await drag('.du-opt[data-wrong]', '.du-kid'); await sleep(500); await shot('dress-wrong') }
    await drag('.du-opt[data-correct]', '.du-kid')
    if (r === 0 || r === rounds - 1) { await sleep(450); await shot(`dress-right${r}`) }
  }
}
