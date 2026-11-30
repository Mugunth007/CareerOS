// The built release (release/ served by scripts/preview-release.mjs). pdf.js, mammoth, docx, pdf-lib and the fonts
// are bundled, so the page asks no other host for anything (#61). Run with npm run e2e:release.
import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { fixture, fixturePath, seedScript } from './seed'

const POSTING = fixture('postings/acme-senior-pm.txt')
const h1 = (page: Page, name: string) => page.getByRole('heading', { level: 1, name })

function watch(page: Page) {
  const errors: string[] = []
  const elsewhere: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('request', (r) => {
    const u = new URL(r.url())
    if (!['data:', 'blob:'].includes(u.protocol) && u.host !== 'localhost:5199') elsewhere.push(r.url())
  })
  return { errors, elsewhere }
}

test('the release boots to Getting started with no console errors', async ({ page }) => {
  const seen = watch(page)
  await page.goto('/')
  await expect(page).toHaveTitle('CareerOS')
  await expect(h1(page, 'Getting started')).toBeVisible()
  expect(seen.errors).toEqual([])
})

test('the release reads a PDF and a Word file and makes Word and PDF files, asking no other host', async ({ page }) => {
  const seen = watch(page)
  await page.addInitScript({ content: seedScript('good') })
  await page.goto('/')

  await expect(h1(page, 'Getting started')).toBeVisible()
  await page.getByRole('button', { name: 'Something else' }).click()
  await page.getByRole('button', { name: 'United States' }).click()
  await page.getByLabel('Resume file').setInputFiles(fixturePath('jordan/resume.pdf'))
  await expect(page.getByRole('log', { name: 'Conversation' }).getByText('Facts found')).toBeVisible()

  await page.goto('/#/targets')
  await page.getByText('Other ways', { exact: true }).click()
  await page.getByLabel('Paste the job posting').fill(POSTING)
  await page.getByRole('button', { name: 'Read pasted posting' }).click()
  await page.locator('#content').getByRole('link', { name: /Acme/ }).first().click()
  await expect(page).toHaveURL(/#\/targets\/tgt_/)
  // Deal-breakers first (PRD 9.9): work authorisation, the place and office days, and the pay, each answered yes.
  const dealBreakers = page.getByRole('region', { name: 'Deal-breakers, checked first' })
  for (const ask of [/^Yes: (Legally|Are you authori[sz]ed)/, /^Yes: Acme lists this/, /^Yes: Acme pays/]) {
    await dealBreakers.getByRole('button', { name: ask }).click()
  }
  await page.getByRole('button', { name: 'Read the fit' }).click()
  await expect(page.getByText('Apply, with a referral')).toBeVisible()

  await page.getByRole('button', { name: 'Write resume' }).click()
  await expect(page.locator('.rlines > *').nth(4)).toBeVisible()
  await page.getByRole('button', { name: 'Download', exact: true }).click()
  const [word] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download Word' }).click()
  ])
  expect(word.suggestedFilename()).toBe('Jordan-Rivera-Acme-resume.docx')
  const [pdf] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download PDF' }).click()
  ])
  expect(pdf.suggestedFilename()).toBe('Jordan-Rivera-Acme-resume.pdf')
  const bytes = async (d: typeof word) => readFileSync(await d.path())
  expect((await bytes(word)).subarray(0, 2).toString('latin1')).toBe('PK') // a Word file is a zip
  expect((await bytes(pdf)).subarray(0, 5).toString('latin1')).toBe('%PDF-')
  await page.keyboard.press('Escape')

  await page.goto('/#/profile')
  await page.getByLabel('Resume file').setInputFiles(fixturePath('jordan/resume.docx'))
  // Scoped to the page content: the hidden live region says the same words.
  await expect(page.locator('#content').getByText(/from resume\.docx/)).toBeVisible()

  expect(seen.elsewhere).toEqual([])
  expect(seen.errors).toEqual([])
})

test('the release uses the bundled typefaces, with every other host blocked', async ({ page }) => {
  await page.route(/^https?:\/\/(?!localhost:5199)/, (r) => r.abort())
  const seen = watch(page)
  await page.goto('/')
  await expect(h1(page, 'Getting started')).toBeVisible()
  // Each face loads from the bundled data: URI; with every other host blocked, a font fetched from elsewhere would fail.
  for (const face of ['16px "Figtree Variable"', 'italic 16px "Figtree Variable"', '16px "Fraunces Variable"']) {
    const loaded = await page.evaluate((f) => document.fonts.load(f).then((fs) => fs.length), face)
    expect(loaded, face).toBeGreaterThan(0)
  }
  expect(seen.elsewhere).toEqual([])
})

test('with app.js missing, the page explains after a while instead of waiting forever', async ({ page }) => {
  await page.route('**/app.js', (r) => r.fulfill({ status: 404, body: 'Not found' }))
  await page.goto('/')
  const late = page.getByText('This is taking longer than it should. Reload the page.', { exact: false })
  await expect(page.getByText('Opening CareerOS…')).toBeVisible()
  await expect(late).toHaveCSS('visibility', 'hidden')
  await expect(late).toBeHidden()
  await expect(late).toHaveCSS('visibility', 'visible', { timeout: 15_000 })
})

test('with an app.js the page was not built with, the app does not run and the page explains', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.route('**/app.js', async (r) => {
    const res = await r.fetch()
    r.fulfill({ response: res, body: (await res.text()) + '\n// changed\n' })
  })
  await page.goto('/')
  const late = page.getByText('the app files may be missing or may not match this page', { exact: false })
  await expect(late).toHaveCSS('visibility', 'visible', { timeout: 15_000 })
  await expect(page.getByText('Opening CareerOS…')).toBeVisible()
  await expect(h1(page, 'Getting started')).toHaveCount(0)
})

test('with an app.css the page was not built with, the styles are not applied', async ({ page }) => {
  await page.route('**/app.css', async (r) => {
    const res = await r.fetch()
    r.fulfill({ response: res, body: (await res.text()) + '\nbody { background: red !important; }\n' })
  })
  await page.goto('/')
  await expect(h1(page, 'Getting started')).toBeVisible()
  await expect(page.locator('body')).not.toHaveCSS('background-color', 'rgb(255, 0, 0)')
})

test('in a working copy the late paragraph is gone once the app starts', async ({ page }) => {
  await page.goto('/')
  await expect(h1(page, 'Getting started')).toBeVisible()
  await expect(page.getByText('This is taking longer than it should.', { exact: false })).toHaveCount(0)
})

test('with no Claude host the release says it cannot reach the saved data, and never runs on memory alone', async ({
  page
}) => {
  await page.addInitScript({ content: seedScript('good') })
  await page.goto('/?nohost')
  await expect(
    page.getByText("CareerOS can't reach your saved data here. Open it in the Claude app and try again.")
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
})

test('the release has no component gallery: its address goes on like Today', async ({ page }) => {
  await page.goto('/#/gallery')
  await expect(h1(page, 'Today')).toBeVisible()
  await expect(page.locator('[data-theme]')).toHaveCount(0)
})
