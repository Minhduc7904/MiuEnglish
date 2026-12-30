// Robot for "waiter": wait for the orders, bring one wrong dish once, then every dish to the friend who asked for it.
export default async ({ page, click, drag, sleep, shot }) => {
  const tables = await page.locator('.round-dots i').count()
  for (let r = 0; r < tables; r++) {
    await page.waitForSelector('.waiter-card.ph-serve', { timeout: 60000 }); await sleep(400)
    if (r === 0) {
      await shot('waiter-serve')
      const first = page.locator('.feed-food[data-to]').first()
      const to = Number(await first.getAttribute('data-to'))
      await drag('.feed-food[data-correct]', `[data-seat="${(to + 1) % 3}"]`); await sleep(900) // the wrong friend
    }
    for (let k = 0; k < 3; k++) {
      const dish = page.locator('.feed-food[data-correct]').first()
      const id = await dish.getAttribute('data-dish'), to = await dish.getAttribute('data-to')
      if (k === 1) { await click(`[data-dish="${id}"]`); await sleep(200); await click(`[data-seat="${to}"]`) } // tap, then tap
      else await drag(`[data-dish="${id}"]`, `[data-seat="${to}"]`)
      await page.waitForFunction((n) => document.querySelectorAll('.waiter-seat.fed').length >= n || document.querySelector('.waiter-card.ph-order'), k + 1, { timeout: 20000 }); await sleep(500)
    }
    if (r === 0) await shot('waiter-full')
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length > k || !document.querySelector('.waiter-card'), r, { timeout: 40000 })
  }
}
