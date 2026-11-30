import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { byteLength } from '../../ai/size'
import { runTask } from '../../ai/task'
import { assessFit } from '../../ai/tasks/assessFit'
import { readPosting } from '../../ai/tasks/readPosting'
import { readResume } from '../../ai/tasks/readResume'
import type { Source } from '../../model/types'
import fitAnswer from '../../../fixtures/ai/assessFit.acme.json'
import postingAnswer from '../../../fixtures/ai/readPosting.acme.json'
import resumeAnswer from '../../../fixtures/ai/readResume.jordan.json'
import { fakeRuntime } from '../builders'
import { RESUME_RECORDS, TARGET } from '../fixtures/resumeFixtures'

// Phase 0 (#276, step 5): the prompt bytes of one call of each task the first path makes, as the cost proxy
// (discovery 10.4). Each task runs through runTask on fakeRuntime with the Jordan Rivera fixtures, and the bytes are
// those of the prompt the runtime was handed, in UTF-8, as the platform counts them.

const fixture = (path: string) => readFileSync(join(__dirname, '../../../fixtures', path), 'utf8')
const source = (kind: Source['kind'], name: string, text: string): Source => ({
  id: `src_${kind}`,
  kind,
  name,
  text,
  addedAt: '2026-11-29T00:00:00.000Z'
})

describe('prompt bytes per call (#276)', () => {
  it('records the bytes of readResume, readPosting and assessFit', async () => {
    const rt = fakeRuntime({
      ai: { readResume: resumeAnswer, readPosting: postingAnswer, assessFit: fitAnswer }
    })
    const resume = source('resume', 'resume.txt', fixture('jordan/resume.txt'))
    const posting = source('posting', 'Pasted posting', fixture('postings/acme-senior-pm.txt'))
    await runTask(rt, readResume, { source: resume })
    await runTask(rt, readPosting, { source: posting })
    await runTask(rt, assessFit, { target: TARGET, records: RESUME_RECORDS, direction: null })

    const rows = (['readResume', 'readPosting', 'assessFit'] as const).map((task) => {
      expect(rt.asked[task]).toHaveLength(1)
      return { task, bytes: byteLength(rt.asked[task][0]) }
    })
    const input = { readResume: byteLength(resume.text), readPosting: byteLength(posting.text) }
    console.log(
      `PROMPT-BYTES #276: ${rows.map((r) => `${r.task} ${r.bytes}`).join(', ')} bytes a call ` +
        `(resume text ${input.readResume}, posting text ${input.readPosting}, ` +
        `assessFit over ${RESUME_RECORDS.length} records and ${TARGET.requirements.length} requirements)`
    )
    // Each prompt carries its whole input, and all three together fit one call's 262,144-byte cap many times over.
    expect(rows[0].bytes).toBeGreaterThan(input.readResume)
    expect(rows[1].bytes).toBeGreaterThan(input.readPosting)
    expect(rows.reduce((n, r) => n + r.bytes, 0)).toBeLessThan(262_144)
  })
})
