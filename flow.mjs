// Dev end-to-end check: plays lesson 1 from the title screen to the reward and prints what happened.
import { chromium } from 'playwright-core'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
const [url, outDir] = process.argv.slice(2)
const base = join(process.env.LOCALAPPDATA, 'ms-playwright')
const dir = readdirSync(base).filter((d) => d.startsWith('chromium-')).sort().pop()
const browser = await chromium.launch({ executablePath: join(base, dir, 'chrome-win64', 'chrome.exe'), args: ['--autoplay-policy=no-user-gesture-required'] })
const page = await browser.newPage({ viewport: { width: 1180, height: 820 } })
const errs = []
page.on('pageerror', (e) => errs.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
const click = (sel) => page.locator(sel).first().click({ force: true, timeout: 8000 })
const shot = (n) => page.screenshot({ path: join(outDir, `flow-${n}.png`) })
await page.goto(url)
await click('.title-card .btn'); await page.waitForTimeout(600)
await click('.node:first-child .island'); await page.waitForTimeout(800)
for (let i = 0; i < 4; i++) { await click('.nav-r'); await page.waitForTimeout(250) }
await click('.scene-card .stage g[style]'); await page.waitForTimeout(700); await shot('learn-tap')
await click('.word-panel .btn-leaf')
// find: try options until the right one, 5 rounds
for (let r = 0; r < 5; r++) {
  await page.waitForSelector('.options'); await page.waitForTimeout(400)
  for (let k = 1; k <= 3; k++) {
    if (await page.locator('.opt.right').count()) break
    await click(`.opt:nth-child(${k})`); await page.waitForTimeout(350)
    if (r === 0 && k === 1) await shot('find-first-pick')
  }
  if (r === 0) { await page.waitForTimeout(500); await shot('find-right') }
  await page.waitForFunction(() => !document.querySelector('.opt.right'), null, { timeout: 20000 })
}
console.log('find done')
// move x3
for (let k = 0; k < 3; k++) {
  await page.waitForSelector('.move-ctl .btn'); await click('.move-ctl .btn')
  await page.waitForTimeout(700 + k * 250); await shot(`move-${k}a`)
  await page.waitForTimeout(600); await shot(`move-${k}b`)
  await page.waitForSelector('.move-ctl .btn-leaf', { timeout: 15000 }); await click('.move-ctl .btn-leaf')
}
console.log('move done')
// match: brute force
await page.waitForSelector('.cards')
for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
  const done = await page.locator('.flip').evaluateAll((els) => els.map((e) => e.classList.contains('done')))
  if (done.every(Boolean)) break
  if (done[i] || done[j]) continue
  await click(`.flip:nth-child(${i + 1})`); await click(`.flip:nth-child(${j + 1})`)
  if (i === 0 && j === 1) { await page.waitForTimeout(500); await shot('match-open') }
  await page.waitForTimeout(1150)
}
await page.waitForSelector('.reward', { timeout: 15000 }); await page.waitForTimeout(1500); await shot('reward')
console.log('reward:', await page.locator('.sub').innerText(), '| stars', await page.locator('.starcount b').innerText())
console.log('saved:', await page.evaluate(() => localStorage.getItem('foxy.app.v1')))
await click('.reward .btn-sun, .reward .btn'); await page.waitForTimeout(900); await shot('home-after')
console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no console errors')
await browser.close()
