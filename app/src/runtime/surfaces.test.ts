import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CHAT_DECIDED, GUIDED_FOR_GOOD } from './surfaces'

const report = readFileSync(join(__dirname, '../../../docs/proofs/PHASE-0.md'), 'utf8')
const summary = report.slice(report.indexOf('## Summary'), report.indexOf('\n## ', report.indexOf('## Summary') + 3))
const rows = summary
  .split('\n')
  .filter((l) => l.startsWith('| ') && !l.startsWith('| Surface') && !l.startsWith('|---'))

describe('the surfaces and their modes (#334)', () => {
  it('match the phase 0 report’s Summary', () => {
    expect(rows.filter((r) => r.includes('| **chat** |'))).toHaveLength(CHAT_DECIDED.length)
    expect(rows.filter((r) => /\|\s*\*\*guided for good\*\*/i.test(r))).toHaveLength(GUIDED_FOR_GOOD.length)
    expect(rows.find((r) => r.includes('| **chat** |'))).toMatch(/desktop app \(desktop chat\), paid plan/)
  })
})
