import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { FullError } from '../../model/errors'
import type { FitRead } from '../../model/types'
import { SAVE_FAILED, aSource, countPuts, failPuts } from '../../test/builders'
import { ACME_URL, addLink, openRow, seed, setup } from '../../test/screens/targets'

afterEach(cleanup)

describe('editing in place', () => {
  it('saves a tier choice with one write and marks it as set by the person', async () => {
    const { repo, rt } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM' }])
    await openRow('Globex · GPM')
    const puts = countPuts(rt)
    fireEvent.change(screen.getByLabelText('Tier'), { target: { value: '1 · Apply this week' } })
    await screen.findByRole('region', { name: '1 · Apply this week' })
    expect(puts.n).toBe(1)
    expect(await repo.targets.get('tgt_0')).toMatchObject({ tier: 1, tierSetBy: 'person' })
    expect(screen.queryByRole('region', { name: '3 · Opportunistic' })).toBeNull()
  })

  it('saves status, reason, next step and contact on blur, once each, not on every key', async () => {
    const { repo, rt } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM' }])
    await openRow('Globex · GPM')
    const puts = countPuts(rt)
    for (const [label, value] of [
      ['Reason', 'Strong fit on the core skills'],
      ['Next step', 'Email the recruiter'],
      ['Contact', 'Sam at Globex']
    ] as const) {
      const input = screen.getByLabelText(label)
      fireEvent.change(input, { target: { value: value.slice(0, 5) } })
      fireEvent.change(input, { target: { value } })
      expect(puts.n).toBe(['Reason', 'Next step', 'Contact'].indexOf(label))
      fireEvent.blur(input)
      await waitFor(() => expect(puts.n).toBe(['Reason', 'Next step', 'Contact'].indexOf(label) + 1))
      await waitFor(() =>
        expect((screen.getByLabelText(label) as HTMLInputElement).closest('fieldset')!.disabled).toBe(false)
      )
    }
    expect(await repo.targets.get('tgt_0')).toMatchObject({
      reason: 'Strong fit on the core skills',
      nextStep: 'Email the recruiter',
      nextStepBy: 'person',
      contact: 'Sam at Globex',
      tier: 3,
      tierSetBy: 'app'
    })
  })

  it("shows the person's own step in the field, and emptying it gives the step back to the app (#301)", async () => {
    const { repo } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM', nextStep: 'Call Sam', nextStepBy: 'person' }])
    await openRow('Globex · GPM')
    const input = screen.getByLabelText('Next step') as HTMLInputElement
    expect(input.value).toBe('Call Sam')
    fireEvent.change(input, { target: { value: '' } })
    fireEvent.blur(input)
    await waitFor(async () => expect((await repo.targets.get('tgt_0'))!.nextStepBy).toBeUndefined())
  })

  it('leaves the field empty for a step the app wrote', async () => {
    const { repo } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM', nextStep: 'Read the fit' }])
    await openRow('Globex · GPM')
    expect((screen.getByLabelText('Next step') as HTMLInputElement).value).toBe('')
  })

  it('does not write when a field is left unchanged', async () => {
    const { repo, rt } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM' }])
    await openRow('Globex · GPM')
    const puts = countPuts(rt)
    fireEvent.blur(screen.getByLabelText('Reason'))
    fireEvent.blur(screen.getByLabelText('Next step'))
    await new Promise((r) => setTimeout(r, 20))
    expect(puts.n).toBe(0)
  })

  it('disables the row while its edit is saving', async () => {
    const { repo, rt } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM' }])
    await openRow('Globex · GPM')
    // Every write waits until released, the job's and then the activity entry's.
    let held = true
    const waiting: (() => void)[] = []
    const release = () => {
      held = false
      waiting.splice(0).forEach((go) => go())
    }
    const put = rt.store.put
    rt.store.put = (c, id, d) =>
      held ? new Promise<void>((res) => waiting.push(() => res(put(c, id, d)))) : put(c, id, d)
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'Applied' } })
    await waitFor(() =>
      expect((screen.getByLabelText('Reason').closest('fieldset') as HTMLFieldSetElement).disabled).toBe(true)
    )
    expect((screen.getByRole('button', { name: 'Remove Globex · GPM' }) as HTMLButtonElement).disabled).toBe(true)
    release()
    await waitFor(() =>
      expect((screen.getByLabelText('Reason').closest('fieldset') as HTMLFieldSetElement).disabled).toBe(false)
    )
    expect((await repo.targets.get('tgt_0'))!.status).toBe('Applied')
  })

  it('shows a dismissible banner when a save fails and shows what is stored', async () => {
    const { repo, rt } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM' }])
    await openRow('Globex · GPM')
    const restore = failPuts(rt)
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'Applied' } })
    expect(await screen.findByText(SAVE_FAILED)).toBeTruthy()
    expect((screen.getByLabelText('Status') as HTMLSelectElement).value).toBe('To apply')
    expect((screen.getByLabelText('Reason').closest('fieldset') as HTMLFieldSetElement).disabled).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(screen.queryByText(SAVE_FAILED)).toBeNull()
    restore()
    expect((await repo.targets.get('tgt_0'))!.status).toBe('To apply')
  })

  it('shows the same banner when adding a target fails to save, and leaves nothing half-saved', async () => {
    const { repo, rt } = setup()
    failPuts(rt, 'targets')
    await addLink(ACME_URL)
    expect(await screen.findByText(SAVE_FAILED)).toBeTruthy()
    expect(await repo.targets.all()).toEqual([])
    expect(await repo.sources.all()).toEqual([])
  })
})

