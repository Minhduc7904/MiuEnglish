// Robot for "garden": seeds in the holes (drag, then taps), hold the watering can, then pull up what each friend asks for (one wrong pull first).
export default async ({ page, click, drag, sleep, shot, has }) => {
  const pullUp = async (sel) => {
    const a = await page.locator(sel).first().boundingBox()
    await page.mouse.move(a.x + a.width / 2, a.y + a.height * 0.6); await page.mouse.down()
    await page.mouse.move(a.x + a.width / 2, a.y + a.height * 0.6 - 90, { steps: 6 }); await sleep(60); await page.mouse.up()
  }
  await page.waitForSelector('.mk-garden-card.ph-seed .mk-seed'); await sleep(300); await shot('garden-seed')
  await drag('.mk-seed', '.mk-bed[data-correct]'); await sleep(300)
  await click('.mk-bed[data-correct]'); await sleep(200)
  while (await has('.mk-garden-card.ph-seed')) { await click('.mk-seed'); await sleep(200) }
  await page.waitForSelector('.mk-can'); await sleep(200)
  const c = await page.locator('.mk-can').boundingBox()
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await page.mouse.down(); await sleep(150); await shot('garden-water'); await page.mouse.up() // let go too early once
  await sleep(150); await page.mouse.down()
  await page.waitForSelector('.mk-garden-card.ph-pull', { timeout: 20000 }); await page.mouse.up()
  let n = 0
  for (let guard = 0; guard < 300 && await has('.mk-garden-card'); guard++) {
    if (!(await has('.mk-garden-card.ph-pull .mk-bed[data-correct]'))) { await sleep(200); continue }
    await sleep(600)
    if (n === 0) { await shot('garden-ask'); await click('.mk-bed[data-correct]'); await sleep(200); await pullUp('.mk-bed[data-wrong]'); await sleep(500); await shot('garden-wrong') }
    await pullUp('.mk-bed[data-correct]')
    n++; await sleep(350)
    if (n === 1) await shot('garden-got')
  }
}
