// Robot for "blowBubbles": blow the bubbles (the first one with a real press and hold, the others with a tap),
// then pop the bubble that is called: one wrong bubble first.
export default async ({ page, sleep, shot, has }) => {
  let blown = 0, missed = false
  const soft = (sel) => page.locator(sel).first().click({ force: true, timeout: 3000 }).catch(() => {})
  for (let guard = 0; guard < 600 && await has('.bb-card'); guard++) {
    if (await has('.bb-wand[data-correct]')) {
      if (blown === 0) {
        const b = await page.locator('.bb-wand').boundingBox()
        await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.35); await page.mouse.down()
        await sleep(200); await shot('blow-grow'); await sleep(250)
        await page.mouse.up()
      } else await soft('.bb-wand')
      blown++; await sleep(220); continue
    }
    if (await has('.bb-bubble[data-correct]')) {
      await sleep(250)
      if (!missed) { await shot('blow-pop'); await soft('.bb-bubble[data-wrong]'); missed = true; await sleep(450); await shot('blow-miss') }
      await soft('.bb-bubble[data-correct]'); await sleep(350); continue
    }
    await sleep(200)
  }
}
