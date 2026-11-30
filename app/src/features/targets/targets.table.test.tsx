// Design 21 (#209): the Jobs table's columns, the "Needs your OK" tag, and paste many.
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { FitRead, Rec } from '../../model/types'
import { AT, aRecord, aTarget } from '../../test/builders'
import { jobVerdict } from '../../domain/dealBreakers'
import { JobsTable } from './JobsTable'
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
      'Apply Needs your OK',
      'Kubernetes in production',
      'Follow up a week after you apply',
      '2026-11-10',
      'Not yet',
      'Due now'
    ])
    expect(
      within(table)
        .getByRole('link', { name: /^Needs your OK: the read for .* rests on facts you haven't confirmed/ })
        .getAttribute('href')
    ).toBe('#/profile')
    expect(within(table).getByRole('link', { name: 'Acme · PM' }).getAttribute('href')).toBe('#/targets/t1')
  })
})

describe('paste many', () => {
  it('takes each link once, in order, at most ten', () => {
    const many = Array.from({ length: 12 }, (_, i) => `https://jobs.example.test/${i}`)
    expect(linksOf(`${many.join('\n')}\nhttps://jobs.example.test/0`)).toEqual(many.slice(0, 10))
    expect(linksOf('no links here')).toEqual([])
  })
})
