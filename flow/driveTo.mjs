// Robot for "driveTo": pick a wrong ride once, then the right one; round 1 taps a wrong place first (the ride comes back); then the mouse drags the ride along the right road.
export default async ({ page, click, sleep, shot }) => {
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForSelector('.dr-card.ph-pick .dr-ride[data-correct]', { timeout: 30000 }); await sleep(300)
    if (r === 0) { await shot('drive-pick'); await click('.dr-ride[data-wrong]'); await sleep(450); await shot('drive-pick-wrong') }
    await click('.dr-ride[data-correct]')
    await page.waitForSelector('.dr-card.ph-drive .dr-line[data-correct]', { timeout: 30000 }); await sleep(350)
    const goal = +(await page.locator('.dr-line[data-correct]').getAttribute('data-road'))
    if (r === 0) {
      await shot('drive-ready')
      await click(`.dr-place[data-place="${(goal + 1) % 4}"]`); await sleep(420); await shot('drive-wrong-place'); await sleep(1300)
    }
    const pts = await page.evaluate(() => {
      const p = document.querySelector('.dr-line[data-correct]'), L = p.getTotalLength(), m = p.getScreenCTM()
      return Array.from({ length: 25 }, (_, i) => { const q = p.getPointAtLength((L * i) / 24); return [q.x * m.a + q.y * m.c + m.e, q.x * m.b + q.y * m.d + m.f] })
    })
    if (r === 1) await click(`.dr-place[data-place="${goal}"]`) // a tap on the place drives there too
    else {
      await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down()
      for (let i = 1; i < pts.length; i++) { await page.mouse.move(pts[i][0], pts[i][1], { steps: 2 }); if (r === 0 && i === 13) await shot('drive-mid') }
      await page.mouse.up()
    }
    await page.waitForSelector('.dr-card.ph-won', { timeout: 15000 }); await sleep(250)
    if (r === 0) await shot('drive-won')
    await page.waitForFunction(() => !document.querySelector('.dr-card.ph-won'), null, { timeout: 30000 })
  }
}
