import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AiError } from '../../ai/errors'
import { addPasted, open, paste, region, setup } from '../../test/screens/profile'
import { READING, STEP_FAILED } from '../messages'

afterEach(cleanup)

const said = () => screen.getByTestId('announcer').textContent
const focused = (el: () => HTMLElement) => waitFor(() => expect(document.activeElement).toBe(el()))

describe('the profile, for a screen reader and the keyboard (#67)', () => {
  it('says when Claude starts reading, and then what it found', async () => {
    setup()
    await paste()
    expect(said()).toBe(READING)
    await waitFor(() => expect(said()).toMatch(/^Added \d+ facts from Pasted resume/))
  })
  it('says when the read did not finish', async () => {
    setup(new AiError('unavailable'))
    await paste()
    await waitFor(() => expect(said()).toBe(STEP_FAILED))
  })
  it('moves focus to Edit when Confirm goes away', async () => {
    setup()
    await addPasted()
    open(/^SQL/, region('Skills'))
    fireEvent.click(screen.getByRole('button', { name: 'Confirm SQL' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Confirm SQL' })).toBeNull())
    await focused(() => screen.getByRole('button', { name: 'Edit SQL' }))
  })
  it('moves focus to the next fact when one is rejected', async () => {
    setup()
    await addPasted()
    // Facts are listed by id (model/repo.ts), and ids are random, so this takes the first skill, which has a next.
    const first = region('Skills').querySelector('.entry')!
    const name = first.querySelector('.entry-title')!.textContent!
    open(new RegExp(`^${name}`), region('Skills'))
    const next = first.nextElementSibling!.querySelector('button')!
    fireEvent.click(screen.getByRole('button', { name: `Reject ${name}` }))
    await waitFor(() => expect(within(region('Skills')).queryByText(name)).toBeNull())
    await focused(() => next)
  })
  it('moves focus to the section heading after Confirm all', async () => {
    setup()
    await addPasted()
    fireEvent.click(within(region('Skills')).getByRole('button', { name: /^Confirm all/ }))
    await waitFor(() => expect(within(region('Skills')).queryByRole('button', { name: /^Confirm all/ })).toBeNull())
    await focused(() => within(region('Skills')).getByRole('heading', { name: 'Skills' }))
  })
  it('moves focus to the fact put back after Undo, and after Bring back (#126)', async () => {
    setup()
    await addPasted()
    const row = () => within(region('Skills')).getByRole('button', { name: /^SQL/ })
    open(/^SQL/, region('Skills'))
    fireEvent.click(screen.getByRole('button', { name: 'Reject SQL' }))
    const undo = await screen.findByRole('button', { name: 'Undo' })
    undo.focus()
    fireEvent.click(undo)
    await focused(row)
    open(/^SQL/, region('Skills'))
    fireEvent.click(screen.getByRole('button', { name: 'Reject SQL' }))
    await waitFor(() => expect(within(region('Skills')).queryByText('SQL')).toBeNull())
    fireEvent.click(await screen.findByRole('button', { name: 'Rejected (1)' }))
    const back = screen.getByRole('button', { name: 'Bring back SQL' })
    back.focus()
    fireEvent.click(back)
    await focused(row)
  })
})
