import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AiError } from '../../ai/errors'
import { lineItem, setup, write } from '../../test/screens/resume'
import { STEP_FAILED, WRITING } from '../messages'
import { RESUME_WRITTEN } from './copy'

afterEach(() => {
  cleanup()
  location.hash = ''
})

const said = () => screen.getByTestId('announcer').textContent
const button = (line: string | RegExp, name: RegExp) =>
  within(lineItem(line)).getByRole('button', { name }) as HTMLButtonElement
const focused = (el: () => HTMLElement) => waitFor(() => expect(document.activeElement).toBe(el()))

describe('the resume panel, for a screen reader and the keyboard (#67)', () => {
  it('says when Claude starts writing and when it is done', async () => {
    const { mount } = await setup()
    mount()
    fireEvent.click(await screen.findByRole('button', { name: 'Write resume' }))
    expect(said()).toBe(WRITING)
    await screen.findByRole('region', { name: 'Work Experience' })
    await waitFor(() => expect(said()).toBe(RESUME_WRITTEN))
  })
  it('says when the writing did not finish', async () => {
    const { mount } = await setup({ ai: new AiError('unavailable') })
    mount()
    fireEvent.click(await screen.findByRole('button', { name: 'Write resume' }))
    await waitFor(() => expect(said()).toBe(STEP_FAILED))
  })
  it('keeps focus on Move down after a move, and on Move up once the line is last', async () => {
    const { mount } = await setup()
    mount()
    await write()
    button('SQL', /^Move down:/).focus()
    fireEvent.click(button('SQL', /^Move down:/))
    await focused(() => button('SQL', /^Move down:/))
    fireEvent.click(button('SQL', /^Move down:/))
    await waitFor(() => expect(button('SQL', /^Move down:/).disabled).toBe(true))
    await focused(() => button('SQL', /^Move up:/))
  })
  it('moves focus to the next line after Remove, and to the line before when it was last', async () => {
    const { mount } = await setup()
    mount()
    await write()
    button('SQL', /^Remove:/).focus()
    fireEvent.click(button('SQL', /^Remove:/))
    await focused(() => button('Pricing and packaging', /^Remove:/))
    fireEvent.click(button('Stakeholder management', /^Remove:/))
    await focused(() => button('Pricing and packaging', /^Remove:/))
  })
  it('moves focus to the heading of the part when its last line is removed', async () => {
    const { mount } = await setup()
    mount()
    await write()
    for (const line of ['SQL', 'Pricing and packaging']) {
      fireEvent.click(button(line, /^Remove:/))
      await waitFor(() => expect(screen.queryByText(line)).toBeNull())
    }
    fireEvent.click(button('Stakeholder management', /^Remove:/))
    await focused(() => screen.getByRole('heading', { name: 'Tailored resume' }))
  })
  it('moves focus back to the line after its last Confirm goes away', async () => {
    const { mount } = await setup()
    mount()
    await write()
    const text = /Led the migration to usage-based pricing and added/
    fireEvent.click(within(lineItem(text)).getAllByRole('button')[0])
    const confirm = within(lineItem(text)).getByRole('button', { name: 'Confirm' })
    confirm.focus()
    fireEvent.click(confirm)
    await waitFor(() => expect(within(lineItem(text)).queryByRole('button', { name: 'Confirm' })).toBeNull())
    await focused(() => within(lineItem(text)).getAllByRole('button')[0])
  })
  it('says Claude is writing only while it writes, not while a line moves (#126)', async () => {
    const { mount } = await setup()
    mount()
    await write()
    expect(screen.queryByText(WRITING, { selector: '.hint' })).toBeNull()
    fireEvent.click(button('SQL', /^Move down:/))
    expect(button('SQL', /^Move up:/).disabled).toBe(true) // the move is saving
    expect(screen.queryByText(WRITING, { selector: '.hint' })).toBeNull()
    await waitFor(() => expect(button('SQL', /^Move up:/).disabled).toBe(false))
    fireEvent.click(screen.getByRole('button', { name: 'Write it again' }))
    expect(screen.getByText(WRITING, { selector: '.hint' })).toBeTruthy()
    await waitFor(() => expect(screen.queryByText(WRITING, { selector: '.hint' })).toBeNull())
  })
  it('moves focus to the line put back after Undo (#126)', async () => {
    const { mount } = await setup()
    mount()
    await write()
    fireEvent.click(button('SQL', /^Remove:/))
    const undo = await screen.findByRole('button', { name: 'Undo' })
    undo.focus()
    fireEvent.click(undo)
    await focused(() => within(lineItem('SQL')).getByRole('button', { name: 'SQL' }))
  })
})
