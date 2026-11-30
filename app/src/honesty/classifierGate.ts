// Applies the second opinion's verdicts (#329). It can only remove a sentence: an index out of range, repeated, or
// naming a sentence that already failed is ignored, and any field but `index` and `verdict` is never read.

/**
 * The indexes of `count` checked sentences the verdicts fail. `failed` holds the indexes that had already failed;
 * a verdict on one of those changes nothing.
 */
export function classifierGate(count: number, verdicts: unknown, failed: ReadonlySet<number> = new Set()): Set<number> {
  const out = new Set<number>()
  if (!verdicts || typeof verdicts !== 'object' || !Array.isArray((verdicts as { verdicts?: unknown }).verdicts))
    return out
  for (const v of (verdicts as { verdicts: unknown[] }).verdicts) {
    if (!v || typeof v !== 'object') continue
    const { index, verdict } = v as { index?: unknown; verdict?: unknown }
    if (verdict !== 'says-more' || typeof index !== 'number' || !Number.isInteger(index)) continue
    if (index < 0 || index >= count || failed.has(index)) continue
    out.add(index)
  }
  return out
}
