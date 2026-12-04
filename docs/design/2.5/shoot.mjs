// Screenshots the 2.5 design mockups: desktop light, desktop dark and phone (390 px, light).
// Usage, from the repo root: node docs/design/2.5/shoot.mjs [slug ...]   (no slug: every mockup)
// Uses the Playwright that app/ already installs for its e2e tests.
import { createRequire } from 'node:module'
import { readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const require = createRequire(join(here, '../../../app/package.json'))
const { chromium } = require('playwright')

const slugs = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(here).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5))
const views = [
  { name: 'light', width: 1280, height: 860, colorScheme: 'light' },
  { name: 'dark', width: 1280, height: 860, colorScheme: 'dark' },
  { name: 'phone', width: 390, height: 844, colorScheme: 'light' }
]

const browser = await chromium.launch()
for (const slug of slugs) {
  for (const v of views) {
    const page = await browser.newPage({ viewport: { width: v.width, height: v.height }, colorScheme: v.colorScheme, deviceScaleFactor: 1 })
    await page.goto(pathToFileURL(join(here, `${slug}.html`)).href)
    await page.evaluate(() => document.fonts.ready)
    const out = join(here, 'png', `${slug}-${v.name}.png`)
    await page.screenshot({ path: out, fullPage: true })
    await page.close()
    console.log(out)
  }
}
await browser.close()
