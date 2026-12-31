// Robot for "mysteryBox": the thing goes to a wrong place once, then to the right place on the big face (dragged, or by a tap on the place).
export default async ({ page, click, drag, sleep, shot, has }) => {
  let n = 0
  for (let guard = 0; guard < 200 && await has('.mb-card'); guard++) {
    if (await has('.mb-card:not(.won) .sense-face [data-correct]') && await has('.mb-thing:not(.gone)')) {
      await sleep(550) // the thing pops out of the box
      if (n === 0) { await shot('mysterybox-ask'); await drag('.mb-thing', '.sense-face [data-wrong]'); await sleep(500); await shot('mysterybox-wrong') }
      if (!(await has('.mb-card:not(.won) .sense-face [data-correct]'))) continue
      if (n % 2) await click('.sense-face [data-correct]'); else await drag('.mb-thing', '.sense-face [data-correct]')
      n++; await sleep(350); if (n === 1) await shot('mysterybox-right')
      continue
    }
    await sleep(200)
  }
}
