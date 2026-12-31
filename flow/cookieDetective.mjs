// Robot for "cookieDetective": tap a wrong person once, then always the person who is named, until every round has its cookie thief.
export default async ({ page, click, sleep, shot, has }) => {
  let n = 0, shared = false
  for (let guard = 0; guard < 400 && await has('.cd-card'); guard++) {
    if (!shared && await has('.cd-card.ph-share')) { shared = true; await sleep(350); await shot('cookie-share') }
    if (!(await has('.cd-card.ph-ask .cd-who[data-correct]'))) { await sleep(150); continue }
    await sleep(250)
    if (n === 0) { await shot('cookie-ask'); await click('.cd-who[data-wrong]'); await sleep(500); await shot('cookie-wrong') }
    await click('.cd-who[data-correct]'); n++
    await sleep(300)
    if (n === 1) await shot('cookie-notme')
  }
}
