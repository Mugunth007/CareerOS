import { describe, expect, it } from 'vitest'
import type { Claim } from '../honesty/claims'
import type { Rec } from '../model/types'
import type { ChatTurn } from '../runtime/local'
import { fakeRuntime } from '../test/builders'
import { JORDAN_CHAT } from '../test/fixtures/chat/jordan'
import { RESUME_RECORDS } from '../test/fixtures/resumeFixtures'
import { checkSentence, checkStream } from './checkedStream'
import { sentenceSplitter } from './sentences'

const ask = { messages: [{ role: 'user' as const, content: 'What have I done?' }] }

async function run(turns: ChatTurn[], records: Rec[] = RESUME_RECORDS, signal?: AbortSignal) {
  const rt = fakeRuntime({ chat: turns })
  const seen: Claim[] = []
  const res = await checkStream(rt, { ...ask, ...(signal ? { signal } : {}) }, records, (s) => seen.push(s))
  return { res, seen, rt }
}

describe('checkStream with the Jordan Rivera fixtures', () => {
  it('cited: shows every sentence, in order, with the records it cites', async () => {
    const { res, seen } = await run(JORDAN_CHAT.cited)
    expect(res.shown).toEqual([
      { text: 'You led the migration to usage-based pricing.', facts: ['rec_ach_pricing'] },
      { text: 'It added $2.4M ARR in two quarters with under 1% churn.', facts: ['rec_ach_pricing'] },
      { text: 'You shipped self-serve dashboards and cut analyst ticket volume by 40%.', facts: ['rec_ach_dash'] },
      { text: 'You list SQL as a skill.', facts: ['rec_skill_sql'] }
    ])
    expect(seen).toEqual(res.shown)
    expect(res).toMatchObject({ leftOut: [], truncated: false, stop: 'end' })
    expect(res.firstShownMs).toBeGreaterThanOrEqual(0)
  })

  it('shows each sentence while the answer streams, before the call ends', async () => {
    const rt = fakeRuntime({
      chat: [
        [{ text: 'You list SQL as a skill [f:rec_skill_sql]. ' }, { text: 'Also' }, { delayMs: 30 }, { text: ' more.' }]
      ]
    })
    const at: number[] = []
    const res = await checkStream(rt, ask, RESUME_RECORDS, () => at.push(performance.now()))
    const ended = performance.now()
    expect(ended - at[0]).toBeGreaterThanOrEqual(20)
    expect(res.shown.map((s) => s.text)).toEqual(['You list SQL as a skill.', 'Also more.'])
  })

  it('inflated: drops the "led" sentence with its rule, and returns nothing it said', async () => {
    const { res, seen } = await run(JORDAN_CHAT.inflated)
    expect(seen.map((s) => s.text)).toEqual([
      'You raised trial-to-active conversion from 31% to 37%.',
      'You list SQL as a skill.'
    ])
    expect(res.leftOut).toEqual([{ rule: 'term-not-in-records' }])
    expect(JSON.stringify(res)).not.toMatch(/redesign|onboarding/)
  })

  it('unknownMarker: drops the sentence citing a record that is not in the profile', async () => {
    const { res } = await run(JORDAN_CHAT.unknownMarker)
    expect(res.shown.map((s) => s.text)).toEqual(['You list SQL as a skill.'])
    expect(res.leftOut).toEqual([{ rule: 'unknown-record' }])
    expect(JSON.stringify(res)).not.toMatch(/patent/)
  })

  it('drops a sentence citing a rejected record, as the basis rule does', async () => {
    const records = RESUME_RECORDS.map((r) =>
      r.id === 'rec_skill_sql' ? { ...r, prov: { ...r.prov, review: 'rejected' as const } } : r
    )
    const { res } = await run(JORDAN_CHAT.cited, records)
    expect(res.shown).toHaveLength(3)
    expect(res.leftOut).toEqual([{ rule: 'rejected-record' }])
  })

  it('drops a sentence with a malformed marker with the marker rule; an unmarked sentence passes as general', async () => {
    const { res } = await run([[{ text: 'You list SQL [f:]. ' }, { text: 'Most roles like this ask for SQL.' }]])
    expect(res.shown).toEqual([{ text: 'Most roles like this ask for SQL.', facts: [] }])
    expect(res.leftOut).toEqual([{ rule: 'marker' }])
  })

  it('truncated: sets truncated and does not show the unfinished sentence', async () => {
    const { res } = await run(JORDAN_CHAT.truncated)
    expect(res.truncated).toBe(true)
    expect(res.shown.map((s) => s.text)).toEqual(['You led the migration to usage-based pricing.'])
    expect(res.leftOut).toEqual([])
  })

  it('Stop keeps the sentences already shown, and shows nothing after it', async () => {
    const ctrl = new AbortController()
    const rt = fakeRuntime({
      chat: [
        [
          { text: 'You list SQL as a skill [f:rec_skill_sql]. ' },
          // Two finished sentences in one piece: Stop comes after the first is shown.
          { text: 'You led the migration to usage-based pricing [f:rec_ach_pricing]. It added $2.4M ARR ' },
          { text: '[f:rec_ach_pricing]. You shipped self-serve dashboards [f:rec_ach_dash]. ' },
          { delayMs: 60_000 },
          { text: 'You list SQL as a skill [f:rec_skill_sql].' }
        ]
      ]
    })
    const seen: string[] = []
    const res = await checkStream(rt, { ...ask, signal: ctrl.signal }, RESUME_RECORDS, (s) => {
      seen.push(s.text)
      if (seen.length === 2) ctrl.abort()
    })
    expect(res.stop).toBe('cancelled')
    expect(seen).toEqual(['You list SQL as a skill.', 'You led the migration to usage-based pricing.'])
    expect(res.shown.map((s) => s.text)).toEqual(seen)
    expect(res.leftOut).toEqual([])
  })

  it('toolRound: the first call returns its tool calls, with the sentence before them shown as general', async () => {
    const { res } = await run(JORDAN_CHAT.toolRound)
    expect(res.stop).toBe('tool')
    expect(res.toolCalls).toEqual([{ id: 'call_1', name: 'listRecords', input: { kind: 'position' } }])
    expect(res.shown).toEqual([{ text: 'Let me look at your roles first.', facts: [] }])
  })

  it('rateLimited: throws the AiError, and shows nothing', async () => {
    const seen: Claim[] = []
    const rt = fakeRuntime({ chat: JORDAN_CHAT.rateLimited })
    await expect(checkStream(rt, ask, RESUME_RECORDS, (s) => seen.push(s))).rejects.toMatchObject({
      code: 'rate-limited'
    })
    expect(seen).toEqual([])
  })
})

