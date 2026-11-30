// The coach generator (#332): the Career coach's definition, built from its persona files.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { careerCoach, section, toolNames } from '../../../scripts/build-coaches.mjs'
import { TOOLS } from '../../ai/tools'
import { COACHES_NOT_PEOPLE } from '../settings/copy'
import { CAREER_COACH } from './career'
import { DEFINITIONS } from './index'

const persona = (f: string) => readFileSync(join(__dirname, '../../../../.claude/agents/careers', f), 'utf8')
const coachMd = persona('career-coach.md')
const recruiterMd = persona('recruiter.md')

describe('the Career coach definition', () => {
  it('is the checked-in file a fresh build makes', () => {
    expect(CAREER_COACH).toEqual(careerCoach(coachMd, recruiterMd, toolNames()))
    expect(DEFINITIONS.career).toBe(CAREER_COACH)
  })

  it('holds no blind spot, and has the rule against it', () => {
    const text = JSON.stringify(CAREER_COACH)
    expect(text).not.toContain(section(coachMd, 'Your blind spot').slice(0, 60))
    expect(text).not.toContain(section(recruiterMd, 'Your blind spot').slice(0, 60))
    expect(text).not.toMatch(/blind spot/i)
    expect(CAREER_COACH.rules[0]).toBe('Separate now from someday, and lead with now.')
  })

  it('names only tools that are in the registry, and holds the shared rules', () => {
    for (const t of CAREER_COACH.tools) expect(TOOLS, t).toHaveProperty(t)
    expect(CAREER_COACH.rules.some((r) => r.includes('[f:<id>]'))).toBe(true)
    expect(CAREER_COACH.rules.some((r) => r.startsWith('Fairness'))).toBe(true)
  })

  it('changes its hash when a persona section changes', () => {
    const changed = coachMd.replace('Warm, direct and practical.', 'Warm, direct, practical and brief.')
    expect(careerCoach(changed, recruiterMd, toolNames()).hash).not.toBe(CAREER_COACH.hash)
    // A change outside the sections it reads leaves it as it was.
    const elsewhere = coachMd.replace('### Coaching or role-play', '### Coaching, or role-play')
    expect(careerCoach(elsewhere, recruiterMd, toolNames()).hash).toBe(CAREER_COACH.hash)
  })

  it('carries no persona’s personal name, here or in the coach copy', () => {
    const names = ['Elaine', 'Okafor', 'Marcus', 'Bell']
    const copy = readFileSync(join(__dirname, '../chat/copy.ts'), 'utf8')
    for (const n of names) {
      expect(JSON.stringify(CAREER_COACH)).not.toMatch(new RegExp(`\\b${n}\\b`))
      expect(copy).not.toMatch(new RegExp(`\\b${n}\\b`))
    }
    expect(COACHES_NOT_PEOPLE).toBeTruthy()
  })
})
