import type { CoachId } from '../../model/types'
import {
  CAREER,
  CAREER_HELLO,
  CAREER_LEADS,
  CAREER_SCOPE,
  INTERVIEW,
  INTERVIEW_NOTE,
  SKILL,
  SKILL_HELLO,
  SKILL_LEADS,
  SKILL_SCOPE
} from './copy'

/** A coach as the app shows it. Its colour comes from `data-coach="<id>"` (ui/coach.css). */
export interface CoachDef {
  id: CoachId | 'interview'
  /** A role name, never a person's name. */
  name: string
  initial: string
  /** What it helps with, in a few words, under its name in the picker. */
  scope: string
  /** What it leads and hands over, for the info panel. */
  leads: string[]
  /** Its first line in a conversation. */
  hello: string
  enabled: boolean
}

/** Every coach, in the order the picker lists them. Only Career is enabled in 2.0; Skill and Interview return in 2.1. */
const COACHES: readonly CoachDef[] = [
  {
    id: 'career',
    name: CAREER,
    initial: 'C',
    scope: CAREER_SCOPE,
    leads: CAREER_LEADS,
    hello: CAREER_HELLO,
    enabled: true
  },
  // Folded into the Career coach in 2.0 (#304); kept for hand-overs in 2.1. A stored Skill coach conversation still opens.
  {
    id: 'skill',
    name: SKILL,
    initial: 'S',
    scope: SKILL_SCOPE,
    leads: SKILL_LEADS,
    hello: SKILL_HELLO,
    enabled: false
  },
  { id: 'interview', name: INTERVIEW, initial: 'I', scope: INTERVIEW_NOTE, leads: [], hello: '', enabled: false }
]

const DEFAULT_COACH: CoachId = 'career'

export const coachOf = (id: CoachId): CoachDef => COACHES.find((c) => c.id === id) ?? COACHES[0]

/** A coach id read from an address, or the default. Only coaches that are enabled can start a conversation. */
export function coachFrom(id: string | undefined): CoachId {
  const c = COACHES.find((x) => x.id === id)
  return c && c.enabled && c.id !== 'interview' ? c.id : DEFAULT_COACH
}
