// The Skill coach's rules, by code (docs/specs/skills.md): plans' search steps and the fixed phrases that ask what to
// learn. Gap kinds and gaps across jobs are tested in domain/gaps.test.ts.
import { describe, expect, it } from 'vitest'
import { aTarget } from '../../test/builders'
import { asksAboutLearning, meanwhileSteps, planSteps } from './skill'

describe('a plan’s steps', () => {
  it('names the jobs that ask for the gap, and has fixed steps with no course or link', () => {
    const steps = planSteps('Terraform', ['Acme', 'Globex', 'Acme'])
    expect(steps[0]).toBe('Read how Acme and Globex describe Terraform, and write down the tasks it covers.')
    expect(steps.join(' ')).not.toMatch(/https?:|course|provider/i)
  })
  it('keeps a fixed search step of each kind when no job fits', () => {
    expect(meanwhileSteps([aTarget({ status: 'Rejected' })])).toEqual([
      'ask two or three people who they know at a company on your list.',
      'look at one new job and decide whether to apply.',
      'follow up on any application with no reply after a week.'
    ])
  })
})

describe('asking what to learn', () => {
  it('matches only fixed phrases', () => {
    for (const t of [
      'What should I learn first?',
      'what do i study next',
      'Can you make a learning plan?',
      'my skill gaps'
    ])
      expect(asksAboutLearning(t), t).toBe(true)
    for (const t of ['I learned a lot at Acme', 'Should I apply?', 'What should I wear to the interview?'])
      expect(asksAboutLearning(t), t).toBe(false)
  })
})
