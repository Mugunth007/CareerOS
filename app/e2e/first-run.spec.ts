import { expect, test, type Page } from '@playwright/test'
import { fixture, fixturePath, seedScript } from './seed'

const POSTING = fixture('postings/acme-senior-pm.txt')
const h1 = (page: Page, name: string) => page.getByRole('heading', { level: 1, name })
const log = (page: Page) => page.getByRole('log', { name: 'Conversation' })
const reply = (page: Page, name: string) =>
  log(page).getByRole('group', { name: 'Replies' }).last().getByRole('button', { name })

/** "Add my resume" opens the file picker itself; the file chosen there is read in the conversation. */
async function addResume(page: Page, file = 'jordan/resume.pdf') {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), reply(page, 'Add my resume').click()])
  await chooser.setFiles(fixturePath(file))
}

/** Adds the Acme posting on Jobs and opens it. */
async function addAcme(page: Page) {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /Jobs/ }).click()
  await page.getByLabel('Paste the job posting').fill(POSTING)
  await page.getByRole('button', { name: 'Read pasted posting' }).click()
}

test('a new person goes from Getting started to a tailored resume download', async ({ page }) => {
  await page.addInitScript({ content: seedScript('good') })
  await page.goto('/')

  await expect(h1(page, 'Getting started')).toBeVisible()
  await expect(log(page).getByText('Before anything else, how are things right now?')).toBeVisible()
  await reply(page, 'Just laid off').click()
  await expect(log(page).getByText("I'm sorry. A layoff is a lot to take in")).toBeVisible()
  await addResume(page)

  // Facts found, then the First-week plan for a layoff.
  await expect(log(page).getByText('Facts found')).toBeVisible()
  const plan = page.getByRole('list', { name: 'First-week plan' })
  await expect(plan).toBeVisible()
  await plan.getByRole('checkbox').first().check()
  await plan.getByRole('button', { name: 'Look at a job' }).click()
  await expect(log(page).getByText("Paste the job's link or the posting text here.")).toBeVisible()

  // The posting pasted here is read as a job, in its own conversation: deal-breakers first, then the fit read.
  const box = page.getByRole('textbox', { name: 'Message' })
  await box.focus()
  await page.evaluate((text) => {
    const data = new DataTransfer()
    data.setData('text/plain', text)
    document.activeElement?.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }))
  }, POSTING)
  await box.fill(POSTING)
  await box.press('Enter')
  await reply(page, 'Read this as a job').click()
  await expect(h1(page, 'Acme · Senior Product Manager, Payments')).toBeVisible()
  for (let i = 0; i < 3; i++) {
    const question = log(page).locator('.ui-card').filter({ hasText: 'Question for you' }).nth(i)
    await question.getByRole('button', { name: /^Yes: / }).click()
    await expect(question.getByText('You said: Yes.')).toBeVisible()
  }
  const fit = log(page).locator('.ui-card').filter({ hasText: 'Deal-breakers, checked first' })
  await expect(fit.getByText('Apply, with a referral')).toBeVisible()
  await expect(
    page.getByRole('navigation', { name: 'Conversations' }).getByRole('link', { name: /Acme/ })
  ).toBeVisible()
  await fit.getByRole('button', { name: /^Tailor a resume/ }).click()
  await expect(page).toHaveURL(/#\/targets\/tgt_/)

  await page.getByRole('button', { name: 'Write resume' }).click()
  await expect(page.locator('.rlines > *').nth(4)).toBeVisible()
  expect(await page.locator('.rlines > *').count()).toBeGreaterThanOrEqual(5)

  await page.getByRole('button', { name: 'Download', exact: true }).click()
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download Word' }).click()
  ])
  expect(download.suggestedFilename()).toBe('Jordan-Rivera-Acme-resume.docx')

  // The home address now opens the most recent conversation, the job's; Getting started kept the plan's tick.
  // (In-app: the dev runtime keeps its store in memory, so a reload would start empty.)
  await page.evaluate(() => {
    location.hash = ''
  })
  await expect(h1(page, 'Acme · Senior Product Manager, Payments')).toBeVisible()
  await page
    .getByRole('navigation', { name: 'Conversations' })
    .getByRole('link', { name: /Getting started/ })
    .click()
  await expect(page).toHaveURL(/#\/c\/conv_start$/)
  await expect(page.getByRole('list', { name: 'First-week plan' }).getByRole('checkbox').first()).toBeChecked()
})

test('with Claude unavailable, the conversation says so and everything can be done by hand', async ({ page }) => {
  const notice = "Claude isn't available in this view. You can still do this by hand."
  await page.addInitScript({ content: seedScript('down') })
  await page.goto('/')

  await expect(h1(page, 'Getting started')).toBeVisible()
  await reply(page, 'Skip for now').click()
  await addResume(page)
  await expect(log(page).getByText(notice)).toBeVisible()
  await reply(page, 'Open Profile').click()

  await expect(h1(page, 'Profile')).toBeVisible()
  await page.getByRole('button', { name: 'Add by hand' }).first().click()
  await page.getByLabel('Kind').selectOption('Skill')
  await page.getByLabel('Name', { exact: true }).fill('Product strategy')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.locator('#content').getByText('Product strategy')).toBeVisible()

  await addAcme(page)
  await expect(page.getByText(notice)).toBeVisible()
  await page.getByLabel('Company').fill('Acme')
  await page.getByLabel('Role').fill('Senior Product Manager, Payments')
  await page.getByRole('button', { name: 'Save this job' }).click()
  await page.locator('#content').getByRole('link', { name: /Acme/ }).first().click()
  await expect(h1(page, 'Acme · Senior Product Manager, Payments')).toBeVisible()
  await expect(page.getByText('Paste the posting text to get a fit read.')).toBeVisible()
})

test('a new person sees a checked resume and a Skip in the sample, with Claude off and nothing uploaded', async ({
  page
}) => {
  await page.addInitScript({ content: seedScript('down') })
  await page.goto('/')

  await expect(h1(page, 'Getting started')).toBeVisible()
  await reply(page, 'Changing fields').click()
  await reply(page, 'See a sample first').click()

  await expect(page).toHaveURL(/#\/sample$/)
  await expect(h1(page, 'A sample: Jordan Rivera, made up')).toBeVisible()
  const left = page.getByRole('region', { name: 'Left out by the check' })
  await expect(left.getByText('Added $3M ARR in one quarter by moving customers to usage-based pricing.')).toBeVisible()
  await expect(left.getByText("A figure in it isn't in the facts this line rests on.")).toBeVisible()
  const globex = page.getByRole('region', { name: 'Globex · Group Product Manager, Logistics Platform' })
  await expect(globex.getByText('Skip this one')).toBeVisible()

  // Back in Getting started, where the person left it, with the ways to begin still open.
  await page.getByRole('button', { name: 'Start with your own resume' }).first().click()
  await expect(page).toHaveURL(/#\/c\/conv_start$/)
  await expect(h1(page, 'Getting started')).toBeVisible()
  await expect(reply(page, 'Add my resume')).toBeVisible()
})
