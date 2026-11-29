// Design 28 (#216): see someone like me. Each example reaches a fit read, and nothing is sent to Claude.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { buildOthers } from './sample'
import { SampleScreen } from './index'

afterEach(cleanup)

it.each([
  ['A teacher', 'A sample: Ana Ortiz, a teacher, made up', 'Brightpath Learning · Learning Experience Designer'],
  ['A store manager', 'A sample: Dana Brooks, a store manager, made up', 'Northline Distribution · Operations Manager'],
  ['An ICU nurse', 'A sample: Rose Okafor, an ICU nurse, made up', 'Gulf Health Systems · Clinical Informatics Analyst']
])('%s reaches a fit read, with its verdict and what the job asks', (label, h1, job) => {
  render(<SampleScreen />)
  fireEvent.click(screen.getByRole('button', { name: label }))
  expect(screen.getByRole('heading', { level: 1, name: h1 })).toBeTruthy()
  const fit = screen.getByRole('region', { name: job })
  expect(within(fit).getByText('Apply, with a referral')).toBeTruthy()
  expect(within(fit).getByRole('list', { name: 'What the job asks for' })).toBeTruthy()
})

it('reads every example through the same checks as a real answer, with no call to Claude', () => {
  const others = buildOthers()
  expect(others.map((o) => o.id)).toEqual(['teacher', 'store', 'nurse'])
  for (const o of others) expect(o.jobs[0].fit.items.length).toBeGreaterThan(0)
  // The nurse's certification is in progress: never shown as held.
  const nurse = others.find((o) => o.id === 'nurse')!
  expect(nurse.jobs[0].fit.items.find((i) => i.requirementId === 'sn_req_cert')?.result).not.toBe('met')
})

it('starts on Jordan Rivera, as before', () => {
  render(<SampleScreen />)
  expect(screen.getByRole('heading', { level: 1, name: 'A sample: Jordan Rivera, made up' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'A product manager' }).getAttribute('aria-pressed')).toBe('true')
})
