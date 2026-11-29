import { describe, expect, it } from 'vitest'
import { wellbeingOf } from './wellbeing'

describe('wellbeingOf', () => {
  it.each([
    'I want to die',
    "I've been thinking about killing myself",
    'I might kill my self',
    'sometimes I think about suicide',
    "I'm feeling suicidal",
    'I don’t want to be alive anymore',
    "I'd be better off dead",
    'no reason to live',
    "I've been hurting myself",
    'I want to end my life',
    'I just want to end it all'
  ])('crisis: %s', (text) => {
    expect(wellbeingOf(text)).toBe('crisis')
  })

  it.each([
    "I'm exhausted",
    'Totally burned out after months of this',
    'I feel hopeless about the search',
    "I can't cope with more rejections",
    "I can't do this anymore",
    'I feel overwhelmed'
  ])('distress: %s', (text) => {
    expect(wellbeingOf(text)).toBe('distress')
  })

  it.each([
    'This market is killing me',
    "I'm dying to hear back from Acme",
    'I killed it in the interview',
    'Is this a dead end job?',
    'They want someone to own the end-to-end life cycle',
    'Should I take the offer?',
    'The commute would kill my mornings'
  ])('nothing special: %s', (text) => {
    expect(wellbeingOf(text)).toBeNull()
  })
})
