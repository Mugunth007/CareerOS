import type { Contact, Target } from '../model/types'
import { CONTACT_LIMITS } from '../runtime/limits'

/** What the person can change about a contact. */
export interface ContactFields {
  name: string
  company: string
  role?: string
  how?: string
  /** Private: never sent to Claude. */
  note?: string
}

/** How the person knows a contact: a fixed list (PRD 11.1). The words are stored, so older free text still shows. */
export const HOW_KNOWN = [
  'Worked together',
  'Studied together',
  'Friend or family',
  'Met at an event',
  'Introduced by someone',
  'Online only',
  'Other'
] as const

/**
 * All a coach is ever given about a contact: its id and company (D4, decision C). Code puts the name into a finished
 * draft; the name, role, how and the private note never reach Claude.
 */
export const coachSees = (c: Contact): { id: string; company: string } => ({ id: c.id, company: c.company })

/** The fields, trimmed and within their limits; null without a name and a company. */
export function cleanContact(f: ContactFields): ContactFields | null {
  const cut = (v: string | undefined, n: number) => (v ?? '').replace(/\s+/g, ' ').trim().slice(0, n)
  const name = cut(f.name, CONTACT_LIMITS.name)
  const company = cut(f.company, CONTACT_LIMITS.company)
  if (!name || !company) return null
  const role = cut(f.role, CONTACT_LIMITS.role)
  const how = cut(f.how, CONTACT_LIMITS.how)
  const note = (f.note ?? '').trim().slice(0, CONTACT_LIMITS.note)
  return { name, company, ...(role ? { role } : {}), ...(how ? { how } : {}), ...(note ? { note } : {}) }
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\b(?:inc|ltd|llc|plc|corp|corporation|co|gmbh|limited)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
/** Two company names name the same company: the same words, ignoring case, punctuation and "Inc", "Ltd" and the like. */
export const sameCompany = (a: string, b: string) => norm(a) !== '' && norm(a) === norm(b)

/**
 * The name of the person's contact at this job's company, if they added one: a saved contact first, then the name on
 * the job. Jobs and the job conversation use this, so they name the same person.
 */
export function contactNameAt(target: Target, contacts: Contact[]): string | undefined {
  return contacts.find((x) => sameCompany(x.company, target.company))?.name ?? (target.contact?.trim() || undefined)
}
