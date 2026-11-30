// readJobs@1 (docs/specs/chat.md, "Several links"): the workflow that reads several pasted jobs, one step per job. The
// chat store gives it the step itself, as reading a job posts its card in the conversation.
import type { Id } from '../../model/types'
import type { Step, StepContext, StepResult, Workflow } from '../../workflows/workflow'

/** What one step reads: a link, or where pasted posting text is (never the text itself). */
export type JobInput = { url: string } | { messageId: Id; block: number }

export const READ_JOBS = { id: 'readJobs', version: 1 } as const

/** A short, stable hash of a link (FNV-1a), so a step's key says what it reads without the whole address. */
function hashOf(text: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  return (h >>> 0).toString(16).padStart(8, '0')
}

/** One step per job, keyed by what it reads, in the order pasted. */
function planJobs(jobs: JobInput[]): Step[] {
  return jobs.map((input) => ({
    key: `${'url' in input ? hashOf(input.url) : `${input.messageId}.${input.block}`}:readJob@1`,
    input
  }))
}

export function readJobsWorkflow(
  runStep: (step: Step, ctx: StepContext, signal: AbortSignal) => Promise<StepResult>
): Workflow<JobInput[]> {
  return { ...READ_JOBS, plan: planJobs, runStep }
}
