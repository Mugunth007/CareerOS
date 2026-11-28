import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AiError } from '../../ai/errors'
import { row, setup, stubClipboard, write } from '../../test/screens/linkedinEdits'
import { STEP_FAILED } from '../messages'
import { EDITS_WRITTEN } from './copy'

afterEach(cleanup)
let clipboard: ReturnType<typeof stubClipboard>
beforeEach(() => {
  clipboard = stubClipboard()
})

const said = () => screen.getByTestId('announcer').textContent
const focused = (el: () => HTMLElement) => waitFor(() => expect(document.activeElement).toBe(el()))

describe('LinkedIn edits, for a screen reader and the keyboard (#67)', () => {
  it('says when the edits are written', async () => {
    const { mount } = await setup()
    mount()
    await write()
    await waitFor(() => expect(said()).toBe(EDITS_WRITTEN))
  })
  it('says when the writing did not finish', async () => {
    const { mount } = await setup({ reply: new AiError('unavailable') })
    mount()
    fireEvent.click(await screen.findByRole('button', { name: 'Write edits for my target jobs' }))
    await waitFor(() => expect(said()).toBe(STEP_FAILED))
  })
  it('keeps focus on Copy after it copies', async () => {
    const { mount } = await setup()
    mount()
    await write()
    const copy = within(row('Headline')).getByRole('button', { name: 'Copy: Headline' })
    copy.focus()
    fireEvent.click(copy)
    await waitFor(() => expect(clipboard.writeText).toHaveBeenCalled())
    await focused(() => within(row('Headline')).getByRole('button', { name: 'Copied: Headline' }))
  })
  it('moves focus to the text to copy by hand when the clipboard refuses', async () => {
    clipboard.writeText.mockRejectedValue(new Error('denied'))
    const { mount } = await setup()
    mount()
    await write()
    fireEvent.click(within(row('Headline')).getByRole('button', { name: 'Copy: Headline' }))
    await focused(() => within(row('Headline')).getByRole('textbox', { name: 'Proposed headline text' }))
  })
  it('moves focus to the next Confirm after one goes away, then back to "What this rests on"', async () => {
    const { mount } = await setup()
    mount()
    await write()
    fireEvent.click(within(row('About')).getByRole('button', { name: 'What this rests on' }))
    const confirms = () => within(row('About')).queryAllByRole('button', { name: 'Confirm' })
    expect(confirms()).toHaveLength(2)
    fireEvent.click(confirms()[0])
    await waitFor(() => expect(confirms()).toHaveLength(1))
    await focused(() => confirms()[0])
    fireEvent.click(confirms()[0])
    await waitFor(() => expect(confirms()).toHaveLength(0))
    await focused(() => within(row('About')).getByRole('button', { name: 'What this rests on' }))
  })
})
