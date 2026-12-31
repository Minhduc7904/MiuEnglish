// Robot for "germs" (wash the germs): one wrong picture first; then for every word the right picture and its job:
// the tap handle, two presses on the soap pump, a real rub over the hands (later rounds: taps), the tap again.
export const rub = async (page, sel, laps = 4, mid) => {
  const b = await page.locator(sel).first().boundingBox()
  if (!b) return
  const y = b.y + b.height / 2
  await page.mouse.move(b.x + b.width * 0.25, y); await page.mouse.down()
  for (let i = 0; i < laps; i++) {
    await page.mouse.move(b.x + b.width * 0.8, y - 18, { steps: 6 }); await page.mouse.move(b.x + b.width * 0.2, y + 18, { steps: 6 })
    if (i === 0 && mid) await mid()
  }
  await page.mouse.up()
}
// what the five games of the clean island have in common: pick (one miss first), then work on the zone
export const play = async ({ page, click, sleep, shot, has }, { card, zone, name, extra }) => {
  let missed = false, rubbed = false, n = 0
  const soft = (sel) => page.locator(sel).first().click({ force: true, timeout: 3000 }).catch(() => {})
  for (let guard = 0; guard < 600 && await has(card); guard++) {
    if (extra && await extra(n)) continue
    if (await has(`${card} .cl-tool[data-correct]`)) {
      if (!missed) { await shot(`${name}-pick`); await soft('.cl-tool[data-wrong]'); missed = true; await sleep(450); await shot(`${name}-miss`) }
      await soft('.cl-tool[data-correct]'); n++; await sleep(300); continue
    }
    if (await has(`${zone}[data-correct]`)) {
      if (!rubbed) { rubbed = true; await rub(page, zone, 4, () => shot(`${name}-rub`)) } else await soft(zone)
      await sleep(140); continue
    }
    await sleep(200)
  }
}
export default (t) => play(t, {
  card: '.germs-card', zone: '.cl-zone', name: 'germs',
  extra: async (n) => {
    for (const sel of ['.germs-handle[data-correct]', '.germs-pump[data-correct]']) {
      if (await t.has(sel)) { await t.page.locator(sel).first().click({ force: true, timeout: 3000 }).catch(() => {}); await t.sleep(260); if (n === 1) await t.shot('germs-water'); return true }
    }
    return false
  },
})
