// Robot for "stackHead": one wrong thing first, then every thing that is asked for goes on the head (drag, and a tap now and then).
export default async ({ page, click, drag, sleep, shot, has }) => {
  let n = 0
  for (let guard = 0; guard < 300 && await has('.mk-stack-card'); guard++) {
    if (!(await has('.mk-stack-card:not(.fall) .good[data-correct]'))) { await sleep(200); continue }
    if (n === 0) { await sleep(300); await shot('stack-ask'); await drag('.good[data-wrong]', '.mk-stack-kid'); await sleep(500); await shot('stack-wrong') }
    if (n % 3 === 1) await click('.good[data-correct]'); else await drag('.good[data-correct]', '.mk-stack-kid', 0.5, 0.2)
    n++; await sleep(300)
    if (n === 5) await shot('stack-tall')
  }
}
