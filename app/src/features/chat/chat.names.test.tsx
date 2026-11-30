// Every action on the page has its own name (design review P1 item 15, #291): a screen reader user who lists the
// buttons and links hears each once, so two cards' "Open" or "Copy" must say which item they act on.
import { cleanup, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import type { Conversation, Draft, FitRead, Target } from '../../model/types'
import { AT, aConversation, aTarget } from '../../test/builders'
import { RECORDS, TARGET } from '../../test/fixtures/fitFixtures'
import { openChat } from '../../test/screens/chat'

const GLOBEX: Target = aTarget({ id: 'tgt_globex', company: 'Globex', role: 'Product Manager', requirements: [] })
const read = (targetId: string, verdict: FitRead['verdict'], gaps: string[]): FitRead => ({
  id: `fit_${targetId}`,
  targetId,
  createdAt: AT,
  items: [],
  gaps,
  verdict,
  reason: 'r'
})
const DRAFT: Draft = {
  id: 'draft_1',
  kind: 'who',
  targetId: TARGET.id,
  facts: [],
  leftOut: [],
  createdAt: AT,
  updatedAt: AT
}
const coach = (id: string, card: unknown) => ({
  id,
  at: AT,
  from: 'coach' as const,
  coach: 'career' as const,
  blocks: [{ kind: 'card' as const, card }]
})
const CONV = aConversation({
  id: 'conv_job',
  title: 'Acme · Senior Product Manager, Payments',
  topic: { kind: 'job', targetId: TARGET.id },
  messages: [
    coach('m_fit', { type: 'fit', targetId: TARGET.id }),
    coach('m_draft', { type: 'draft', draftId: DRAFT.id }),
    coach('m_contact', { type: 'contact', quote: 'Priya Shah works at Acme', name: 'Priya Shah', company: 'Acme' }),
    coach('m_batch', { type: 'batch', total: 2, tried: 2, targetIds: [TARGET.id, GLOBEX.id] }),
    coach('m_gaps', { type: 'gaps' })
  ]
} as Partial<Conversation>)

beforeEach(() => {
  location.hash = ''
  window.innerWidth = 1280
})
afterEach(cleanup)

/** The name an action is announced by: its label, the text its label points at, or its own text. */
function nameOf(el: Element): string {
  const by = el.getAttribute('aria-labelledby')
  const named =
    el.getAttribute('aria-label') ??
    (by
      ? by
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent ?? '')
          .join(' ')
      : el.textContent)
  return (named ?? '').replace(/\s+/g, ' ').trim()
}

it('gives every button and link in a job conversation a name no other action on the page has', async () => {
  await openChat({
    id: CONV.id,
    data: {
      records: RECORDS,
      targets: [TARGET, GLOBEX],
      fitReads: [
        read(
          TARGET.id,
          'apply-with-referral',
          TARGET.requirements.slice(0, 1).map((r) => r.id)
        ),
        read(GLOBEX.id, 'apply', [])
      ],
      drafts: [DRAFT],
      conversations: [CONV]
    }
  })
  for (const kind of ['Fit read', 'Batch summary', 'Gaps across jobs', 'Contact, from your words'])
    expect(await screen.findAllByText(kind, { selector: '.ui-card-kind' })).not.toHaveLength(0)
  expect(screen.getAllByText(/^Draft message/, { selector: '.ui-card-kind' })).not.toHaveLength(0)

  // The one exception: each coach message's "About the Career coach" opens the same panel about the same coach, so
  // its name is the same action, not two actions that sound alike (#410).
  const actions = [...screen.queryAllByRole('button'), ...screen.queryAllByRole('link')].filter(
    (el) => !el.classList.contains('ui-msg-info')
  )
  const names = actions.map(nameOf)
  const twice = names.filter((n, i) => names.indexOf(n) !== i)
  expect([...new Set(twice)]).toEqual([])
})