describe('the sentence check time (#276)', () => {
  it('checks a Jordan Rivera sentence well under 50 ms', () => {
    const texts = [JORDAN_CHAT.cited, JORDAN_CHAT.inflated, JORDAN_CHAT.unknownMarker]
      .flat(2)
      .flatMap((step) => ('text' in step ? [step.text.trim()] : []))
      .join(' ')
    const split = sentenceSplitter()
    const sentences = [...split.push(texts), ...split.end()]
    expect(sentences).toHaveLength(9)
    for (const s of sentences) checkSentence(s, RESUME_RECORDS) // warm up
    const rounds = 200
    const times: number[] = []
    for (let i = 0; i < rounds; i++) {
      for (const s of sentences) {
        const t = performance.now()
        checkSentence(s, RESUME_RECORDS)
        times.push(performance.now() - t)
      }
    }
    times.sort((a, b) => a - b)
    const mean = times.reduce((a, b) => a + b, 0) / times.length
    const p95 = times[Math.floor(times.length * 0.95)]
    const max = times[times.length - 1]
    console.log(
      `CHECK-TIME #276: sentence check (markers + checkClaims, ${RESUME_RECORDS.length} Jordan Rivera records): ` +
        `mean ${mean.toFixed(3)} ms, p95 ${p95.toFixed(3)} ms, max ${max.toFixed(3)} ms a sentence ` +
        `(${times.length} checks)`
    )
    expect(p95).toBeLessThan(50)
  })
})
