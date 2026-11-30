import type { Direction, Id, Rec } from '../model/types'

// What the person is asked to OK (PRD 10, the propose tools), as checked data. The card that asks is the feature's;
// these only say what it would hold, or why there is nothing to propose.

const oneLine = (s: string | undefined) => (s ?? '').replace(/\s+/g, ' ').trim()

/**
 * The direction to save when the person aims for a role (setDirection): the title on one line, the limits they gave
 * before kept, and no longer skipped. Null with no title.
 */
export function setDirection({
  wants,
  had
}: {
  wants: string
  had?: Pick<Direction, 'limits'> | null
}): Pick<Direction, 'wants' | 'limits' | 'skipped'> | null {
  const t = oneLine(wants)
  return t ? { wants: t, limits: had?.limits ?? '', skipped: false } : null
}

/**
 * A credential to add in the person's own words (proposeCredential): the form's values with the name on one line, or
 * null without a name. The profile's own rules then save it.
 */
export function proposeCredential({ values }: { values: Record<string, string> }): Record<string, string> | null {
  const name = oneLine(values.name)
  return name ? { ...values, name } : null
}

/**
 * A change to one fact (proposeEdit): the new words on one line, for a fact that exists and isn't rejected. The
 * profile's editor and its rules decide what is saved; this only says whether there is a change to propose.
 */
export function proposeEdit({
  records,
  recordId,
  text
}: {
  records: Rec[]
  recordId: Id
  text: string
}): { ok: true; recordId: Id; text: string } | { ok: false; problem: 'unknown-record' | 'rejected-record' | 'empty' } {
  const rec = records.find((r) => r.id === recordId)
  if (!rec) return { ok: false, problem: 'unknown-record' }
  if (rec.prov.review === 'rejected') return { ok: false, problem: 'rejected-record' }
  const t = oneLine(text)
  return t ? { ok: true, recordId, text: t } : { ok: false, problem: 'empty' }
}