describe('the most jobs CareerOS keeps (#283)', () => {
  // The repo refuses a new job past the cap (model/repo.shards.test.ts); here the screen says why.
  it('says so in plain words when a new job would pass the cap, and adds nothing', async () => {
    const { repo } = setup()
    repo.targets.put = async () => {
      throw new FullError('targets')
    }
    await addLink(ACME_URL)
    expect(
      await screen.findByText("You've saved 2,000 jobs, the most CareerOS can keep. Remove old jobs to add more.")
    ).toBeTruthy()
    expect(screen.queryByText(SAVE_FAILED)).toBeNull()
    expect(await repo.targets.all()).toEqual([])
  })
})

describe('removing a target', () => {
  async function withEverything() {
    const t = setup()
    await seed(t.repo, [
      { company: 'Globex', role: 'GPM' },
      { company: 'Initech', role: 'PM' }
    ])
    const posting = (id: string, name: string) => aSource({ id, kind: 'posting', name, text: 'x', addedAt: 'x' })
    const fit = (id: string, targetId: string): FitRead => ({
      id,
      targetId,
      items: [],
      gaps: [],
      verdict: 'apply',
      reason: '',
      createdAt: 'x'
    })
    await t.repo.sources.put(posting('src_0', 'Globex · GPM'))
    await t.repo.sources.put(posting('src_1', 'Initech · PM'))
    await t.repo.fitReads.put(fit('fit_0', 'tgt_0'))
    await t.repo.fitReads.put(fit('fit_1', 'tgt_1'))
    await t.repo.resumes.put({ id: 'res_0', targetId: 'tgt_0', lines: [], createdAt: 'x' })
    await t.repo.resumes.put({ id: 'res_1', targetId: 'tgt_1', lines: [], createdAt: 'x' })
    await openRow('Globex · GPM')
    return t
  }

  it('asks first, and keeping it changes nothing', async () => {
    const { repo } = await withEverything()
    fireEvent.click(screen.getByRole('button', { name: 'Remove Globex · GPM' }))
    expect(screen.getByText('Remove this job? Its fit read and resume go too.')).toBeTruthy()
    expect(await repo.targets.all()).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: 'Keep Globex · GPM' }))
    expect(screen.queryByText('Remove this job? Its fit read and resume go too.')).toBeNull()
    expect(await repo.targets.all()).toHaveLength(2)
  })

  it('removes the target, its posting source, its fit reads and its resumes, and nothing else', async () => {
    const { repo } = await withEverything()
    fireEvent.click(screen.getByRole('button', { name: 'Remove Globex · GPM' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, remove Globex · GPM' }))
    await waitFor(async () => expect(await repo.targets.all()).toHaveLength(1))
    expect((await repo.sources.all()).map((s) => s.id)).toEqual(['src_1'])
    expect((await repo.fitReads.all()).map((s) => s.id)).toEqual(['fit_1'])
    expect((await repo.resumes.all()).map((s) => s.id)).toEqual(['res_1'])
    expect(screen.queryByText('Globex · GPM')).toBeNull()
    expect(screen.getAllByText('Initech · PM').length).toBeGreaterThan(0)
  })

  it('shows the banner when a remove fails to save', async () => {
    const { repo, rt } = await withEverything()
    rt.store.remove = async () => {
      throw new Error('offline')
    }
    fireEvent.click(screen.getByRole('button', { name: 'Remove Globex · GPM' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, remove Globex · GPM' }))
    expect(await screen.findByText(SAVE_FAILED)).toBeTruthy()
    expect(await repo.targets.get('tgt_0')).not.toBeNull()
  })
})
