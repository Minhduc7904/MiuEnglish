// Robot for "bakeCake": one wrong tool, then for every call the right tool and its gesture: real circles, sweeps and pats for the
// first three, the tray dragged into the oven for the last (a second pass with taps finishes whatever a gesture left over).
export default async ({ page, click, drag, sleep, shot, has }) => {
  let missed = false, n = 0
  for (let guard = 0; guard < 500 && await has('.bake-card:not(.ph-done)'); guard++) {
    if (await has('.bake-tool[data-correct]')) {
      if (!missed) { missed = true; await shot('bake-pick'); await click('.bake-tool[data-wrong]'); await sleep(450); await shot('bake-wrong') }
      await click('.bake-tool[data-correct]'); await sleep(350); continue
    }
    if (await has('.bake-work[data-correct]')) {
      const kind = (await page.locator('.bake-card').getAttribute('class')).match(/do-(\w+)/)[1]
      const b = await page.locator('.bake-work').boundingBox()
      const cx = b.x + b.width / 2, cy = b.y + b.height * 0.6
      await shot(`bake-${kind}-0`)
      if (n++ % 2) { for (let k = 0; k < 2; k++) { await page.mouse.click(cx + k * 12, cy); await sleep(140) } await shot(`bake-${kind}-tap`); continue } // taps
      if (kind === 'mix') {
        await page.mouse.move(cx + 50, cy); await page.mouse.down()
        for (let i = 1; i <= 34 && await has('.bake-work[data-correct]'); i++) { await page.mouse.move(cx + 50 * Math.cos(i * 0.4), cy + 50 * Math.sin(i * 0.4)); if (i === 12) await shot('bake-mix-1') }
        await page.mouse.up()
      } else if (kind === 'roll') {
        await page.mouse.move(cx - 70, cy); await page.mouse.down()
        for (let i = 0; i < 8 && await has('.bake-work[data-correct]'); i++) { await page.mouse.move(cx + (i % 2 ? -70 : 70), cy, { steps: 5 }); if (i === 2) await shot('bake-roll-1') }
        await page.mouse.up()
      } else {
        for (let i = 0; i < 5 && await has('.bake-work[data-correct]'); i++) { await page.mouse.click(cx + (i - 2) * 22, cy + (i % 2) * 14); await sleep(120); if (i === 2) await shot('bake-pat-1') }
      }
      await sleep(200); continue
    }
    if (await has('.bake-tray[data-correct]')) { await sleep(300); await shot('bake-tray'); await drag('.bake-tray', '.bake-oven'); await sleep(200); await shot('bake-oven'); continue }
    await sleep(150)
  }
  await sleep(400); await shot('bake-done')
}
