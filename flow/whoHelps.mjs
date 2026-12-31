// Robot for "whoHelps": tap a wrong helper once, then the right one; then help: hold the button down (fire, plane) or drag the thing into the scene (a tap every other time).
export default async ({ page, click, drag, sleep, shot, has }) => {
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForSelector('.wh-card.ph-ask .wh-who[data-correct]', { timeout: 30000 }); await sleep(300)
    if (r === 0) { await shot('who-ask'); await click('.wh-who[data-wrong]'); await sleep(500); await shot('who-wrong') }
    await click('.wh-who[data-correct]')
    await page.waitForSelector('.wh-card.ph-help .wh-tool[data-correct]', { timeout: 30000 }); await sleep(350)
    if (r === 0) await shot('who-help')
    if (await has('.wh-tool[data-hold]')) {
      const b = await page.locator('.wh-tool').boundingBox()
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down()
      await sleep(500); await shot(`who-hold${r}`)
      await page.waitForSelector('.wh-card.ph-won', { timeout: 15000 })
      await page.mouse.up()
    } else if (r % 2) await click('.wh-tool')
    else await drag('.wh-tool', '.wh-stage', 0.62, 0.6)
    await page.waitForSelector('.wh-card.ph-won', { timeout: 15000 }); await sleep(300)
    if (r < 2) await shot(`who-won${r}`)
    await page.waitForFunction(() => !document.querySelector(".wh-card.ph-won"), null, { timeout: 30000 })
  }
}
