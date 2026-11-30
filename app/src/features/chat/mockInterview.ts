// Mock interviews (#355, docs/specs/interviews.md): a fixed flow in code with a run document, so a reload or a crash
// resumes it. One step per question: it waits until the person answers, then writes feedback. The questions, the
// answers and the feedback live in the Mock interview card in the conversation; the run keeps only the progress.
import type { Id, Interviewer, MockTurn, Run, Target } from '../../model/types'
import { StepFailed, type Workflow } from '../../workflows/workflow'
import { MOCK_GENERAL_QUESTIONS, mockQuestion } from './copy'

export const MOCK = { id: 'mockInterview', version: 1 } as const
/** The most questions one mock asks. */
export const MOCK_QUESTIONS = 5

/** The input a mock run is planned from: the message holding its card, and how many questions it has. */
export interface MockInput {
  messageId: Id
  count: number
}

/**
 * The questions for a job, by code: its core requirements first, then the rest, never a must-have only the person can
 * answer (work authorisation, where they can be based). With no job, or none left, the fixed general questions.
 */
export function mockQuestions(target?: Target | null): MockTurn[] {
  const reqs = (target?.requirements ?? []).filter((q) => q.tier !== 'gate')
  const ordered = [...reqs.filter((q) => q.tier === 'core'), ...reqs.filter((q) => q.tier !== 'core')]
  const fromJob = ordered.slice(0, MOCK_QUESTIONS).map((q) => ({ question: mockQuestion(q.text), requirementId: q.id }))
  return fromJob.length ? fromJob : MOCK_GENERAL_QUESTIONS.slice(0, MOCK_QUESTIONS).map((question) => ({ question }))
}

export interface MockHooks {
  /** The card's turn as the store holds it now; undefined when the card is gone. */
  turn(messageId: Id, i: number): MockTurn | undefined
  /** Writes feedback for an answered turn into the card. */
  feedback(run: Run, messageId: Id, i: number, signal: AbortSignal): Promise<void>
}

export function mockWorkflow(hooks: MockHooks): Workflow<MockInput> {
  return {
    ...MOCK,
    plan: ({ messageId, count }) =>
      Array.from({ length: Math.min(count, MOCK_QUESTIONS) }, (_, turn) => ({
        key: `${messageId}:q${turn}`,
        input: { messageId, turn }
      })),
    async runStep(step, { run }, signal) {
      const input = step.input
      if (!input || !('turn' in input)) throw new StepFailed('gone')
      const t = hooks.turn(input.messageId, input.turn)
      if (!t) throw new StepFailed('gone')
      // The person's turn: the run waits until they answer, however long that takes.
      if (!t.answer?.trim()) return { waiting: true }
      if (!t.feedback) await hooks.feedback(run, input.messageId, input.turn, signal)
      return { resultIds: [input.messageId] }
    }
  }
}

/** The interviewers a mock can be run with, by role name only (PRD decision 2). */
export const isInterviewer = (x: unknown): x is Interviewer =>
  typeof x === 'string' &&
  [
    'startup-cto',
    'enterprise-director',
    'gcc-engineering-head',
    'nhs-ward-manager',
    'retail-regional-manager'
  ].includes(x)
