import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createRepo } from '../../model/repo'
import type { Diagnostic } from '../../model/types'
import { localRuntime } from '../../runtime/local'
import { NO_TEXT_IN_IT } from './copy'
import { SettingsScreen } from './index'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const NOW = new Date('2026-11-26T12:00:00Z')
const entry = (at: string, over: Partial<Diagnostic> = {}): Diagnostic => ({
  at,
  task: 'readResume',
  version: 1,
  tier: 'default',
  attempt: 1,
  promptBytes: 1000,
  answerBytes: 200,
  ms: 900,
  code: 'ok',
  ...over
})

// Settings > Diagnostics (#289, docs/specs/settings.md).
async function open(entries: Diagnostic[] = []) {
  const rt = localRuntime()
  const repo = createRepo(rt.store)
  for (const e of entries) await repo.diagnostics.append(e)
  render(<SettingsScreen repo={repo} rt={rt} today={() => NOW} />)
  const region = await screen.findByRole('region', { name: 'Diagnostics' })
  return { repo, region: within(region) }
}

const week = [
  entry('2026-11-25T10:00:00.000Z', { task: 'readResume', promptBytes: 40_000 }),
  entry('2026-11-25T10:01:00.000Z', { task: 'assessFit', promptBytes: 12_500, code: 'rate-limited' }),
  entry('2026-11-25T10:02:00.000Z', { task: 'assessFit', promptBytes: 12_500, code: 'rate-limited' }),
  entry('2026-11-24T09:00:00.000Z', { task: 'readPosting', promptBytes: 3_000, code: 'schema', attempt: 1 }),
  entry('2026-11-24T09:00:01.000Z', { task: 'readPosting', promptBytes: 3_000, attempt: 2 }),
  entry('2026-11-23T09:00:00.000Z', { task: 'writeResume', promptBytes: 1_000 }),
  // More than seven days ago: not counted.
  entry('2026-11-10T09:00:00.000Z', { task: 'readLink', promptBytes: 900_000, code: 'declined' })
]

