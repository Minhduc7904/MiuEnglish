// Robot for "cinema": start the movie, look that it really plays, then tap Done.
export default async ({ page, click, sleep, shot }) => {
  await page.waitForSelector('.cinema-play'); await sleep(400); await shot('cinema-ready')
  await click('.cinema-play'); await sleep(2500)
  console.log('  movie:', JSON.stringify(await page.evaluate(() => { const v = document.querySelector('video'); return { t: +v.currentTime.toFixed(1), paused: v.paused, w: v.videoWidth, dur: Math.round(v.duration) } })))
  await shot('cinema-playing')
  await click(".cinema-done")
}
