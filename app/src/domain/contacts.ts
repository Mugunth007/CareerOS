import type { Contact, Rec, Target } from '../model/types'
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

/** The person's contacts as a coach may see them (PRD 10): each one's id and company only, never a name or a note. */
export const listContacts = (contacts: Contact[]): { id: string; company: string }[] => contacts.map(coachSees)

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

/**
 * A name without accents or case, the same fold as foldName in honesty/text.ts (domain/ sits below honesty/, so it can't
 * import it): "Nestlé" and "Nestle" are one name.
 */
const fold = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\p{M}\p{Cf}]/gu, '')
    .toLowerCase()
const norm = (s: string) =>
  fold(s)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\b(?:inc|ltd|llc|plc|corp|corporation|co|gmbh|limited)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * The groups of names the person saved for one organisation: each role's organisation and each school, with the other
 * spellings saved on it (PRD 6.5). Only records with other spellings make a group; rejected records make none.
 */
export function spellingsOf(records: Rec[]): string[][] {
  const out: string[][] = []
  for (const r of records) {
    if (r.prov.review === 'rejected') continue
    if (r.kind !== 'position' && r.kind !== 'education') continue
    if (!r.aliases?.length) continue
    out.push([r.kind === 'position' ? r.organization : r.school, ...r.aliases])
  }
  return out
}

/**
 * Two company names name the same company: the same words, ignoring case, accents, punctuation and "Inc", "Ltd" and the
 * like, or two names in one group of `spellings` the person saved (see spellingsOf): "IBM" and "International Business
 * Machines" once the person saved one as a spelling of the other.
 */
export function sameCompany(a: string, b: string, spellings: string[][]): boolean {
  const x = norm(a)
  const y = norm(b)
  if (x === '' || y === '') return false
  if (x === y) return true
  return spellings.some((group) => {
    const names = group.map(norm)
    return names.includes(x) && names.includes(y)
  })
}

/**
 * The name of the person's contact at this job's company, if they added one: a saved contact first, then the name on
 * the job. Jobs and the job conversation use this, so they name the same person.
 */
export function contactNameAt(target: Target, contacts: Contact[], spellings: string[][]): string | undefined {
  return (
    contacts.find((x) => sameCompany(x.company, target.company, spellings))?.name ??
    (target.contact?.trim() || undefined)
  )
}

/**
 * The saved job a note to this contact is about (Profile's Draft a note): a job at their company, the most recent still
 * to apply for, else the most recent; undefined when the person saved no job there.
 */
export function jobForContact(contact: Contact, targets: Target[], spellings: string[][]): Target | undefined {
  const here = targets
    .filter((t) => sameCompany(t.company, contact.company, spellings))
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
  return here.find((t) => t.status === 'To apply') ?? here[0]
}
