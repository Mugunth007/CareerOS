import { cleanup, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { addPasted, setup } from '../../test/screens/profile'

afterEach(cleanup)

// Design 24 (#212): the facts lead; adding sources comes after them, with pasting and links under "Other ways".

const order = () =>
  [...document.querySelectorAll('main > section')].map((s) => s.getAttribute('aria-label') ?? '').filter(Boolean)

it('shows the way to add a resume first when there are no facts, with pasting under Other ways', async () => {
  setup()
  const sources = await screen.findByRole('region', { name: 'Sources' })
  expect(order()[0]).toBe('Sources')
  expect(within(sources).getByText('Other ways').tagName).toBe('SUMMARY')
})

it('leads with the facts once there are some, then other spellings and career breaks, and sources last', async () => {
  setup()
  await addPasted()
  await screen.findByRole('region', { name: 'Skills' })
  const o = order()
  expect(o.indexOf('Skills')).toBeLessThan(o.indexOf('Other spellings'))
  expect(o.indexOf('Other spellings')).toBeLessThan(o.indexOf('Career breaks'))
  expect(o.indexOf('Career breaks')).toBeLessThan(o.indexOf('Sources'))
  expect(within(screen.getByRole('region', { name: 'Other spellings' })).getByText(/None yet/)).toBeTruthy()
  // A spelling added on a fact shows in the overview.
  fireEvent.click(within(screen.getByRole('region', { name: 'Skills' })).getByRole('button', { name: /^Roadmapping/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Other spellings of Roadmapping' }))
  fireEvent.change(screen.getByLabelText('Another spelling'), { target: { value: 'Road-mapping' } })
  fireEvent.click(screen.getByRole('button', { name: 'Add' }))
  expect(await within(screen.getByRole('region', { name: 'Other spellings' })).findByText('Road-mapping')).toBeTruthy()
})
