import { describe, expect, it } from 'vitest'
import { sentenceSplitter } from './sentences'

/** Feeds the deltas in order and returns what each push gave, then what end gave. */
function feed(...deltas: string[]) {
  const s = sentenceSplitter()
  const pushed = deltas.map((d) => s.push(d))
  const ended = s.end()
  return { pushed, ended, all: [...pushed.flat(), ...ended] }
}
const split = (text: string) => {
  const s = sentenceSplitter()
  return [...s.push(text), ...s.end()]
}

describe('sentenceSplitter', () => {
  it('ends a sentence at . ! or ? followed by a space, a newline or the end', () => {
    expect(split('One. Two! Three?\nFour.')).toEqual(['One.', 'Two!', 'Three?', 'Four.'])
  })

  it('ends a sentence at a blank line, even without a stop', () => {
    expect(split('A heading\n\nThe body. More\nof it')).toEqual(['A heading', 'The body.', 'More\nof it'])
  })

  it('returns a sentence from push once the text after it shows no marker follows, and the rest from end', () => {
    const { pushed, ended } = feed('You led it. ', 'It grew', ' fast.')
    expect(pushed).toEqual([[], ['You led it.'], []])
    expect(ended).toEqual(['It grew fast.'])
  })

  it('joins a sentence split across deltas mid-word', () => {
    expect(feed('You le', 'd the migr', 'ation. Then', ' more.').all).toEqual(['You led the migration.', 'Then more.'])
  })

  it('joins a marker split across deltas, and never splits inside it', () => {
    const { pushed, all } = feed('You led it [f:rec_', 'ach.pri', 'cing]. Next [', 'f:rec_1].')
    expect(pushed[0]).toEqual([])
    expect(all).toEqual(['You led it [f:rec_ach.pricing].', 'Next [f:rec_1].'])
  })

  it('waits on a stop at the end of a delta, so a decimal cut in two is not split', () => {
    const { pushed, all } = feed('Conversion rose 3', '.', '5 points. Then')
    expect(pushed).toEqual([[], [], ['Conversion rose 3.5 points.']])
    expect(all).toEqual(['Conversion rose 3.5 points.', 'Then'])
  })

  it('does not split at a decimal, a common abbreviation or initials', () => {
    expect(
      split('It added $2.4M ARR, e.g. in Q3. Ask Dr. Lee at Acme Inc. about it. I.e. the U.S. team. Done.')
    ).toEqual(['It added $2.4M ARR, e.g. in Q3.', 'Ask Dr. Lee at Acme Inc. about it.', 'I.e. the U.S. team.', 'Done.'])
  })

  it('does not split inside a URL, even across deltas, but does at the stop after it', () => {
    expect(feed('See https://example.com/a', '.b?c=1!d. Then', ' go.').all).toEqual([
      'See https://example.com/a.b?c=1!d.',
      'Then go.'
    ])
  })

  it('keeps a marker just after the stop with that sentence, even when it comes in the next delta', () => {
    expect(split('You led it. [f:rec_1] It grew. [f:rec_2][f:rec_3] Then.[f:rec_4] Done.')).toEqual([
      'You led it. [f:rec_1]',
      'It grew. [f:rec_2][f:rec_3]',
      'Then.[f:rec_4]',
      'Done.'
    ])
    const { pushed, all } = feed('You led it. ', '[f:re', 'c_1] Next.')
    expect(pushed).toEqual([[], [], ['You led it. [f:rec_1]']])
    expect(all).toEqual(['You led it. [f:rec_1]', 'Next.'])
  })

  it('keeps a malformed marker with its sentence, for the marker check to fail', () => {
    expect(split('You list SQL [f rec 1]. Fine.')).toEqual(['You list SQL [f rec 1].', 'Fine.'])
  })

  it('keeps closing quotes and brackets with their sentence', () => {
    expect(split('They said "ship it." (Then it shipped.) Done')).toEqual([
      'They said "ship it."',
      '(Then it shipped.)',
      'Done'
    ])
  })

  it('gives nothing for empty or blank text', () => {
    expect(feed('', '  \n\n ', '').all).toEqual([])
  })
})
