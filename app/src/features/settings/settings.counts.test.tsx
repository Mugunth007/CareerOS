import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { bucketName, createRepo, shardOf } from '../../model/repo'
import { localRuntime } from '../../runtime/local'
import { CAPS, NEAR_FULL } from '../../runtime/limits'
import { NEAR_FULL_NOTE } from './copy'
import { SettingsScreen } from './index'

afterEach(cleanup)

// Your data shows the counts once one kind reaches 80% of its cap (#283, docs/specs/settings.md).
async function open(sources: number) {
  const rt = localRuntime()
  for (let i = 0; i < sources; i++) {
    const id = `src_${i}`
    await rt.store.put(bucketName('sources', shardOf(id)), id, {
      id,
      kind: 'typed',
      name: 's',
      text: 't',
      addedAt: 'x'
    })
  }
  render(<SettingsScreen repo={createRepo(rt.store)} rt={rt} />)
  await screen.findByRole('region', { name: 'Your data' })
}

describe('Settings > Your data counts', () => {
  it('says nothing about counts below 80% of every cap', async () => {
    await open(CAPS.sources * NEAR_FULL - 1)
    await new Promise((r) => setTimeout(r, 50))
    expect(screen.queryByText(NEAR_FULL_NOTE)).toBeNull()
  })

  it('shows the counts and a gentle note at 80% of a cap', async () => {
    await open(CAPS.sources * NEAR_FULL)
    expect(await screen.findByText(NEAR_FULL_NOTE)).toBeTruthy()
    expect(screen.getByText('400 of 500 sources')).toBeTruthy()
    expect(screen.getByText('0 of 2,000 jobs')).toBeTruthy()
    expect(screen.getByText('0 of 5,000 facts')).toBeTruthy()
  })
})
