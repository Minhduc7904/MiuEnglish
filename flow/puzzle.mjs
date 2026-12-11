// Robot for the 2 × 2 puzzle: drags each loose piece (data-home) from the tray onto its slot (data-slot) on the board,
// after one deliberate drop on a wrong slot.
export default async ({ page, shot, sleep, drag }) => {
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && document.querySelectorAll('.pz-loose').length === 4, r, { timeout: 40000 })
    await sleep(500)
    if (r === 0) { await shot('puzzle-mixed'); await drag('.pz-loose[data-home="0"]', '.pz-tile[data-slot="3"]'); await sleep(500) }
    for (let k = 0; k < 4; k++) { await drag(`.pz-loose[data-home="${k}"]`, `.pz-tile[data-slot="${k}"]`); await sleep(300); if (r === 0 && k === 1) await shot('puzzle-half') }
    if (r === 0) { await page.waitForSelector('.pz-board.live', { timeout: 10000 }); await sleep(250); await shot('puzzle-alive') }
  }
  await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k || !document.querySelector('.pz-board'), rounds, { timeout: 40000 }).catch(() => {})
}
