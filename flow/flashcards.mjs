// Robot for the talking flashcards. In #fast the app runs the cards on its own clock (no YouTube, 8x speed), so the
// robot presses "Bắt đầu!", takes a picture while a card shows its word, waits for the end, opens one card by hand
// and goes on to the games.
export default async ({ page, click, shot, sleep }) => {
  await click('.tap-cta.live .btn')
  await page.waitForSelector('.flash-word:not(.ready)', { timeout: 20000 })
  await sleep(300); await shot('flash-mid')
  await page.waitForSelector('.flash-ctl [data-correct]', { timeout: 60000 })
  await click('.flash .dots button:nth-child(2)'); await sleep(600); await shot('flash-done')
  await click('.flash-ctl [data-correct]')
}
