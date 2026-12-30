// Robot for "tongs": one wrong food first, then every food the friend asks for goes on the plate (drag, and a tap now and then).
export default async ({ page, click, drag, sleep, shot, has }) => {
  let n = 0
  for (let guard = 0; guard < 200 && await has('.buffet-card'); guard++) {
    if (!(await has('.buffet-card:not(.served) .good[data-correct]'))) { await sleep(250); continue }
    if (n === 0) { await shot('tongs-ask'); await drag('.good[data-wrong]', '.buffet-plate'); await sleep(500) }
    if (n % 3 === 1) await click('.good[data-correct]'); else await drag('.good[data-correct]', '.buffet-plate')
    n++; await sleep(450)
    if (n === 2) await shot('tongs-plate')
  }
}
