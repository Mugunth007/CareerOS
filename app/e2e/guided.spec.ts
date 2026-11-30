// The guided fallback (#334): with the chat flag on but no chat on this surface (the local runtime has none), the coach
// uses its set replies, says so once, and Settings names the mode.
import { expect, test, type Page } from '@playwright/test'
import { expectAccessible } from './axe'
import { seedScript } from './seed'

const log = (page: Page) => page.getByRole('log', { name: 'Conversation' })

test('chat flag on, no chat here: set replies, the notice once, and Settings names the mode', async ({ page }) => {
  await page.addInitScript({ content: seedScript('good') })
  await page.addInitScript({ content: 'window.__CAREEROS_CHAT__ = true' })
  await page.goto('/')
  const notice = page.getByText('Claude-written replies aren’t available here, so the coach uses set replies.')
  await expect(notice).toHaveCount(1)
  await expect(log(page).getByText('Before anything else, how are things right now?')).toBeVisible()

  // A question the set replies don't understand gets the honest fixed reply, and Claude is never asked.
  const box = page.getByRole('textbox', { name: 'Message' })
  await box.fill('can you read this job for me')
  await box.press('Enter')
  await expect(log(page).getByText("I can't answer open questions yet. Try one of these instead.").last()).toBeVisible()
  await expect(notice).toHaveCount(1)
  await expectAccessible(page, 'the guided notice')

  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: /Settings/ })
    .click()
  await expect(page.getByText('Coach replies')).toBeVisible()
  await expect(page.getByText('Set replies: Claude-written replies aren’t available here')).toBeVisible()
})
