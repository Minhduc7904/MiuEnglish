// Robot for "givePresent": do whatever the screen asks (give the present, or pick the words; one wrong pick) until the step is over.
export default async ({ page, click, drag, sleep, shot, has }) => {
  let slipped = false, shots = 0
  for (let guard = 0; guard < 400; guard++) {
    if (!(await has('.gp-card'))) return
    if (await has('.gp-gift[data-correct]')) { await drag('.gp-gift', '.gp-friend'); await sleep(500); continue }
    if (await has('.gp-say[data-correct]')) {
      if (shots++ === 0) await shot('present-say')
      if (!slipped && await has('.gp-say[data-wrong]:not(.wrong)')) { slipped = true; await click('.gp-say[data-wrong]'); await sleep(600) }
      await click('.gp-say[data-correct]'); await sleep(400); continue
    }
    if (await has('.gp-card.opened') && shots === 1) { shots++; await shot('present-open') }
    await sleep(250)
  }
}
