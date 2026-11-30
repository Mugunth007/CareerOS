import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { localDay } from '../../domain/days'
import { countPuts } from '../../test/builders'
import { openRow, seed, setup } from '../../test/screens/targets'

afterEach(cleanup)

const fieldset = () => (screen.getByLabelText('Status') as HTMLSelectElement).closest('fieldset')!
const settled = () => waitFor(() => expect(fieldset().disabled).toBe(false))

describe('status and its dates', () => {
  it('offers Accepted and Declined as end states, in order after Offer', async () => {
    const { repo } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM' }])
    await openRow('Globex · GPM')
    const options = [...(screen.getByLabelText('Status') as HTMLSelectElement).options]
      .map((o) => o.value)
      .filter(Boolean)
    expect(options).toEqual([
      'To apply',
      'Applied',
      'Recruiter screen',
      'Interviewing',
      'Offer',
      'Accepted',
      'Declined',
      'Rejected',
      'Withdrawn',
      'Skipped'
    ])
  })

  it('a new status records the day, clears the old date and sets the step that status starts with, in one write', async () => {
    const { repo, rt } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM', status: 'Applied', dueOn: '2026-12-01' }])
    await openRow('Globex · GPM')
    const puts = countPuts(rt, 'targets')
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'Offer' } })
    await waitFor(() => expect(puts.n).toBe(1))
    const t = (await repo.targets.get('tgt_0'))!
    expect(t).toMatchObject({ status: 'Offer', statusSince: localDay(new Date()), nextStep: 'Decide on the offer' })
    expect(t.dueOn).toBeUndefined()
  })

  it('going back to To apply keeps the next step the person had', async () => {
    const { repo } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM', status: 'Applied', nextStep: 'Call Sam' }])
    await openRow('Globex · GPM')
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'To apply' } })
    await waitFor(async () => expect((await repo.targets.get('tgt_0'))!.status).toBe('To apply'))
    expect((await repo.targets.get('tgt_0'))!.nextStep).toBe('Call Sam')
  })

  it('shows the date field only for a status that has a date, named for what it means', async () => {
    const { repo } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM' }])
    await openRow('Globex · GPM')
    expect(screen.queryByLabelText('Follow up on')).toBeNull()
    for (const [status, label] of [
      ['Applied', 'Follow up on'],
      ['Recruiter screen', 'Screen on'],
      ['Interviewing', 'Interview on'],
      ['Offer', 'Decide by']
    ] as const) {
      fireEvent.change(screen.getByLabelText('Status'), { target: { value: status } })
      expect(await screen.findByLabelText(label)).toBeTruthy()
      await settled()
    }
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'Accepted' } })
    await waitFor(() => expect(screen.queryByLabelText('Decide by')).toBeNull())
  })

  it('saves the date when the field is left, and clears it when emptied', async () => {
    const { repo, rt } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM', status: 'Offer', statusSince: '2026-11-20' }])
    await openRow('Globex · GPM')
    const puts = countPuts(rt)
    const date = screen.getByLabelText('Decide by')
    fireEvent.change(date, { target: { value: '2026-12-04' } })
    expect(puts.n).toBe(0)
    fireEvent.blur(date)
    await waitFor(async () => expect((await repo.targets.get('tgt_0'))!.dueOn).toBe('2026-12-04'))
    await settled()
    expect(screen.getByText('Decide by 2026-12-04')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Decide by'), { target: { value: '' } })
    fireEvent.blur(screen.getByLabelText('Decide by'))
    await waitFor(async () => expect((await repo.targets.get('tgt_0'))!.dueOn).toBeUndefined())
    expect(puts.n).toBe(2)
  })

  it('shows how long ago the status was set, and nothing for a job saved before that was kept', async () => {
    const { repo } = setup()
    await seed(repo, [
      { company: 'Globex', role: 'GPM', status: 'Applied', statusSince: '2026-11-18' },
      { company: 'Initech', role: 'Lead', status: 'Applied' }
    ])
    expect(await screen.findByText('Status set 8 days ago')).toBeTruthy()
    expect(screen.getAllByText(/^Status set/)).toHaveLength(1)
  })
})
