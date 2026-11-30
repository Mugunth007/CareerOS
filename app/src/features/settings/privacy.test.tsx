import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import versions from '../../ai/tasks/versions.json'
import { createRepo } from '../../model/repo'
import { localRuntime } from '../../runtime/local'
import { NEVER_SENT } from '../messages'
import { SettingsScreen } from './index'

// #313: Settings' "never sent" list and PRIVACY.md say the same thing, from one list in features/messages.ts.
const PRIVACY_MD = readFileSync(join(__dirname, '../../../../PRIVACY.md'), 'utf8')
/** PRIVACY.md with its line breaks and markdown emphasis taken out, so a list item can be found as written. */
const plain = PRIVACY_MD.replace(/[*_`]/g, '').replace(/\s+/g, ' ')

afterEach(cleanup)

describe('what is never sent to Claude (#313)', () => {
  it.each(NEVER_SENT)('PRIVACY.md names "%s"', (item) => {
    expect(plain).toContain(item)
  })

  it('Settings shows the same list, in the same order', () => {
    location.hash = '#/settings'
    const rt = localRuntime()
    render(<SettingsScreen repo={createRepo(rt.store)} rt={rt} today={() => new Date('2026-11-26T12:00:00Z')} />)
    const list = screen.getByRole('list', { name: 'These are never sent to Claude:' })
    expect(
      within(list)
        .getAllByRole('listitem')
        .map((li) => li.textContent)
    ).toEqual([...NEVER_SENT])
  })

  it('PRIVACY.md has a row for every task that calls Claude', () => {
    for (const { name } of versions) expect(PRIVACY_MD).toMatch(new RegExp(`^\\| \`${name}\` \\|`, 'm'))
  })
})
