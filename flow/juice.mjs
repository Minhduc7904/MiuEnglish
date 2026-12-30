// Robot for "juice": one wrong fruit first, then the fruit the friend wants goes in the blender, then the big button.
export default async ({ page, click, drag, sleep, shot, has }) => {
  let n = 0
  for (let guard = 0; guard < 300 && await has('.juice-card'); guard++) {
    if (await has('.juice-card.ph-ask .good[data-correct]')) {
      if (n === 0) { await shot('juice-ask'); if (await has('.good[data-wrong]')) { await drag('.good[data-wrong]', '.juice-blender'); await sleep(500) } }
      if (n % 2) await click('.good[data-correct]'); else await drag('.good[data-correct]', '.juice-blender')
      n++; await sleep(450); continue
    }
    if (await has('.juice-go[data-correct]')) { if (n < 3) await shot('juice-ready'); await click('.juice-go'); await sleep(900); if (n < 3) await shot('juice-whirl'); continue }
    await sleep(250)
  }
}
