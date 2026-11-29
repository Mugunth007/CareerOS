import { checkAnswer } from '../../ai/task'
import { assessFit, type FitAnswer } from '../../ai/tasks/assessFit'
import { writeResume, type LeftOut } from '../../ai/tasks/writeResume'
import { arrange, type Arranged } from '../../export/resumeModel'
import type { FitRead, Rec, ResumeDoc, Target } from '../../model/types'
import { SAMPLE_PEOPLE, type SamplePerson } from './samplePeople'
import {
  APPLY_FIT_ANSWER,
  APPLY_RESUME_ANSWER,
  SAMPLE_APPLY,
  SAMPLE_RECORDS,
  SAMPLE_SKIP,
  SKIP_FIT_ANSWER
} from './sampleData'

export interface SampleJob {
  target: Target
  fit: FitAnswer
  /** The tailored resume, as the check left it, and the lines it left out with why. Only for a job worth applying to. */
  resume?: { page: Arranged; left: LeftOut[] }
}
export interface Sample {
  records: Rec[]
  jobs: SampleJob[]
}

const fitFor = (target: Target, raw: unknown, records: Rec[] = SAMPLE_RECORDS): FitAnswer => {
  const out = checkAnswer(assessFit, raw, { target, records, direction: null })
  if (!out) throw new Error(`sample fit for ${target.id} does not match the schema`)
  return out
}

/**
 * The sample, worked out fresh each time: the answers written ahead of time go through the same schema and checks as a
 * real answer from Claude (`checkAnswer`), and the resume is laid out by the same code as a real one. Nothing is sent
 * to Claude and nothing is read from or written to the person's store.
 */
export function buildSample(): Sample {
  const applyFit = fitFor(SAMPLE_APPLY, APPLY_FIT_ANSWER)
  const fit: FitRead = { ...applyFit, id: 'sample_fit', targetId: SAMPLE_APPLY.id, createdAt: '' }
  const written = checkAnswer(writeResume, APPLY_RESUME_ANSWER, { target: SAMPLE_APPLY, fit, records: SAMPLE_RECORDS })
  if (!written) throw new Error('sample resume does not match the schema')
  const doc: ResumeDoc = {
    id: 'sample_resume_doc',
    targetId: SAMPLE_APPLY.id,
    createdAt: '',
    lines: written.lines.map((l, i) => ({ ...l, id: `sample_line_${i}`, needsConfirm: l.needsConfirm ?? false }))
  }
  return {
    records: SAMPLE_RECORDS,
    jobs: [
      {
        target: SAMPLE_APPLY,
        fit: applyFit,
        resume: { page: arrange(doc, SAMPLE_RECORDS), left: written.left ?? [] }
      },
      { target: SAMPLE_SKIP, fit: fitFor(SAMPLE_SKIP, SKIP_FIT_ANSWER) }
    ]
  }
}

/** Someone like me (PRD 6.2): one made-up person and one job, the fit read checked like a real answer. */
export interface OtherSample {
  id: SamplePerson['id']
  records: Rec[]
  jobs: SampleJob[]
}
export const buildOthers = (): OtherSample[] =>
  SAMPLE_PEOPLE.map((p) => ({
    id: p.id,
    records: p.records,
    jobs: [{ target: p.target, fit: fitFor(p.target, p.fit, p.records) }]
  }))
