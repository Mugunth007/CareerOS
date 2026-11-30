import { GLOSSARY, WHAT_IT_MEANS, type GlossaryKey } from '../messages'

/**
 * A card's "What does this mean?" (#310), spread on the `ui` Card: `<Card {...explainOf('job')} …>`. It lists the
 * GLOSSARY terms of each key in order, and is empty, so the card shows no disclosure, when no key has an entry.
 */
export function explainOf(...keys: GlossaryKey[]) {
  const terms = keys.flatMap((k) => GLOSSARY[k] ?? [])
  if (!terms.length) return {}
  return { explainLabel: WHAT_IT_MEANS, explain: terms.map((t) => <p key={t}>{t}</p>) }
}
