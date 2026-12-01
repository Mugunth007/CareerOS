// The Outreach plan card's check-back day (#474): an optional, labelled date on an ask, a week out to start with.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { Target } from '../../model/types'
import { aTarget } from '../../test/builders'
import type { MessageActions } from './actions'
import { OutreachCard } from './NetworkingCards'

afterEach(cleanup)

const ACME = aTarget({ id: 'tgt_acme', company: 'Acme', role: 'Product Manager', status: 'To apply' })

function show(target: Target = ACME) {
  const onOutreachMark = vi.fn(async () => {})
  const a = {
    plans: new Map(),
    targets: new Map([[target.id, target]]),
    contacts: [],
    records: [],
    busy: false,
    today: new Date(2026, 10, 30),
    onOutreachMark,
    onOutreachDraft: vi.fn(),
    onOpenJob: vi.fn()
  } as unknown as MessageActions
  const msg = { id: 'm1', at: '', from: 'coach', blocks: [] } as never
  render(<OutreachCard msg={msg} card={{ targetIds: [target.id] }} a={a} />)
  return onOutreachMark
}

it('offers a check-back day a week out on an ask, and Done carries the day the person picked', () => {
  const mark = show()
  const day = screen.getByLabelText('Check back on') as HTMLInputElement
  expect(day.type).toBe('date')
  expect(day.value).toBe('2026-12-07')
  fireEvent.change(day, { target: { value: '2026-12-10' } })
  fireEvent.click(screen.getByRole('button', { name: 'Done' }))
  expect(mark).toHaveBeenCalledWith('m1', expect.objectContaining({ way: 'network' }), 'done', '2026-12-10')
})

it('Done with the day left empty saves no date', () => {
  const mark = show()
  fireEvent.change(screen.getByLabelText('Check back on'), { target: { value: '' } })
  fireEvent.click(screen.getByRole('button', { name: 'Done' }))
  expect(mark).toHaveBeenCalledWith('m1', expect.anything(), 'done', undefined)
})

it('shows no check-back day on the apply step', () => {
  // A saved plan that passed on every ask, so the step is applying.
  const onOutreachMark = vi.fn(async () => {})
  const a = {
    plans: new Map([
      [
        'p1',
        {
          id: 'p1',
          kind: 'outreach',
          targetIds: ['tgt_acme'],
          done: [],
          passed: ['tgt_acme:network', 'tgt_acme:informational']
        }
      ]
    ]),
    targets: new Map([[ACME.id, ACME]]),
    contacts: [],
    records: [],
    busy: false,
    today: new Date(2026, 10, 30),
    onOutreachMark,
    onOutreachDraft: vi.fn(),
    onOpenJob: vi.fn()
  } as unknown as MessageActions
  render(<OutreachCard msg={{ id: 'm1' } as never} card={{ planId: 'p1', targetIds: ['tgt_acme'] }} a={a} />)
  expect(screen.queryByLabelText('Check back on')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Done' }))
  expect(onOutreachMark).toHaveBeenCalledWith('m1', expect.objectContaining({ way: 'apply' }), 'done', undefined)
})
