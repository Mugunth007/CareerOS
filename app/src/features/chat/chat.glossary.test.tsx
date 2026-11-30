// "What does this mean?" on every card that uses a term a reader may not know (#310, docs/design/SYSTEM.md §9): one
// stored conversation holds each card, and each card's disclosure lists its terms from the one GLOSSARY.
import { cleanup, fireEvent, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it } from 'vitest'
import type { Message, Rec } from '../../model/types'
import { AT, aConversation, aDraft, aFirstWeek, aLearningPlan } from '../../test/builders'
import { RECORDS, TARGET } from '../../test/fixtures/fitFixtures'
import { chatLog as log, openChat } from '../../test/screens/chat'
import { GLOSSARY, WHAT_IT_MEANS, type GlossaryKey } from '../messages'

const SHORT: Rec = {
  id: 'rec_pos_short',
  kind: 'position',
  organization: 'Brief Co',
  title: 'Product Analyst',
  start: '2020-01',
  end: '2020-06',
  prov: { sourceId: 'src_resume', quote: 'q', review: 'confirmed' },
  updatedAt: AT
}
const card = (id: string, c: unknown): Message =>
  ({ id, at: AT, from: 'coach', coach: 'career', blocks: [{ kind: 'card', card: c }] }) as Message

/** Each card type with a glossary entry, the card that shows it and the kind it is found by. */
const CARDS: { key: GlossaryKey; kind: RegExp; card: unknown; also?: GlossaryKey; nth?: number }[] = [
  { key: 'facts', kind: /^Facts found/, card: { type: 'facts', sourceId: 'src_resume' } },
  { key: 'job', kind: /^Job$/, card: { type: 'job', targetId: TARGET.id } },
  {
    key: 'question',
    kind: /^Question for you$/,
    card: { type: 'question', targetId: TARGET.id, check: 'work', key: 'work-authorization' }
  },
  {
    key: 'questions',
    kind: /^Questions for this job$/,
    card: { type: 'questions', targetId: TARGET.id, items: [{ check: 'work', key: 'work-authorization' }] }
  },
  { key: 'work-questions', kind: /^Work permits$/, card: { type: 'work-questions' } },
  { key: 'fit', kind: /^Fit read$/, card: { type: 'fit', targetId: TARGET.id } },
  { key: 'batch', kind: /^Batch summary$/, card: { type: 'batch', total: 1, tried: 1, targetIds: [TARGET.id] } },
  { key: 'shortlist', kind: /^This week’s shortlist$/, card: { type: 'shortlist' } },
  { key: 'gaps', kind: /^Gaps across jobs$/, card: { type: 'gaps' } },
  { key: 'bridge', kind: /^Your words$/, card: { type: 'bridge', recordId: 'rec_ach_pricing', gap: 'Payments' } },
  { key: 'bridge-offer', kind: /^Your words$/, nth: 1, card: { type: 'bridge-offer', sourceId: 'src_resume' } },
  { key: 'roles', kind: /^Roles that fit$/, card: { type: 'roles' } },
  { key: 'skill-map', kind: /^Skill map$/, card: { type: 'skill-map' } },
  { key: 'aliases', kind: /^Other spellings$/, card: { type: 'aliases', recordId: 'rec_pos_senior' } },
  { key: 'career-break', kind: /^Add a career break$/, card: { type: 'career-break' } },
  { key: 'plan', kind: /^Learning plan$/, card: { type: 'plan', planId: 'plan_learn' } },
  { key: 'first-week', kind: /^First-week plan$/, card: { type: 'first-week', planId: 'plan_week' } },
  ...(['who', 'referral', 'informational', 'follow-up', 'school'] as const).map((k) => ({
    key: 'draft' as const,
    also: `draft:${k}` as const,
    kind: /^Draft message · /,
    nth: ['who', 'referral', 'informational', 'follow-up', 'school'].indexOf(k),
    card: { type: 'draft', draftId: `draft_${k}` }
  })),
  {
    key: 'contact',
    kind: /^Contact, from your words$/,
    card: { type: 'contact', quote: 'Priya Shah works at Acme', name: 'Priya Shah', company: 'Acme' }
  },
  { key: 'flags', kind: /^Things a reader may ask about$/, card: { type: 'flags', notes: [] } }
]

beforeEach(() => {
  window.innerWidth = 1280
})
afterEach(cleanup)

async function open() {
  const conv = aConversation({
    id: 'conv_terms',
    messages: [...CARDS.map((c, i) => card(`m${i}`, c.card)), card('m_support', { type: 'wellbeing' })]
  })
  await openChat({
    id: conv.id,
    data: {
      // A role under a year, so Things a reader may ask about has a row.
      records: [...RECORDS, SHORT],
      targets: [TARGET],
      sources: [{ id: 'src_resume', kind: 'resume', name: 'Resume', text: 't', addedAt: AT }],
      fitReads: [
        {
          id: 'fit_1',
          targetId: TARGET.id,
          createdAt: AT,
          items: [{ requirementId: 'req_payments', result: 'new', recordIds: [], note: 'n' }],
          gaps: ['req_payments'],
          verdict: 'apply-with-referral',
          reason: 'r'
        }
      ],
      plans: [
        aLearningPlan({ id: 'plan_learn', targetIds: [TARGET.id] }),
        aFirstWeek({ id: 'plan_week', madeIn: { id: conv.id, title: conv.title } })
      ],
      drafts: (['who', 'referral', 'informational', 'follow-up', 'school'] as const).map((kind) =>
        aDraft({ id: `draft_${kind}`, kind, targetId: TARGET.id })
      ),
      conversations: [conv]
    }
  })
}

const cardsOf = (kind: RegExp) =>
  within(log())
    .queryAllByText(kind, { selector: '.ui-card-kind' })
    .map((k) => k.closest('.ui-card') as HTMLElement)

it('puts "What does this mean?" on every card the glossary names, listing that card’s terms', async () => {
  await open()
  for (const c of CARDS) {
    const el = cardsOf(c.kind)[c.nth ?? 0]
    expect(el, c.also ?? c.key).toBeTruthy()
    const more = within(el).getByText(WHAT_IT_MEANS, { selector: 'summary' })
    fireEvent.click(more)
    for (const term of [...(GLOSSARY[c.key] ?? []), ...(c.also ? (GLOSSARY[c.also] ?? []) : [])])
      expect(within(el).getByText(term), `${c.key}: ${term}`).toBeTruthy()
  }
})

it('shows no disclosure on a card the glossary has no entry for', async () => {
  await open()
  const [support] = cardsOf(/^Support$/)
  expect(within(support).queryByText(WHAT_IT_MEANS)).toBeNull()
})

it('has a test card for every card type the glossary names', () => {
  const tested = new Set<string>(CARDS.flatMap((c) => [c.key, c.also ?? c.key]))
  for (const k of Object.keys(GLOSSARY)) expect(tested.has(k), k).toBe(true)
})
