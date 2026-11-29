import type { Contact, Target } from '../model/types'
import { CONTACT_LIMITS } from '../runtime/limits'

/** What the person can change about a contact. */
export interface ContactFields {
  name: string
  company: string
  role?: string
  how?: string
}

/** The fields, trimmed and within their limits; null without a name and a company. */
export function cleanContact(f: ContactFields): ContactFields | null {
  const cut = (v: string | undefined, n: number) => (v ?? '').replace(/\s+/g, ' ').trim().slice(0, n)
  const name = cut(f.name, CONTACT_LIMITS.name)
  const company = cut(f.company, CONTACT_LIMITS.company)
  if (!name || !company) return null
  const role = cut(f.role, CONTACT_LIMITS.role)
  const how = cut(f.how, CONTACT_LIMITS.how)
  return { name, company, ...(role ? { role } : {}), ...(how ? { how } : {}) }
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
