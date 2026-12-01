// Interview stories (#354, docs/specs/interviews.md): built by code from the person's confirmed facts, never by Claude.
// Every part that says something about the person rests on a confirmed record and passes the line rules; a part no
// record supports is a blank the person fills in their own words.
import { checkLine, type LineProblem } from './checks'
import type { FitRead, Id, Rec, Story, StoryPart, Target } from '../model/types'

type Achievement = Extract<Rec, { kind: 'achievement' }>
type Position = Extract<Rec, { kind: 'position' }>

/** The blanks a story leaves for the person: what was asked of them, and how it turned out when no figure says. */
export const STORY_BLANKS = {
  task: '[What was asked of you, in your own words]',
  result: '[How it turned out, and what it meant, in your own words]'
} as const

const confirmed = (r: Rec) => r.prov.review === 'confirmed'
const words = (s: string) => new Set((s.toLowerCase().match(/\p{L}{4,}/gu) ?? []).map((w) => w.slice(0, 6)))
const lowerFirst = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s)
const sentenceOf = (s: string) => {
  const t = s.trim().replace(/[.;:]+$/, '')
  return t ? `${t}.` : ''
}
const blank = (): StoryPart => ({ text: '', facts: [], blank: true })
/** "a, b and c". */
const listOf = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

/**
 * Words too common to say two lines are about the same thing (#473): sharing "with" or "experience" is no match.
 * Dropped before words are cut to six letters, so "experience" goes but "experiments" stays.
 */
const COMMON = new Set(
  'with from that this these those their them have into over more than also about across within using will able ability year years experience strong skill skills knowledge work working worked excellent good including other such based'.split(
    ' '
  )
)
const matchWords = (s: string) =>
  new Set((s.toLowerCase().match(/\p{L}{4,}/gu) ?? []).filter((w) => !COMMON.has(w)).map((w) => w.slice(0, 6)))

/**
 * The confirmed achievement that best fits a line (a story's theme, or a job's requirement for a mock question): most
 * meaningful words shared with it, then one with a figure, then the one listed first (the newest role's). Null when
 * none shares a meaningful word with it. Achievements in `skip` are never picked.
 */
export function matchAchievement(line: string, records: Rec[], skip: ReadonlySet<Id> = new Set()): Achievement | null {
  const live = records.filter((r): r is Achievement => r.kind === 'achievement' && confirmed(r) && !skip.has(r.id))
  const want = matchWords(line)
  const score = (a: Achievement) => {
    let n = 0
    for (const w of matchWords(a.text)) if (want.has(w)) n++
    return n * 10 + (a.numbers.length ? 1 : 0)
  }
  // A fact that shares no word with the line is never picked (the 2.1 panel): a story must be about what was asked.
  const best = live.map((a, i) => ({ a, i, s: score(a) })).sort((x, y) => y.s - x.s || x.i - y.i)[0]
  return best && best.s >= 10 ? best.a : null
}

/** The confirmed achievement a story is built from: the one given, or the one that best fits the theme. */
function storyFact(theme: string, records: Rec[], recordId?: Id): Achievement | null {
  if (!recordId) return matchAchievement(theme, records)
  return records.find((r): r is Achievement => r.kind === 'achievement' && confirmed(r) && r.id === recordId) ?? null
}

/** A story's draft, unsaved: built from one confirmed achievement and its confirmed role. */
export type StoryDraft = Omit<Story, 'id' | 'createdAt' | 'updatedAt' | 'rev'>

/**
 * Builds a story for a theme from the person's confirmed facts. Situation from the role, Action from the
 * achievement (in the person's own Bridge words when they saved some), Result from its figures, if it has any; Task
 * is always the person's. Null when no confirmed achievement fits.
 */
