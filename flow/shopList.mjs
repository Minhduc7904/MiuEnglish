// Robot for "shopList": one wrong thing first; for every thing on the list, roll the cart to its shelf (arrow, or push the cart), then put it in the cart.
export default async ({ page, click, drag, sleep, shot, has }) => {
  let n = 0, pushed = false
  for (let guard = 0; guard < 300 && await has('.mk-shop-card'); guard++) {
    if (!(await has('.mk-shop-card.ph-ask'))) { await sleep(200); continue }
    if (await has('.mk-roll[data-correct]')) {
      if (!pushed) { // push the cart itself once
        const right = await has('.mk-roll.r[data-correct]'), c = await page.locator('.mk-cart').boundingBox()
        await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await page.mouse.down()
        await page.mouse.move(c.x + c.width / 2 + (right ? 60 : -60), c.y + c.height / 2, { steps: 6 }); await page.mouse.up(); pushed = true
      } else await click('.mk-roll[data-correct]')
      await sleep(500); continue
    }
    if (!(await has('.mk-good[data-correct]'))) { await sleep(200); continue }
    await sleep(250)
    if (n === 0) { await shot('shoplist-ask'); await drag('.mk-good[data-wrong]', '.mk-cart'); await sleep(500); await shot('shoplist-wrong') }
    if (n % 2) await click('.mk-good[data-correct]'); else await drag('.mk-good[data-correct]', '.mk-cart')
    n++; await sleep(350)
    if (n === 2) await shot('shoplist-check')
  }
}
