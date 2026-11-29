// Design 17 (#205): the Batch summary, sorted Apply, Apply with a referral, Skip, then what waits on a question or a read.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { EligibilityAnswer, FitRead, Message, Target } from '../../model/types'
import { AT, aTarget } from '../../test/builders'
import type { MessageActions } from './actions'
import { BatchCard } from './JobCards'

afterEach(cleanup)
const LINE = "A skip means this posting asks for things your facts don't show yet. It isn't a verdict on you."
const req = (id: string, text: string) => ({ id, text, tier: 'core' as const, quote: text })
const job = (id: string, company: string): Target =>
  aTarget({ id, company, role: 'PM', location: 'Remote', requirements: [req(`${id}_k8s`, 'Kubernetes in production')] })
const read = (targetId: string, verdict: FitRead['verdict']): FitRead => ({
  id: `fit_${targetId}`,
  targetId,
  createdAt: AT,
  items: [],
  gaps: [`${targetId}_k8s`],
  verdict,
  reason: 'r'
})
const msg = { id: 'm1', at: AT, from: 'coach', coach: 'career', blocks: [] } as Message

function actions(first: string | null): MessageActions {
  const ts = [job('t1', 'Initech'), job('t2', 'Acme'), job('t3', 'Globex'), job('t4', 'Umbrella')]
  return {
    targets: new Map(ts.map((t) => [t.id, t])),
    fits: new Map([
      ['t1', read('t1', 'skip')],
      ['t2', read('t2', 'apply')],
      ['t3', read('t3', 'apply-with-referral')]
    ]),
    records: [],
    answers: [] as EligibilityAnswer[],
    direction: null,
    today: new Date('2026-11-28T12:00:00Z'),
    contacts: [],
    firstSkip: first,
    onTalk: vi.fn()
  } as unknown as MessageActions
}
const card = { total: 5, tried: 4, targetIds: ['t1', 't2', 't3', 't4'], stopped: true }

it('sorts every job by verdict, with its top gap and next step, and what a stop left unread', () => {
  const a = actions('m1:batch')
  render(<BatchCard msg={msg} card={card} a={a} />)
  const groups = screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'))
  expect(groups).toEqual(['Apply', 'Apply, with a referral', 'Skip', 'Fit not read yet'])
  const apply = within(screen.getByRole('list', { name: 'Apply' }))
  expect(apply.getByText('Acme · PM')).toBeTruthy()
  expect(apply.getByText('Kubernetes in production')).toBeTruthy()
  expect(apply.getByText('Next:')).toBeTruthy()
  // The skip line shows once, by the Skips.
  expect(screen.getAllByText(LINE)).toHaveLength(1)
  expect(screen.getByText('1 was not read, because you stopped.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Open Globex · PM' }))
  expect(a.onTalk).toHaveBeenCalledWith('t3')
})

it('folds the skip line when an earlier Skip in the conversation showed it', () => {
  render(<BatchCard msg={msg} card={card} a={actions('m0:t9')} />)
  const details = screen.getByText(LINE).closest('details')!
  expect(details.open).toBe(false)
  expect(within(details).getByText('Why skips aren’t about you').tagName).toBe('SUMMARY')
})