export function buildStory(
  theme: string,
  records: Rec[],
  o: { recordId?: Id; targetIds?: Id[] } = {}
): StoryDraft | null {
  const a = storyFact(theme, records, o.recordId)
  if (!a) return null
  const role = records.find((r): r is Position => r.kind === 'position' && r.id === a.positionId && confirmed(r))
  const mine = records.find((r) => r.kind === 'achievement' && r.bridgeOf === a.id && confirmed(r))
  const use = mine?.kind === 'achievement' ? mine : a
  const situation: StoryPart = role
    ? { text: `At ${role.organization}, as ${role.plainTitle || role.title}.`, facts: [role.id] }
    : blank()
  const action: StoryPart = { text: sentenceOf(`I ${lowerFirst(use.text)}`), facts: [use.id] }
  // The figures the fact gives, to finish on; what they meant is the person's to say (the 2.1 panel).
  const result: StoryPart = a.numbers.length
    ? { text: `Finish with the figures your fact gives: ${listOf(a.numbers)}.`, facts: [a.id] }
    : blank()
  const parts = { situation, task: blank(), action, result }
  const t = theme.trim().replace(/[.?!]+$/, '') || 'A story'
  return {
    // A label, not a claim: the theme is what was asked, never something the story says the person did.
    title: role ? `Story from ${role.organization}: ${t}` : `Story: ${t}`,
    theme: theme.trim(),
    parts,
    recordIds: [...new Set(Object.values(parts).flatMap((p) => p.facts))],
    targetIds: o.targetIds ?? []
  }
}

/**
 * The first problem in one part of a story: a part that rests on records is held to the line rules against them, and
 * may rest only on confirmed facts. A blank the person filled is their own words, with no tags, and is never checked
 * against facts. Undefined when it holds.
 */
function checkStoryPart(part: StoryPart, records: Rec[]): LineProblem | 'unconfirmed' | undefined {
  if (part.blank || !part.facts.length || !part.text.trim()) return undefined
  const byId = new Map(records.map((r) => [r.id, r]))
  if (part.facts.some((id) => !byId.get(id) || !confirmed(byId.get(id)!))) return 'unconfirmed'
  const r = checkLine({ text: part.text, restsOn: part.facts }, byId)
  return r.ok ? undefined : r.problem
}

/** The first problem in any part of a story, by part. */
export function checkStory(
  story: Pick<Story, 'parts'>,
  records: Rec[]
): { part: keyof Story['parts']; problem: string } | null {
  for (const k of ['situation', 'task', 'action', 'result'] as const) {
    const problem = checkStoryPart(story.parts[k], records)
    if (problem) return { part: k, problem }
  }
  return null
}

/**
 * The saved stories that fit one of a job's requirements (#356): code, never Claude. A story fits when it rests on an
 * achievement or skill the job's latest fit read gives for that requirement, or its theme or title names the requirement's main
 * word.
 */
export function storiesFor(
  requirementId: Id,
  target: Target,
  fit: FitRead | null,
  stories: Story[],
  records: Rec[] = []
): Story[] {
  const req = target.requirements.find((q) => q.id === requirementId)
  if (!req) return []
  // A role is never evidence on its own (the 2.1 panel): sharing a job with a requirement isn't a story for it. Only an
  // achievement or a skill the fit read gave for this requirement is.
  const kinds = new Map(records.map((r) => [r.id, r.kind]))
  const evidence = new Set(
    (fit?.items.find((i) => i.requirementId === requirementId)?.recordIds ?? []).filter(
      (id) => kinds.get(id) === 'achievement' || kinds.get(id) === 'skill'
    )
  )
  // The requirement's longest word, as words() keeps it: the word most likely to name the skill.
  const main = (req.text.toLowerCase().match(/\p{L}{4,}/gu) ?? []).sort((x, y) => y.length - x.length)[0]?.slice(0, 6)
  return stories.filter(
    (s) => s.recordIds.some((id) => evidence.has(id)) || (!!main && words(`${s.theme} ${s.title}`).has(main))
  )
}
