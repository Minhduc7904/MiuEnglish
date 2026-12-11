// Dev end-to-end check: node flow.mjs <url> <levelId> [outDir] [savedStateJson]
// Starts at the title screen, opens the island and the level, plays every step (with one deliberate
// mistake where a game allows it) and prints what was saved. Needs the dev server (data-correct marks).
import { chromium } from 'playwright-core'
import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
const [url, levelId = 'move-1', outDir = '.shots', saved] = process.argv.slice(2)
mkdirSync(outDir, { recursive: true }) // screenshots go to a git-ignored folder, not the project root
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
const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }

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
    if (await has('.song-sound')) { await click('.move-ctl .btn'); return } // the sung song (YouTube sound) is not played by the robot: skip
    await click('.move-ctl .btn')
    for (let r = 0; r < 3; r++) {
      await page.waitForSelector('.snowflake', { timeout: 20000 }); await sleep(200)
      console.log('  music while frozen:', JSON.stringify(await page.evaluate(() => window.__music?.state().held)))
      await click('.snowflake'); await sleep(300)
      await click('.move-ctl .btn-leaf'); await sleep(200)
    }
  },
  // generic "pick the marked answer" rounds, with one deliberate mistake
  async pickRounds(sel, wrongSel, hit = click) {
    const rounds = await page.locator('.round-dots i').count()
    for (let r = 0; r < rounds; r++) {
      await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k && !document.querySelector('.right, .popped, .part-tag.ok'), r, { timeout: 40000 }).catch(async (e) => {
        console.log(`  stuck in round ${r}:`, await page.evaluate(() => [document.querySelector('.round-dots')?.outerHTML, [...document.querySelectorAll('.right, .popped, .part-tag.ok')].map((x) => x.className).join('|'), document.querySelector('.coach')?.textContent].join(' ## ')))
        await shot('stuck'); throw e
      })
      await sleep(450)
      if (r === 0 && wrongSel && await has(wrongSel)) { await hit(wrongSel); await sleep(600) }
      await hit(sel)
    }
    await page.waitForFunction((k) => document.querySelectorAll('.round-dots .ok').length === k || !document.querySelector('.round-dots'), rounds, { timeout: 40000 }).catch(() => {})
  },
  async howMany() {
    await sleep(400)
    if (await has('.thing')) { await click('.thing'); await sleep(300) }
    await shot('howmany')
    await play.pickRounds('.num-opt[data-correct]', '.num-opt:not([data-correct])')
  },
  balloonPop: () => play.pickRounds('.balloon[data-correct]', '.balloon:not([data-correct])', (sel) => page.locator(sel).first().dispatchEvent('click')), // balloons drift in and out of view
  whichMore: () => play.pickRounds('.group[data-correct]', '.group:not([data-correct])'),
  howOld: () => play.pickRounds('.answer[data-correct]', '.answer:not([data-correct])'),
  howFeel: () => play.pickRounds('.answer[data-correct]', '.answer:not([data-correct])'),
  whereIs: () => play.pickRounds('.kid-big [data-correct]', '.kid-big [data-wrong]'),
  async connectDots() {
    for (let k = 0; k < 2; k++) {
      await page.waitForSelector('.dot[data-correct]', { timeout: 30000 }); await sleep(300)
      if (k === 0) { await click('.dot[data-wrong]'); await sleep(400) }
      for (let i = 0; i < 10; i++) { await click('.dot[data-correct]'); await sleep(260) }
      await sleep(600); await shot(`dots${k}`)
      if (k === 0) await page.waitForFunction(() => document.querySelectorAll('.dot.ok').length === 0 && document.querySelector('.dot'), null, { timeout: 30000 })
    }
    await sleep(1500); await shot('dots-alive')
  },
  async follow() {
    await sleep(500)
    await click('.pad[data-wrong]'); await sleep(500)
    for (let i = 0; i < 10; i++) {
      await page.waitForSelector('.pad[data-correct]', { timeout: 20000 })
      await click('.pad[data-correct]'); await sleep(i === 4 ? 700 : 1500)
      if (i === 4) { await shot('follow-mid'); await sleep(800) }
    }
  },
  async build() {
    await sleep(500)
    await click('.piece:not([data-correct])'); await sleep(500)
    for (let i = 0; i < 7; i++) { await page.waitForSelector('.piece[data-correct]', { timeout: 20000 }); await click('.piece[data-correct]'); await sleep(450); if (i === 3) await shot('build-mid') }
    await sleep(900); await shot('build-done')
  },
  async song() {
    if (await has('.song-sound')) { await shot('song-sung'); await page.locator('.move-ctl .btn').last().click({ force: true }); return } // the sung song (YouTube sound) is not played by the robot: skip
    await click('.move-ctl .btn-sun'); await sleep(600); await shot('song')
    await page.waitForSelector('.move-ctl .btn-leaf', { timeout: 60000 }); await click('.move-ctl .btn-leaf')
  },
}
// a game added later brings its own robot: flow/<type>.mjs exports default async (tools) => {…}
// drag one thing onto another with the mouse, the way a finger would (fx, fy: where on the target to let go)
const drag = async (from, to, fx = 0.5, fy = 0.5) => {
  const a = await page.locator(from).first().boundingBox(), b = await page.locator(to).first().boundingBox()
  if (!a || !b) throw new Error(`drag: missing ${a ? to : from}`)
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down()
  await page.mouse.move(b.x + b.width * fx, b.y + b.height * fy, { steps: 8 }); await sleep(60)
  await page.mouse.up()
}
const tools = { page, click, shot, sleep, has, drag, pickRounds: (...a) => play.pickRounds(...a) }
const robot = async (step) => {
  if (play[step]) return play[step]()
  const f = new URL(`./flow/${step}.mjs`, import.meta.url)
  if (existsSync(f)) return (await import(f.href)).default(tools)
  return play.pickRounds('[data-correct]', '[data-wrong]') // the usual shape: rounds, one marked answer
}
let last = ''
for (let guard = 0; guard < 14; guard++) {
  const step = (await page.locator('.screen.lesson').getAttribute('class')).match(/step-(\w+)/)[1]
  if (step === 'reward') break
  const n = await page.locator('.steps .on .dot').innerText()
  if (step + n === last) { await sleep(700); continue }
  last = step + n
  await sleep(700); await shot(`${n}-${step}`)
  await robot(step)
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
