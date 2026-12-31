// Robot for "claw": slides the claw over a wrong sweet and grabs it once, then every round taps the right place and presses the big button.
export default async ({ page, click, sleep, shot }) => {
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && document.querySelector('.claw-go[data-correct]') && document.querySelector('.claw-sweet[data-correct]'), r, { timeout: 30000 }); await sleep(300)
    if (r === 0) {
      await shot('claw-aim')
      const g = await page.locator('.claw-glass').boundingBox(), w = await page.locator('.claw-sweet[data-wrong]').first().boundingBox()
      await page.mouse.move(g.x + g.width * 0.6, g.y + g.height * 0.4); await page.mouse.down()
      await page.mouse.move(w.x + w.width / 2, g.y + g.height * 0.45, { steps: 8 }); await page.mouse.up(); await sleep(150)
      await click('.claw-go'); await sleep(160); await shot('claw-down'); await sleep(150); await shot('claw-wrong')
      await page.waitForSelector('.claw-go[data-correct]', { timeout: 20000 }); await sleep(200)
    }
    await click('.claw-sweet[data-correct]'); await sleep(200)
    await click('.claw-go')
    if (r === 0) { await sleep(260); await shot('claw-carry') }
  }
}