describe('Settings > Diagnostics', () => {
  it('says why Claude was unavailable, by reason (#486)', async () => {
    const { region } = await open([
      entry('2026-11-25T10:00:00.000Z', { code: 'unavailable', reason: 'no-sample' }),
      entry('2026-11-25T10:01:00.000Z', { code: 'unavailable', reason: 'no-sample' }),
      entry('2026-11-25T10:02:00.000Z', { code: 'unavailable', reason: 'sampling_disabled' })
    ])
    expect(
      await region.findByText("2 couldn't finish: Claude unavailable (this page has no access to Claude here)")
    ).toBeTruthy()
    expect(region.getByText("1 couldn't finish: Claude unavailable (Claude said sampling_disabled)")).toBeTruthy()
  })

  it("shows this week's calls, the failures by code and the three tasks that sent the most", async () => {
    const { region } = await open(week)
    expect(await region.findByText('CareerOS asked Claude 6 times in the last 7 days.')).toBeTruthy()
    expect(region.getByText("2 couldn't finish: rate limited")).toBeTruthy()
    expect(region.getByText("1 couldn't finish: answer in the wrong shape")).toBeTruthy()
    expect(region.queryByText(/declined/)).toBeNull()
    const top = region
      .getByText('Sent the most this week')
      .parentElement?.querySelectorAll('li') as NodeListOf<HTMLElement>
    expect([...top].map((li) => li.textContent)).toEqual(['readResume: 40 KB', 'assessFit: 25 KB', 'readPosting: 6 KB'])
  })

  it('says so when there were no calls, and both buttons are off', async () => {
    const { region } = await open()
    expect(await region.findByText('No calls to Claude in the last 7 days.')).toBeTruthy()
    expect(region.getByRole('button', { name: 'Copy diagnostics' }).hasAttribute('disabled')).toBe(true)
    expect(region.getByRole('button', { name: 'Clear diagnostics' }).hasAttribute('disabled')).toBe(true)
  })

  it('shows exactly what will be copied first, then copies it', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    const { repo, region } = await open(week)
    await region.findByText(/times in the last 7 days/)
    fireEvent.click(region.getByRole('button', { name: 'Copy diagnostics' }))
    expect(writeText).not.toHaveBeenCalled()
    expect(region.getByText(NO_TEXT_IN_IT)).toBeTruthy()
    const shown = (region.getByLabelText('This is exactly what will be copied.') as HTMLTextAreaElement).value
    expect(JSON.parse(shown)).toEqual(await repo.diagnostics.all())
    fireEvent.click(region.getByRole('button', { name: 'Copy' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(shown))
    expect(await screen.findByText('Diagnostics copied.')).toBeTruthy()
    expect(region.queryByText(NO_TEXT_IN_IT)).toBeNull()
  })

  it('Cancel closes the preview without copying', async () => {
    const writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    const { region } = await open(week)
    await region.findByText(/times in the last 7 days/)
    fireEvent.click(region.getByRole('button', { name: 'Copy diagnostics' }))
    fireEvent.click(region.getByRole('button', { name: 'Cancel' }))
    expect(region.queryByText(NO_TEXT_IN_IT)).toBeNull()
    expect(writeText).not.toHaveBeenCalled()
  })

  it('keeps the preview and says so when copying fails', async () => {
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: () => Promise.reject(new Error('denied')) } })
    const { region } = await open(week)
    await region.findByText(/times in the last 7 days/)
    fireEvent.click(region.getByRole('button', { name: 'Copy diagnostics' }))
    fireEvent.click(region.getByRole('button', { name: 'Copy' }))
    expect(await screen.findByText("That didn't copy. Select the text above and copy it yourself.")).toBeTruthy()
    expect(region.getByText(NO_TEXT_IN_IT)).toBeTruthy()
  })

  it('Clear diagnostics empties the log', async () => {
    const { repo, region } = await open(week)
    await region.findByText(/times in the last 7 days/)
    fireEvent.click(region.getByRole('button', { name: 'Clear diagnostics' }))
    expect(await screen.findByText('Diagnostics cleared.')).toBeTruthy()
    expect(await repo.diagnostics.all()).toEqual([])
    expect(await region.findByText('No calls to Claude in the last 7 days.')).toBeTruthy()
  })
})

describe('Settings > Diagnostics: the Claude-written replies (#349)', () => {
  const T1 = Date.parse('2026-11-25T10:00:00.000Z')
  const T2 = Date.parse('2026-11-25T11:00:00.000Z')
  const turns = [
    entry('2026-11-25T10:00:00.000Z', { task: 'chatTurn', promptBytes: 4000, ms: 1500, turn: T1 }),
    entry('2026-11-25T10:00:01.500Z', { task: 'chatTurn', promptBytes: 5000, ms: 1000, turn: T1 }),
    entry('2026-11-25T10:00:02.500Z', { task: 'secondOpinion', promptBytes: 1000, ms: 500, turn: T1 }),
    entry('2026-11-25T11:00:00.000Z', { task: 'chatTurn', promptBytes: 3000, ms: 2000, turn: T2 }),
    entry('2026-11-25T11:00:02.000Z', { task: 'chatTurn', promptBytes: 0, ms: 0, turn: T2, code: 'refused' })
  ]

  it('counts calls, bytes and time per reply, with no text, and copies the numbers only', async () => {
    const { region } = await open([...week, ...turns])
    expect(region.getByText('2 replies: usually 2 calls to Claude each, 3 at most')).toBeTruthy()
    expect(region.getByText('Usually 6.5 KB sent and 2.5 seconds per reply')).toBeTruthy()
    fireEvent.click(region.getByRole('button', { name: 'Copy the reply summary' }))
    const shown = (region.getByLabelText('This is exactly what will be copied.') as HTMLTextAreaElement).value
    expect(JSON.parse(shown)).toEqual({
      turns: 2,
      medianCalls: 2,
      maxCalls: 3,
      medianPromptBytes: 6500,
      medianMs: 2500
    })
  })

  it('shows nothing about replies when the log has none', async () => {
    const { region } = await open(week)
    expect(region.queryByRole('button', { name: 'Copy the reply summary' })).toBeNull()
  })
})
