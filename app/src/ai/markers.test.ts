import { describe, expect, it } from 'vitest'
import { readMarkers } from './markers'

describe('readMarkers', () => {
  it('reads each marker into a record id, once, and returns the sentence without them', () => {
    expect(readMarkers('You led the Kafka migration [f:rec_8x2k] [f:rec_9] [f:rec_8x2k].')).toEqual({
      ok: true,
      text: 'You led the Kafka migration.',
      facts: ['rec_8x2k', 'rec_9']
    })
  })

  it('reads a marker after the stop', () => {
    expect(readMarkers('You led it. [f:rec_1]')).toEqual({ ok: true, text: 'You led it.', facts: ['rec_1'] })
  })

  it('reads a marker mid-sentence and keeps the spacing', () => {
    expect(readMarkers('You led pricing [f:rec_1], then dashboards [f:rec_2].')).toEqual({
      ok: true,
      text: 'You led pricing, then dashboards.',
      facts: ['rec_1', 'rec_2']
    })
  })

  it('gives no ids for a sentence with no markers, and leaves other brackets alone', () => {
    expect(readMarkers('Most postings list [fact] checks.')).toEqual({
      ok: true,
      text: 'Most postings list [fact] checks.',
      facts: []
    })
  })

  it.each([
    'You list SQL [f:].',
    'You list SQL [f rec_1].',
    'You list SQL [f:rec 1].',
    'You list SQL [F:rec_1].',
    'You list SQL [f:rec_1'
  ])('fails a malformed marker with the marker rule: %s', (s) => {
    expect(readMarkers(s)).toEqual({ ok: false, rule: 'marker' })
  })

  it('fails the sentence when one marker is malformed, even if another is good', () => {
    expect(readMarkers('You list SQL [f:rec_1] [f:].')).toEqual({ ok: false, rule: 'marker' })
  })
})
