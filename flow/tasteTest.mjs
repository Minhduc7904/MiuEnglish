// Robot for "tasteTest": a wrong food once, then the food the friend wants goes to the tongue; then a wrong place once, then the place the voice names.
export default async ({ page, click, drag, sleep, shot, has }) => {
  let n = 0, m = 0
  for (let guard = 0; guard < 300 && await has('.tt-card'); guard++) {
    if (await has('.tt-card.ph-taste .tt-food[data-correct]')) {
      await sleep(400)
      if (n === 0) { await shot('tastetest-ask'); await drag('.tt-food[data-wrong] .tt-grab', '.sense-face .sf-tongue'); await sleep(500); await shot('tastetest-wrongfood') }
      if (n % 2) await click('.tt-food[data-correct]'); else await drag('.tt-food[data-correct] .tt-grab', '.sense-face .sf-tongue')
      n++; await sleep(500); if (n === 1) await shot('tastetest-chew')
      continue
    }
    if (await has('.tt-card.ph-use .sense-face [data-correct]')) {
      await sleep(300)
      if (m === 0) { await click('.sense-face [data-wrong]'); await sleep(450); await shot('tastetest-use') }
      await click('.sense-face [data-correct]'); m++; await sleep(400)
      continue
    }
    await sleep(200)
  }
}
