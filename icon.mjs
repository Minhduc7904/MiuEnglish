// Dev helper: renders public/icon-512.png and icon-192.png from the Foxy character.
import { chromium } from 'playwright-core'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
const base = join(process.env.LOCALAPPDATA, 'ms-playwright')
const dir = readdirSync(base).filter((d) => d.startsWith('chromium-')).sort().pop()
const browser = await chromium.launch({ executablePath: join(base, dir, 'chrome-win64', 'chrome.exe') })
for (const size of [512, 192]) {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: size / 512 })
  await page.goto(process.argv[2] + '#icon')
  await page.waitForTimeout(500)
  await page.locator('#app-icon').screenshot({ path: `public/icon-${size}.png` })
  await page.close()
}
await browser.close()
