// Dev helper: node shot.mjs <url> <out.png> [width] [height] [waitMs] [clickSelector...]
import { chromium } from 'playwright-core'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
const [url, out, w = '1280', h = '800', wait = '600', ...clicks] = process.argv.slice(2)
const base = join(process.env.LOCALAPPDATA, 'ms-playwright')
const dir = readdirSync(base).filter((d) => d.startsWith('chromium-')).sort().pop()
const browser = await chromium.launch({ executablePath: join(base, dir, 'chrome-win64', 'chrome.exe'), args: ['--autoplay-policy=no-user-gesture-required'] })
const page = await browser.newPage({ viewport: { width: +w, height: +h } })
const errs = []
page.on('pageerror', (e) => errs.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
await page.goto(url)
await page.waitForTimeout(+wait)
for (const c of clicks) {
  if (/^\d+$/.test(c)) await page.waitForTimeout(+c)
  else await page.locator(c).first().click({ timeout: 4000, force: true }).catch((e) => errs.push('click ' + c + ': ' + e.message.split('\n')[0]))
}
await page.screenshot({ path: out, fullPage: process.env.FULL === '1' })
if (errs.length) console.log('ERRORS:\n' + errs.slice(0, 8).join('\n'))
await browser.close()
