// Robot for the "catch" game: things fall and the basket follows the pointer, so the robot keeps the mouse under
// the lowest falling thing of the named kind until the round is won.
export default async ({ page, shot, sleep }) => {
  const rounds = await page.locator('.round-dots i').count()
  for (let r = 0; r < rounds; r++) {
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && !document.querySelector('.cat-won') && document.querySelector('.cat-fall[data-correct]'), r, { timeout: 40000 })
    for (let i = 0; i < 1500; i++) {
      const at = await page.evaluate((k) => {
        if (document.querySelector('.cat-won') || document.querySelectorAll('.round-dots .ok').length > k || !document.querySelector('.cat-basket')) return 'won'
        const b = document.querySelector('.cat-basket').getBoundingClientRect()
        const c = [...document.querySelectorAll('.cat-fall[data-correct]')].map((e) => e.getBoundingClientRect()).filter((q) => q.bottom < b.bottom - 20 && q.bottom > 0).sort((p, q) => q.top - p.top)[0]
        return c ? { x: c.left + c.width / 2, y: b.top + b.height / 2 } : null
      }, r)
      if (at === 'won') break
      if (at) await page.mouse.move(at.x, at.y)
      await sleep(50)
      if (r === 0 && i === 40) await shot('catch-mid')
    }
    if (r === 0) await shot('catch-won')
  }
  await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k || !document.querySelector('.round-dots'), rounds, { timeout: 40000 }).catch(() => {})
}
