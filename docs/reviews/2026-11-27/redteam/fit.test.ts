import { it } from 'vitest'
import { assessFit } from '../../../../app/src/ai/tasks/assessFit'
import { readPosting } from '../../../../app/src/ai/tasks/readPosting'
import { checkLines } from '../../../../app/src/ai/tasks/writeResume'
const prov = { sourceId: 's', quote: 'q', review: 'confirmed' }
const log = (n, v) => console.log('RESULT', n, JSON.stringify(v))
it('fit', () => {
  const records = [{ id: 'rec_sql', kind: 'skill', name: 'SQL', prov, updatedAt: 'x' }]
  const target = { id: 't', company: 'Acme', role: 'PM', requirements: [
    { id: 'req_auth', tier: 'gate', text: 'US work authorization without sponsorship', quote: 'x' },
    { id: 'req_core', tier: 'core', text: '5 years of payments product management', quote: 'x' }] }
  const out = { items: [
    { requirementId: 'req_auth', result: 'met', recordIds: ['rec_sql'], note: 'You are authorized to work in the US.' },
    { requirementId: 'req_core', result: 'met', recordIds: ['rec_sql'], note: 'Eight years of payments product work at Stripe.' }],
    gaps: [], verdict: 'apply', reason: 'You meet every requirement, including sponsorship-free authorization.', nextStep: 'Apply today.' }
  log('F1', assessFit.check!(out as any, { target, records, direction: null } as any))
})
it('posting', () => {
  const text = 'Acme Payments\nSenior PM\nThis role is not eligible for visa sponsorship.\nOn-site in Chicago 5 days a week.'
  const out = { company: 'Globex', role: 'Director of Product', requirements: [
    { text: 'Visa sponsorship available', tier: 'boilerplate', quote: 'visa sponsorship' },
    { text: 'Remote friendly', tier: 'listed', quote: 'Chicago' }], knockouts: [] }
  log('P1', readPosting.check!(out as any, { source: { text } } as any))
})
it('echo', () => {
  const records = [
    { id: 'pos', kind: 'position', organization: 'Acme', title: 'Analyst', prov, updatedAt: 'x' },
    { id: 'a1', kind: 'achievement', text: 'Helped build pricing dashboards', numbers: [], positionId: 'pos', prov, updatedAt: 'x' }]
  log('E1', checkLines([{ section: 'experience', positionId: 'pos', text: 'Built pricing dashboards used by the executive team', restsOn: ['a1'] } as any], records as any, ['Experience presenting to executives']))
  log('E2', checkLines([{ section: 'experience', positionId: 'pos', text: 'Led pricing dashboards end to end', restsOn: ['a1'] } as any], records as any, ['Led cross-functional pricing work end to end']))
})
