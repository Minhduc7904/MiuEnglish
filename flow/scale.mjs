// Robot for "scale": one wrong fruit, the right fruit the right number of times (data-left on the stage), once one too many and off again.
export default async ({ page, click, drag, sleep, shot, has }) => {
  const left = async () => Number(await page.locator('.mk-scale-stage').getAttribute('data-left').catch(() => 0))
  let r = 0
  for (let guard = 0; guard < 300 && await has('.mk-scale-card'); guard++) {
    if (await has('.mk-scale-card.won') || !(await has('.good[data-correct]'))) { await sleep(200); continue }
    await sleep(250)
    if (r === 0) { await shot('scale-ask'); await drag('.good[data-wrong]', '.mk-pan.r'); await sleep(500) }
    const need = await left()
    for (let k = 0; k < need; k++) { if (k % 2) await click('.good[data-correct]'); else await drag('.good[data-correct]', '.mk-pan.r'); await sleep(260) }
    if (r === 0) await shot('scale-level')
    if (r === 1) { await drag('.good[data-correct]', '.mk-pan.r'); await sleep(500); await shot('scale-many'); await click('.mk-on'); await sleep(200) }
    r++
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length >= k || !document.querySelector('.mk-scale-card'), r, { timeout: 20000 })
    await sleep(300)
  }
}
