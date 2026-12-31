// Robot for "spyglass": drags the glass over the dark room with the mouse; lets go on a wrong thing once, then on the thing that was asked for (a plain tap on it works too).
export default async ({ page, sleep, shot, has }) => {
  const mid = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
  const carry = async (sel) => {
    const [lx, ly] = await mid('.spy-lens'), [x, y] = await mid(sel)
    await page.mouse.move(lx, ly); await page.mouse.down()
    await page.mouse.move((lx + x) / 2, (ly + y) / 2 + 30, { steps: 6 }); await page.mouse.move(x, y, { steps: 6 }); await sleep(120)
    return () => page.mouse.up()
  }
  let n = 0
  for (let guard = 0; guard < 200 && await has('.spy-card'); guard++) {
    if (await has('.spy-card:not(.won) .spy-dim .spy-thing[data-correct]')) {
      await sleep(450)
      if (n === 0) { await shot('spyglass-start'); const up = await carry('.spy-dim .spy-thing[data-wrong]'); await shot('spyglass-look'); await up(); await sleep(500); await shot('spyglass-wrong') }
      if (n % 2) { const [x, y] = await mid('.spy-dim .spy-thing[data-correct]'); await page.mouse.click(x, y) }
      else { const up = await carry('.spy-dim .spy-thing[data-correct]'); await up() }
      n++; await sleep(450); if (n === 1) await shot('spyglass-found')
      continue
    }
    await sleep(200)
  }
}
