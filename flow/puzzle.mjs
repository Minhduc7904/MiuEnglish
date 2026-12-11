// Robot for the 2 × 2 puzzle: reads the dev marks (data-tile-home = where a piece belongs, data-tile-at = where it lies)
// and swaps pieces home one slot at a time.
export default async ({ page, shot, sleep }) => {
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && document.querySelectorAll('.pz-board.play .pz-tile').length === 4, r, { timeout: 40000 })
    await sleep(350)
    if (r === 0) await shot('puzzle-mixed')
    for (let slot = 0; slot < 4; slot++) {
      const piece = page.locator(`.pz-tile[data-tile-home="${slot}"]`)
      if (!(await piece.count()) || (await piece.getAttribute('data-tile-at')) === String(slot)) continue
      await piece.click({ force: true }); await sleep(150)
      await page.locator(`.pz-tile[data-tile-at="${slot}"]`).click({ force: true }); await sleep(350)
    }
    if (r === 0) { await page.waitForSelector('.pz-board.live', { timeout: 10000 }); await sleep(250); await shot('puzzle-alive') }
  }
  await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k || !document.querySelector('.pz-board'), rounds, { timeout: 40000 }).catch(() => {})
}
