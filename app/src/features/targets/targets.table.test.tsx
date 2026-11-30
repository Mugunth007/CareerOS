// Design 21 (#209): the Jobs table's columns, the "Needs your OK" tag, the suggestions from Today (#301), and paste
// many.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { FitRead, Rec } from '../../model/types'
import { AT, aRecord, aTarget } from '../../test/builders'
import { jobVerdict } from '../../domain/dealBreakers'
import { nextActions } from '../../domain/nextActions'
import { CanvasContext } from '../canvas'
import { JobsTable, Suggestions } from './JobsTable'
import { linksOf } from './PasteMany'

afterEach(cleanup)
const TODAY = new Date('2026-11-28T12:00:00Z')

describe('the Jobs table', () => {
  it('has a column for each thing a search is run from, and tags a read that rests on unconfirmed facts', () => {
    const acme = aTarget({
      id: 't1',
      company: 'Acme',
      role: 'PM',
      location: 'Remote',
      tier: 1,
      status: 'Applied',
      statusSince: '2026-11-10',
      nextStep: 'Follow up a week after you apply',
      requirements: [{ id: 'r1', text: 'Kubernetes in production', tier: 'core', quote: 'q' }]
    })
    const sql: Rec = aRecord('skill', { id: 'rec_sql', name: 'SQL', review: 'unreviewed' })
    const fit: FitRead = {
      id: 'f1',
      targetId: 't1',
      createdAt: AT,
      items: [{ requirementId: 'r1', result: 'partly', recordIds: ['rec_sql'], note: '' }],
      gaps: ['r1'],
      verdict: 'apply',
      reason: 'r'
    }
    render(
      <JobsTable
        targets={[acme]}
        verdictOf={() => jobVerdict(acme, fit, [sql], [], null, TODAY)}
        fits={new Map([['t1', fit]])}
        records={[sql]}
        today={TODAY}
      />
    )
    const table = screen.getByRole('table', { name: 'Your jobs at a glance' })
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((h) => h.textContent)
    ).toEqual(['Job', 'Tier', 'Verdict', 'Top gap', 'Next step', 'Applied', 'Replied', 'Follow-up'])
    const cells = within(within(table).getAllByRole('row')[1])
      .getAllByRole('cell')
      .map((c) => c.textContent)
    expect(cells).toEqual([
      '1 · Apply this week',
      'Apply 1 fact needs your OK',
      'Kubernetes in production',
      "Follow up with Acme if you haven't heard back",
      '2026-11-10',
      'Not yet',
      'Due now'
    ])
    expect(
      within(table)
        .getByRole('link', {
          name: /^1 fact needs your OK: the read for Acme · PM rests on a fact you haven't confirmed/
        })
        .getAttribute('href')
    ).toBe('#/profile')
    expect(within(table).getByRole('link', { name: 'Acme · PM' }).getAttribute('href')).toBe('#/targets/t1')
  })
})

describe('the "Needs your OK" tag (#301)', () => {
  const recs: Rec[] = ['a', 'b', 'c'].map((x) =>
    aRecord('skill', { id: `rec_${x}`, name: x.toUpperCase(), review: x === 'b' ? 'confirmed' : 'unreviewed' })
  )
  const job = aTarget({ id: 't1', company: 'Acme', role: 'PM' })
  const fit: FitRead = {
    id: 'f1',
    targetId: 't1',
    createdAt: AT,
    items: [
      { requirementId: 'r1', result: 'met', recordIds: ['rec_b', 'rec_c'], note: '' },
      { requirementId: 'r2', result: 'partly', recordIds: ['rec_a', 'rec_c'], note: '' }
    ],
    gaps: [],
    verdict: 'apply',
    reason: 'r'
  }
  it('says how many facts need the OK, and opens Details on the first', () => {
    const canvas = { open: vi.fn(), close: vi.fn() }
    render(
      <CanvasContext.Provider value={canvas}>
        <JobsTable
          targets={[job]}
          verdictOf={() => jobVerdict(job, fit, recs, [], null, TODAY)}
          fits={new Map([['t1', fit]])}
          records={recs}
          today={TODAY}
        />
      </CanvasContext.Provider>
    )
    const tag = screen.getByRole('button', { name: /^2 facts need your OK: the read for Acme · PM rests on facts/ })
    expect(tag.textContent).toBe('2 facts need your OK')
    fireEvent.click(tag)
    expect(canvas.open).toHaveBeenCalledWith({ kind: 'fact', id: 'rec_c' })
  })
})

describe('suggestions from Today (#301)', () => {
  it("shows up to three of Today's items as links, in Today's order and words", () => {
    const req = [{ id: 'r1', text: 'SQL', tier: 'core' as const, quote: 'SQL' }]
    const targets = [
      aTarget({ id: 'a', company: 'Acme', role: 'PM', tier: 1, requirements: req }),
      aTarget({ id: 'b', company: 'Globex', role: 'GPM', tier: 2, status: 'Applied', statusSince: '2026-11-01' }),
      aTarget({ id: 'c', company: 'Initech', role: 'Lead', tier: 2, requirements: req }),
      aTarget({ id: 'd', company: 'Umbrella', role: 'PM', tier: 2, requirements: req })
    ]
    const sql = aRecord('skill', { id: 'rec_sql', name: 'SQL', review: 'unreviewed' })
    const resumes = [
      {
        id: 'res_a',
        targetId: 'a',
        createdAt: AT,
        lines: [{ id: 'l1', section: 'skills' as const, text: 'SQL', restsOn: ['rec_sql'], needsConfirm: false }]
      }
    ]
    const actions = nextActions({ targets, records: [sql], resumes, today: '2026-11-28', fits: [] })
    render(<Suggestions actions={actions} />)
    const links = within(screen.getByRole('navigation', { name: 'Suggestions from Today' })).getAllByRole('link')
    expect(links.map((l) => [l.textContent, l.getAttribute('href')])).toEqual([
      ['Confirm 1 fact your resume for Acme relies on', '#/profile'],
      ["Follow up with Globex if you haven't heard back", '#/targets/b'],
      ['Read the fit for PM at Acme', '#/targets/a']
    ])
  })

  it('shows nothing when Today has nothing', () => {
    const { container } = render(<Suggestions actions={[]} />)
    expect(container.textContent).toBe('')
  })
})

describe('paste many', () => {
  it('takes each link once, in order, at most ten', () => {
    const many = Array.from({ length: 12 }, (_, i) => `https://jobs.example.test/${i}`)
    expect(linksOf(`${many.join('\n')}\nhttps://jobs.example.test/0`)).toEqual(many.slice(0, 10))
    expect(linksOf('no links here')).toEqual([])
  })
})
