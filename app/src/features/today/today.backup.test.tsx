// Today's "Back up your data" (docs/specs/today.md, #290): every 30 days, once there is something to lose.
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { Prefs } from '../../model/types'
import { aTarget, fakeRuntime, seededRepo } from '../../test/builders'
import { backupDue } from './backup'
import { TodayScreen } from './index'

afterEach(cleanup)

const NOW = new Date(2026, 10, 26, 9)
const TODAY = '2026-11-26'
const BASE: Prefs = { showChecks: false }

async function open(prefs: Partial<Prefs>, withData = true) {
  const rt = fakeRuntime({})
  const repo = await seededRepo(rt, { targets: withData ? [aTarget({ id: 'tgt_1' })] : [] })
  await repo.setPrefs(prefs)
  render(<TodayScreen repo={repo} today={() => NOW} />)
  await screen.findByRole('heading', { level: 1, name: 'Today' })
  return repo
}
const reminder = () => screen.queryByRole('region', { name: 'Back up your data' })

describe('backupDue', () => {
  it('needs data and a start day', () => {
    expect(backupDue({ ...BASE, backupRemindFrom: '2026-01-01' }, false, TODAY)).toBe(false)
    expect(backupDue(BASE, true, TODAY)).toBe(false)
  })
  it('waits 30 days from the start day, and from the last backup', () => {
    expect(backupDue({ ...BASE, backupRemindFrom: '2026-10-28' }, true, TODAY)).toBe(false)
    expect(backupDue({ ...BASE, backupRemindFrom: '2026-10-27' }, true, TODAY)).toBe(true)
    expect(backupDue({ ...BASE, backupRemindFrom: '2026-01-01', lastBackupAt: '2026-11-01' }, true, TODAY)).toBe(false)
    expect(backupDue({ ...BASE, backupRemindFrom: '2026-01-01', lastBackupAt: '2026-10-27' }, true, TODAY)).toBe(true)
  })
})

describe('the backup reminder', () => {
  it('is not shown with no data', async () => {
    await open({ backupRemindFrom: '2026-01-01' }, false)
    expect(reminder()).toBeNull()
  })

  it('is not shown before 30 days', async () => {
    await open({ backupRemindFrom: '2026-10-28' })
    expect(reminder()).toBeNull()
  })

  it('is shown at 30 days, quietly, with a link to Your data', async () => {
    await open({ backupRemindFrom: '2026-10-27' })
    const item = await screen.findByRole('region', { name: 'Back up your data' })
    expect(within(item).getByText("It's a good idea to keep a copy of your data on your device.")).toBeTruthy()
    expect(within(item).getByRole('link', { name: 'Go to Your data' }).getAttribute('href')).toBe('#/settings?data')
    expect(item.textContent).not.toMatch(/\d/)
  })

  it('is not shown within 30 days of a backup', async () => {
    await open({ backupRemindFrom: '2026-01-01', lastBackupAt: '2026-11-20' })
    expect(reminder()).toBeNull()
  })

  it('"Not now" hides it and starts 30 more days', async () => {
    const repo = await open({ backupRemindFrom: '2026-10-01' })
    const item = await screen.findByRole('region', { name: 'Back up your data' })
    fireEvent.click(within(item).getByRole('button', { name: 'Not now' }))
    await waitFor(() => expect(reminder()).toBeNull())
    expect((await repo.prefs()).backupRemindFrom).toBe(TODAY)
  })
})
