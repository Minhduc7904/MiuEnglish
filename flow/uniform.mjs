// Robot for "uniform" (dress for work): round 1 drags a wrong thing onto the person first; then the hat and the tool go on (drag, and one tap).
export default async ({ page, click, drag, sleep, shot }) => {
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && document.querySelectorAll('.un-thing[data-correct]').length === 2, r, { timeout: 30000 })
    await sleep(350)
    if (r === 0) { await shot('uniform-ask'); await drag('.un-thing[data-wrong]', '.un-stage', 0.5, 0.7); await sleep(500); await shot('uniform-wrong') }
    await drag('.un-thing[data-correct]', '.un-stage', 0.5, 0.7); await sleep(350)
    if (r === 0) await shot('uniform-half')
    if (r === 1) await click('.un-thing[data-correct]'); else await drag('.un-thing[data-correct]', '.un-stage', 0.5, 0.7)
    await sleep(400)
    if (r === 0) await shot('uniform-done')
  }
}
