import type { CoachId } from '../../model/types'
import {
  CAREER,
  CAREER_HELLO,
  CAREER_LEADS,
  CAREER_SCOPE,
  INTERVIEW,
  INTERVIEW_HELLO,
  INTERVIEW_LEADS,
  INTERVIEW_SCOPE,
  INTERVIEW_STARTERS,
  NETWORKING,
  NETWORKING_HELLO,
  NETWORKING_LEADS,
  NETWORKING_SCOPE,
  NETWORKING_STARTERS,
  OFFER,
  OFFER_HELLO,
  OFFER_LEADS,
  OFFER_SCOPE,
  OFFER_STARTERS,
  SKILL,
  SKILL_HELLO,
  SKILL_LEADS,
  SKILL_SCOPE,
  SKILL_STARTERS
} from './copy'

/**
 * Coaches turned on once their definition is built: the Interview coach (#353), the Networking coach (#357) and the
 * Offer coach (#360).
 */
const ON = { interview: true, networking: true, offer: true }

/** A coach as the app shows it. Its colour comes from `data-coach="<id>"` (ui/coach.css). */
export interface CoachDef {
  id: CoachId
  /** A role name, never a person's name. */
  name: string
  initial: string
  /** What it helps with, in a few words, under its name in the picker. */
  scope: string
  /** What it leads and hands over, for the info panel. */
  leads: string[]
  /** Its first line in a conversation. */
  hello: string
  /** Three things to ask, sent as the person's own words, in an empty conversation with this coach (#352). */
  starters: string[]
  enabled: boolean
}

/** Every coach, in the order the picker lists them (docs/specs/coaches.md). */
const COACHES: readonly CoachDef[] = [
  {
    id: 'career',
    name: CAREER,
    initial: 'C',
    scope: CAREER_SCOPE,
    leads: CAREER_LEADS,
    hello: CAREER_HELLO,
    starters: [],
    enabled: true
  },
  // Folded into the Career coach in 2.0 (#304), and its own coach again in 2.1 (#444). A stored 2.0 one still opens.
  {
    id: 'skill',
    name: SKILL,
    initial: 'S',
    scope: SKILL_SCOPE,
    leads: SKILL_LEADS,
    hello: SKILL_HELLO,
    starters: SKILL_STARTERS,
    enabled: true
  },
  {
    id: 'interview',
    name: INTERVIEW,
    initial: 'I',
    scope: INTERVIEW_SCOPE,
    leads: INTERVIEW_LEADS,
    hello: INTERVIEW_HELLO,
    starters: INTERVIEW_STARTERS,
    enabled: ON.interview
  },
  {
    id: 'networking',
    name: NETWORKING,
    initial: 'N',
    scope: NETWORKING_SCOPE,
    leads: NETWORKING_LEADS,
    hello: NETWORKING_HELLO,
    starters: NETWORKING_STARTERS,
    enabled: ON.networking
  },
  {
    id: 'offer',
    name: OFFER,
    initial: 'O',
    scope: OFFER_SCOPE,
    leads: OFFER_LEADS,
    hello: OFFER_HELLO,
    starters: OFFER_STARTERS,
    enabled: ON.offer
  }
]
/** The coaches every surface lists, in order. */
export const enabledCoaches = (): CoachDef[] => COACHES.filter((c) => c.enabled)

const DEFAULT_COACH: CoachId = 'career'

export const coachOf = (id: CoachId): CoachDef => COACHES.find((c) => c.id === id) ?? COACHES[0]

/** A coach id read from an address, or the default. Only coaches that are enabled can start a conversation. */
export function coachFrom(id: string | undefined): CoachId {
  const c = COACHES.find((x) => x.id === id)
  return c && c.enabled ? c.id : DEFAULT_COACH
}

/**
 * After a job's interview prep (#477), the hand-over to the Networking coach to find someone who knows how they
 * interview: when that coach is on and isn't the one talking.
 */
export const prepHandsOverTo = (from: CoachId): CoachId | null =>
  from !== 'networking' && enabledCoaches().some((c) => c.id === 'networking') ? 'networking' : null
