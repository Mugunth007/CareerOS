import { expect } from 'vitest'
import { ActivitySchema } from '../model/schemas'
import type { Activity } from '../model/types'

const KEYS = ['at', 'kind', 'ref', 'from', 'to', 'seeded']
const REF_KEYS = ['collection', 'id', 'part']

/** Each entry holds only the allowed keys, fits the schema, and so carries ids and fixed values only. */
export function expectOnlyIdsAndFixedValues(entries: Activity[]): void {
  for (const e of entries) {
    expect(
      Object.keys(e).every((k) => KEYS.includes(k)),
      JSON.stringify(e)
    ).toBe(true)
    expect(
      Object.keys(e.ref).every((k) => REF_KEYS.includes(k)),
      JSON.stringify(e)
    ).toBe(true)
    expect(ActivitySchema.parse(e)).toEqual(e)
  }
}
