import { wordsIn } from './gaps'
import type { FitRead, Id, Rec, Target } from '../model/types'

// The Skill map (docs/specs/skills.md, PRD 6.5): the person's skills from their facts, with the facts behind each and
// the jobs whose fit read met a requirement with it. Code over the records and the latest fit reads; it asks no one.

export interface MappedSkill {
  /** The skill record. */
  id: Id
  name: string
  /** The facts behind it: the skill, then the achievements whose words name it (or one of its other spellings). */
  factIds: Id[]
  /** The jobs whose latest fit read met a requirement with it, in the order they were saved. */
  targetIds: Id[]
}

export interface SkillMapView {
  /** "Your jobs ask for these": most jobs first, then by name. */
  asked: MappedSkill[]
  /** "In your facts, not asked for yet": by name. */
  notAsked: MappedSkill[]
}

/** True when the words of `phrase` appear in `words` one after another. */
function names(words: string[], phrase: string[]): boolean {
  if (!phrase.length) return false
  for (let i = 0; i + phrase.length <= words.length; i++) if (phrase.every((w, j) => words[i + j] === w)) return true
  return false
}

/**
 * The Skill map. Every skill record that isn't rejected, with its facts (the skill, and achievements that aren't
 * rejected whose words name it) and the jobs it was met with: a job counts when its latest read met a requirement
 * citing the skill itself, or citing one of those achievements where the requirement's own words name the skill.
 */
export function skillMap({
  records,
  targets,
  fits
}: {
  records: Rec[]
  targets: Target[]
  fits: Map<Id, FitRead>
}): SkillMapView {
  const live = records.filter((r) => r.prov.review !== 'rejected')
  const achievements = live.flatMap((r) => (r.kind === 'achievement' ? [{ id: r.id, words: wordsIn(r.text) }] : []))
  const jobs = [...targets].sort((a, b) => a.addedAt.localeCompare(b.addedAt))
  const all = live.flatMap((r): MappedSkill[] => {
    if (r.kind !== 'skill') return []
    const spellings = [r.name, ...(r.aliases ?? [])].map(wordsIn).filter((p) => p.length)
    const named = (words: string[]) => spellings.some((p) => names(words, p))
    const factIds = [r.id, ...achievements.filter((x) => named(x.words)).map((x) => x.id)]
    const targetIds = jobs
      .filter((t) => {
        const fit = fits.get(t.id)
        if (!fit) return false
        const reqs = new Map(t.requirements.map((q) => [q.id, q]))
        return fit.items.some((item) => {
          if (item.result !== 'met') return false
          if (item.recordIds.includes(r.id)) return true
          const req = reqs.get(item.requirementId)
          return !!req && named(wordsIn(req.text)) && item.recordIds.some((id) => factIds.includes(id))
        })
      })
      .map((t) => t.id)
    return [{ id: r.id, name: r.name, factIds, targetIds }]
  })
  const byName = (a: MappedSkill, b: MappedSkill) => a.name.localeCompare(b.name)
  return {
    asked: all
      .filter((s) => s.targetIds.length)
      .sort((a, b) => b.targetIds.length - a.targetIds.length || byName(a, b)),
    notAsked: all.filter((s) => !s.targetIds.length).sort(byName)
  }
}
