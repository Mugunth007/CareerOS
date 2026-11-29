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
