import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ACME_URL, addLink, openRow, seed, setup } from '../../test/screens/targets'
import { READING, STEP_FAILED } from '../messages'
import { JOB_ADDED } from './copy'

afterEach(cleanup)

const said = () => screen.getByTestId('announcer').textContent
const focused = (el: () => HTMLElement) => waitFor(() => expect(document.activeElement).toBe(el()))
const title = (text: string) =>
  screen.getByText((_, el) => el?.classList.contains('entry-title') === true && el.textContent === text)

describe('the job list, for a screen reader and the keyboard (#67)', () => {
  it('says when Claude starts reading a posting and when the job is added', async () => {
    setup()
    await addLink(ACME_URL)
    expect(said()).toBe(READING)
    await waitFor(() => expect(said()).toBe(JOB_ADDED))
  })
  it('says when the read did not finish', async () => {
    setup({ pages: {} })
    await addLink(ACME_URL)
    await waitFor(() => expect(said()).toBe(STEP_FAILED))
  })
  it('moves focus to the next job after Remove, and to the headings when none is left', async () => {
    const { repo } = setup()
    await seed(repo, [
      { company: 'Globex', role: 'GPM' },
      { company: 'Initech', role: 'PM' }
    ])
    await openRow('Globex · GPM')
    fireEvent.click(screen.getByRole('button', { name: 'Remove Globex · GPM' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, remove Globex · GPM' }))
    await waitFor(() => expect(screen.queryByText('Globex · GPM')).toBeNull())
    await focused(() => title('Initech · PM'))
    await openRow('Initech · PM')
    fireEvent.click(screen.getByRole('button', { name: 'Remove Initech · PM' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, remove Initech · PM' }))
    await waitFor(() => expect(screen.queryByText('Initech · PM')).toBeNull())
    await focused(() => screen.getByRole('heading', { level: 1 }))
  })
  it('moves focus to the new job once it is added (#9)', async () => {
    const { repo } = setup()
    await seed(repo, [{ company: 'Globex', role: 'GPM' }])
    await addLink(ACME_URL)
    await waitFor(() => expect(screen.queryByLabelText('Add a job link')).toBeNull())
    await focused(() => title('Acme · Senior Product Manager, Payments'))
  })
})
