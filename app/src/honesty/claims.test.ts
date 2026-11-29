import { describe, expect, it } from 'vitest'
import { aRecord } from '../test/builders'
import { checkClaims } from './claims'

const role = aRecord('position', { id: 'rec_pos', organization: 'Northwind', title: 'Analyst' })
const kafka = aRecord('achievement', {
  id: 'rec_ach',
  text: 'Moved billing to Kafka, cutting costs 20%',
  numbers: ['20%']
})
const gone = aRecord('skill', { id: 'rec_rej', name: 'Go', review: 'rejected' })
const records = [role, kafka, gone]

describe('checkClaims', () => {
  it('keeps a sentence whose words are in the facts it cites, and lists those facts', () => {
    const out = checkClaims(
      [{ text: 'Your facts include your role as Analyst at Northwind.', facts: ['rec_pos'] }],
      records
    )
    expect(out.items).toEqual([{ text: 'Your facts include your role as Analyst at Northwind.', facts: ['rec_pos'] }])
    expect(out.leftOut).toEqual([])
    expect(out.checkedAgainst).toEqual(['rec_pos'])
  })

  it('keeps general sentences that cite nothing, and they are checked against no facts', () => {
    const out = checkClaims([{ text: 'I can help with jobs and your next step.', facts: [] }], records)
    expect(out.items).toHaveLength(1)
    expect(out.checkedAgainst).toEqual([])
  })

  it.each([
    ['a figure not in the facts', 'You cut costs 40% at Northwind.', ['rec_ach'], 'number-not-in-records'],
    ['a name not in the facts', 'You led the Globex migration.', ['rec_pos'], 'term-not-in-records'],
    ['a fact that does not exist', 'You were an Analyst.', ['rec_nope'], 'unknown-record'],
    ['a rejected fact', 'You know Go.', ['rec_rej'], 'rejected-record']
  ])('drops a sentence with %s and keeps only the rule', (_, text, facts, rule) => {
    const out = checkClaims([{ text, facts }], records)
    expect(out.items).toEqual([])
    expect(out.leftOut).toEqual([{ rule }])
    expect(JSON.stringify(out)).not.toContain(text)
    expect(out.checkedAgainst).toEqual([])
  })

  it('checks each sentence on its own and cites each fact once', () => {
    const out = checkClaims(
      [
        { text: 'You moved billing to Kafka.', facts: ['rec_ach', 'rec_ach'] },
        { text: 'You cut costs 90%.', facts: ['rec_ach'] },
        { text: 'You were an Analyst at Northwind.', facts: ['rec_pos'] },
        { text: '  ', facts: [] }
      ],
      records
    )
    expect(out.items.map((i) => i.text)).toEqual(['You moved billing to Kafka.', 'You were an Analyst at Northwind.'])
    expect(out.items[0].facts).toEqual(['rec_ach'])
    expect(out.leftOut).toEqual([{ rule: 'number-not-in-records' }])
    expect(out.checkedAgainst).toEqual(['rec_ach', 'rec_pos'])
  })
})
