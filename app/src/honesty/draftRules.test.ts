import { describe, expect, it } from 'vitest'
import {
  asksAboutTheirWork,
  asksOnlyForName,
  asksToRefer,
  easyNo,
  hasFiller,
  hasJobLink,
  hasSummary,
  wordCount
} from './draftRules'

describe('the draft rules (PRD 9.10), on the text as it is', () => {
  it('counts words as a reader does: a link is one word, punctuation alone is none', () => {
    expect(wordCount('Hi Priya, see https://acme.example/jobs/4012 — thanks.')).toBe(5)
    expect(wordCount('')).toBe(0)
  })

  it('finds filler phrases from the resume list and the draft list, as whole words', () => {
    expect(hasFiller('I hope this finds you well.')).toBe(true)
    expect(hasFiller('I am passionate about payments.')).toBe(true)
    expect(hasFiller('I spearheaded the launch.')).toBe(true)
    expect(hasFiller('A results-driven team player.')).toBe(true)
    expect(hasFiller('I led the launch of usage-based pricing.')).toBe(false)
    expect(hasFiller('Compassionately done.')).toBe(false)
  })

  it('a “who do you know?” note asks only for a name', () => {
    const note = 'I’m looking at a Product Manager role at Acme. Do you know anyone who works there?'
    expect(asksOnlyForName(note)).toBe(true)
    expect(asksOnlyForName(`${note} Could you refer me?`)).toBe(false)
    expect(asksOnlyForName('Do you know of any jobs at Acme?')).toBe(false)
    // No question at all is no ask.
    expect(asksOnlyForName('I am looking at Acme.')).toBe(false)
    // The job's own title may hold such a word: it names the role, it doesn't ask for one.
    expect(asksOnlyForName('I’m looking at a Hiring Manager role. Do you know anyone there?', 'Hiring Manager')).toBe(
      true
    )
  })

  it('a cold note asks about their work or team, never for a job or a referral', () => {
    const ask = 'Would you have 20 minutes some time to tell me what your work on the team is like day to day?'
    expect(asksAboutTheirWork(ask)).toBe(true)
    expect(asksAboutTheirWork(`${ask} Are there any openings?`)).toBe(false)
    expect(asksAboutTheirWork('Would you refer me for the role?')).toBe(false)
    expect(asksAboutTheirWork('Thanks for your time.')).toBe(false)
  })

  it('a referral ask has one clear ask, an easy no, the job link or a requisition ID and the summary', () => {
    expect(asksToRefer('Would you be willing to refer me for it?')).toBe(true)
    expect(asksToRefer('Let me know your thoughts.')).toBe(false)
    expect(easyNo('If now isn’t a good time, that’s completely fine.')).toBe(true)
    expect(easyNo('Please reply by Friday.')).toBe(false)
    expect(hasJobLink('See boards.acme.example/jobs/4012 please', 'https://boards.acme.example/jobs/4012')).toBe(true)
    expect(hasJobLink('The requisition ID is R-48213.')).toBe(true)
    expect(hasJobLink('Req #4821')).toBe(true)
    expect(hasJobLink('The role at Acme.', 'https://boards.acme.example/jobs/4012')).toBe(false)
    expect(hasSummary('A summary you can forward: “…”')).toBe(true)
    expect(hasSummary('Here is my resume.')).toBe(false)
  })
})
