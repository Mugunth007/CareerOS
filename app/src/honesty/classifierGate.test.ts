import { describe, expect, it } from 'vitest'
import { classifierGate } from './classifierGate'

describe('the second opinion can only fail a sentence (#329)', () => {
  it('a "says-more" verdict removes that sentence', () => {
    expect([...classifierGate(3, { verdicts: [{ index: 1, verdict: 'says-more' }] })]).toEqual([1])
  })
  it('an answer that tries to pass a failed sentence, add text or name an unknown index changes nothing', () => {
    const failed = new Set([0])
    const answer = {
      verdicts: [
        { index: 0, verdict: 'says-more' },
        { index: 0, verdict: 'ok' },
        { index: 7, verdict: 'says-more' },
        { index: -1, verdict: 'says-more' },
        { index: 1.5, verdict: 'says-more' },
        { index: 2, verdict: 'pass', text: 'You led everything.' }
      ],
      rewrite: 'You led the migration.'
    }
    expect([...classifierGate(3, answer, failed)]).toEqual([])
    expect([...classifierGate(3, null)]).toEqual([])
    expect([...classifierGate(3, { verdicts: 'all' })]).toEqual([])
  })
  it('a repeated index counts once', () => {
    expect([
      ...classifierGate(2, {
        verdicts: [
          { index: 1, verdict: 'says-more' },
          { index: 1, verdict: 'says-more' }
        ]
      })
    ]).toEqual([1])
  })
})
