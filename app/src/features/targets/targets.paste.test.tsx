// Paste many on Jobs (#302): the same batch run as a conversation's, ending with the Batch summary under the box.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { ACME, ACME_URL, seed, setup } from '../../test/screens/targets'

afterEach(cleanup)
const GLOBEX_URL = 'https://jobs.globex.example.test/88'

it('says how many reads it makes, reads each link, and shows the Batch summary under the box', async () => {
  const { repo, rt } = setup({ pages: { [ACME_URL]: ACME, [GLOBEX_URL]: ACME } })
  await seed(repo, [{ company: 'Initech', role: 'Analyst' }])
  const box = await screen.findByRole('textbox', { name: 'Paste several job links' })
  fireEvent.change(box, { target: { value: `${ACME_URL}\n${GLOBEX_URL}` } })
  expect(screen.getByText('This reads 2 jobs and their fit: 4 reads.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Read all (up to 10)' }))

  const section = screen.getByRole('region', { name: 'Paste several job links' })
  const summary = await waitFor(() => {
    const k = within(section).getByText('Batch summary', { selector: '.ui-card-kind' })
    return k.closest('.ui-card') as HTMLElement
  })
  expect(within(summary).getByRole('heading', { name: '2 of 2 read as jobs' })).toBeTruthy()
  // Jobs has no conversation to ask in, so the jobs with a question left wait under it, and no fit is read for them.
  const waiting = within(summary).getByRole('list', { name: 'Questions to answer first' })
  expect(within(waiting).getAllByRole('listitem')).toHaveLength(2)
  expect(within(section).getByText("Read 2 of 2. Any that couldn't be read say why above.")).toBeTruthy()
  expect((box as HTMLTextAreaElement).value).toBe('')
  expect(rt.asked.readPosting).toHaveLength(2)
  expect((await repo.runs.all())[0]).toMatchObject({ workflow: 'readJobs', status: 'done' })
  expect(await repo.targets.all()).toHaveLength(3)
})
