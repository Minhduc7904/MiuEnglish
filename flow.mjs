// Dev end-to-end check: node flow.mjs <url> <levelId> [outDir] [savedStateJson]
// Starts at the title screen, opens the island and the level, plays every step (with one deliberate
// mistake where a game allows it) and prints what was saved. Needs the dev server (data-correct marks).
import { chromium } from 'playwright-core'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
const [url, levelId = 'move-1', outDir = '.', saved] = process.argv.slice(2)
const island = levelId.replace(/-\d$/, '')
const base = join(process.env.LOCALAPPDATA, 'ms-playwright')
const dir = readdirSync(base).filter((d) => d.startsWith('chromium-')).sort().pop()
const browser = await chromium.launch({ executablePath: join(base, dir, 'chrome-win64', 'chrome.exe'), args: ['--autoplay-policy=no-user-gesture-required'] })
const page = await browser.newPage({ viewport: { width: 1180, height: 820 } })
const errs = []
page.on('pageerror', (e) => errs.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
await page.addInitScript((s) => { if (!localStorage.getItem('foxy.app.v1')) localStorage.setItem('foxy.app.v1', s ?? JSON.stringify({ unlockAll: true })) }, saved)
const click = (sel) => page.locator(sel).first().click({ force: true, timeout: 20000 })
const shot = (n) => page.screenshot({ path: join(outDir, `flow-${levelId}-${n}.png`) })
const sleep = (ms) => page.waitForTimeout(ms)
const has = async (sel) => (await page.locator(sel).count()) > 0
const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5 }

await page.goto(url.replace(/#.*$/, '') + '#fast')
await click('.title-card .btn'); await sleep(700)
console.log('music after first tap:', JSON.stringify(await page.evaluate(() => window.__music?.state())))
await shot('0-home')
await click(`[data-island="${island}"]`); await sleep(700); await shot('0-island')
await click(`[data-level="${levelId}"]`); await sleep(900)

const play = {
  async learn() {
    const n = await page.locator('.dots button').count()
    for (let i = 1; i < n; i++) { await click('.nav-r'); await sleep(250) }
    await click('.scene-card .stage g[style]'); await sleep(500)
    await click('.word-panel .btn-leaf')
  },
  async find() {
    const rounds = await page.locator('.round-dots i').count()
    for (let r = 0; r < rounds; r++) {
      await page.waitForSelector('.options'); await sleep(350)
      if (r === 0) { await click('.opt:not([data-correct])'); await sleep(500) }
      await click('.opt[data-correct]')
      if (r + 1 < rounds) await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && !document.querySelector('.opt.right'), r + 1, { timeout: 30000 })
    }
  },
  async copyMe() {
    const rounds = await page.locator('.round-dots i').count()
    for (let k = 0; k < rounds; k++) {
      await click('.move-ctl .btn'); await sleep(1500)
      await page.waitForSelector('.move-ctl .btn-leaf', { timeout: 15000 }); await click('.move-ctl .btn-leaf'); await sleep(300)
    }
  },
  async match() {
    await page.waitForSelector('.cards'); await sleep(400)
    const ids = await page.locator('.flip').evaluateAll((els) => els.map((e) => e.dataset.pair))
    const other = ids.findIndex((x) => x !== ids[0])
    await click('.flip:nth-child(1)'); await click(`.flip:nth-child(${other + 1})`); await sleep(1300) // one mismatch
    for (const id of new Set(ids)) {
      const [a, b] = ids.map((x, i) => (x === id ? i : -1)).filter((i) => i >= 0)
      await click(`.flip:nth-child(${a + 1})`); await click(`.flip:nth-child(${b + 1})`); await sleep(1300)
    }
  },
  async simonSays() {
    const rounds = await page.locator('.round-dots i').count()
    for (let r = 0; r < rounds; r++) {
      await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && !document.querySelector('.move-ctl .btn:disabled'), r, { timeout: 30000 })
      await sleep(300)
      if (r === 1) { await click('.move-ctl .btn:not([data-correct])'); await sleep(600) }
      await click('.move-ctl .btn[data-correct]')
      await page.waitForSelector('.move-ctl .btn:disabled', { timeout: 30000 }).catch(() => {})
    }
  },
  async rhythm() {
    const rounds = await page.locator('.round-dots i').count()
    for (let r = 0; r < rounds; r++) {
      await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && !document.querySelector('.drum:disabled'), r, { timeout: 30000 })
      const text = await page.locator('.prompt').innerText()
      const n = NUM[text.trim().split(' ').at(-2)]
      const free = await has('[data-check]')
      if (free && r === 2) { await click('.drum'); await sleep(300); await click('[data-check]'); await sleep(800) } // wrong count once
      for (let i = 0; i < n; i++) { await click('.drum'); await sleep(320) }
      if (free) await click('[data-check]')
      await sleep(500)
    }
  },
  async whatDoing() {
    const rounds = await page.locator('.round-dots i').count()
    for (let r = 0; r < rounds; r++) {
      await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && !document.querySelector('.answer.right'), r, { timeout: 30000 })
      await sleep(300)
      if (r === 0) { await click('.answer:not([data-correct])'); await sleep(500) }
      await click('.answer[data-correct]')
    }
  },
  async freezeDance() {
    await click('.move-ctl .btn')
    for (let r = 0; r < 3; r++) {
      await page.waitForSelector('.snowflake', { timeout: 20000 }); await sleep(200)
      console.log('  music while frozen:', JSON.stringify(await page.evaluate(() => window.__music?.state().held)))
      await click('.snowflake'); await sleep(300)
      await click('.move-ctl .btn-leaf'); await sleep(200)
    }
  },
  async song() {
    await click('.move-ctl .btn'); await sleep(600); await shot('song')
    await page.waitForSelector('.move-ctl .btn-leaf', { timeout: 60000 }); await click('.move-ctl .btn-leaf')
  },
}
let last = ''
for (let guard = 0; guard < 12; guard++) {
  const step = (await page.locator('.screen.lesson').getAttribute('class')).match(/step-(\w+)/)[1]
  if (step === 'reward') break
  const n = await page.locator('.steps .on .dot').innerText()
  if (step + n === last) { await sleep(700); continue }
  last = step + n
  await sleep(700); await shot(`${n}-${step}`)
  await play[step]()
  console.log(`step ${n} ${step} done`)
  await page.waitForFunction((x) => document.querySelector('.steps .on .dot')?.textContent !== x, n, { timeout: 30000 })
}
await page.waitForSelector('.reward', { timeout: 15000 }); await sleep(1800); await shot('reward')
console.log('reward:', (await page.locator('.sub').innerText()).replace(/\s+/g, ' '), '| stars', await page.locator('.starcount b').innerText())
const st = await page.evaluate(() => JSON.parse(localStorage.getItem('foxy.app.v1')))
console.log('done:', JSON.stringify(st.done), '| stickers', st.stickers.length, '| srs', Object.keys(st.srs).length)
await click('.reward .btn-sun'); await sleep(900); await shot('island-after')
console.log('music:', JSON.stringify(await page.evaluate(() => window.__music?.state())))
console.log(errs.length ? 'ERRORS:\n' + [...new Set(errs)].join('\n') : 'no console errors')
await browser.close()
