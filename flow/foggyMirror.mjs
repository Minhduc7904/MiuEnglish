// Robot for "foggyMirror": wipe the fog off the glass (a real zigzag rub in the first round, taps on a grid after that),
// then pick the word: one wrong word first.
export default async ({ page, sleep, shot, has }) => {
  let round = 0, missed = false
  const soft = (sel) => page.locator(sel).first().click({ force: true, timeout: 3000 }).catch(() => {})
  for (let guard = 0; guard < 600 && await has('.fm-card'); guard++) {
    if (await has('.fm-fog[data-correct]')) {
      const b = await page.locator('.fm-fog').boundingBox()
      if (round === 0) {
        await shot('foggy-fog')
        await page.mouse.move(b.x + b.width * 0.15, b.y + b.height * 0.2); await page.mouse.down()
        for (const [k, fy] of [0.2, 0.42, 0.64, 0.86].entries()) {
          await page.mouse.move(b.x + b.width * (k % 2 ? 0.15 : 0.85), b.y + b.height * fy, { steps: 8 })
          if (k === 1) await shot('foggy-rub')
          await page.mouse.move(b.x + b.width * (k % 2 ? 0.15 : 0.85), b.y + b.height * Math.min(0.9, fy + 0.22), { steps: 3 })
        }
        await page.mouse.up()
      } else {
        for (const fy of [0.2, 0.5, 0.8]) for (const fx of [0.2, 0.5, 0.8]) { if (await has('.fm-fog[data-correct]')) { await page.mouse.click(b.x + b.width * fx, b.y + b.height * fy); await sleep(60) } }
      }
      round++; await sleep(300); continue
    }
    if (await has('.rp-pick[data-correct]')) {
      if (!missed) { await shot('foggy-words'); await soft('.rp-pick[data-wrong]'); missed = true; await sleep(450); await shot('foggy-miss') }
      await soft('.rp-pick[data-correct]'); await sleep(400); continue
    }
    await sleep(200)
  }
}
