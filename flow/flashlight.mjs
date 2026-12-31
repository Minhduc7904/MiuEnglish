// Robot for "flashlight": sweeps the light across the dark room like a finger, taps one wrong sweet, then the right one in every round.
export default async ({ page, click, sleep, shot }) => {
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && document.querySelector('.fl-sweet[data-correct]'), r, { timeout: 30000 }); await sleep(300)
    if (r === 0) {
      await shot('flashlight-dark')
      const b = await page.locator('.fl-room').boundingBox()
      await page.mouse.move(b.x + b.width * 0.2, b.y + b.height * 0.5); await page.mouse.down()
      await page.mouse.move(b.x + b.width * 0.75, b.y + b.height * 0.8, { steps: 10 }); await shot('flashlight-sweep'); await page.mouse.up() // lifting after a sweep picks nothing
      await click('.fl-sweet[data-wrong]'); await sleep(500); await shot('flashlight-wrong')
    }
    await click('.fl-sweet[data-correct]'); await sleep(250)
    if (r === 0) await shot('flashlight-right')
  }
}
