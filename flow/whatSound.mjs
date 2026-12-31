// Robot for "whatSound": a wrong hiding place once, then the right one; then the wrong answer once, then loud or quiet.
export default async ({ page, click, sleep, shot, has }) => {
  let n = 0, m = 0
  for (let guard = 0; guard < 300 && await has('.ws-card'); guard++) {
    if (await has('.ws-card.ph-who .ws-spot[data-correct]')) {
      await sleep(450)
      if (n === 0) { await shot('whatsound-who'); await click('.ws-spot[data-wrong]'); await sleep(600); await shot('whatsound-miss') }
      await click('.ws-spot[data-correct]'); n++; await sleep(400)
      continue
    }
    if (await has('.ws-card.ph-loud .ws-btn[data-correct]')) {
      await sleep(350)
      if (m === 0) { await shot('whatsound-loud'); await click('.ws-btn[data-wrong]'); await sleep(500) }
      await click('.ws-btn[data-correct]'); m++; await sleep(500); if (m === 1) await shot('whatsound-won')
      continue
    }
    await sleep(200)
  }
}
