import type { Rec } from '../model/types'
// The fixed word map (PRD 9.2, decision B): common translations for four fields, reviewed like copy. A term here is a
// suggestion only. It is never evidence, and it counts as the person's words only once they save it on a Bridge card.
// Numbers, names, role words and dates must still be in the original fact (honesty/bridge.ts).

export type WordMapField = 'teaching' | 'military' | 'clinical' | 'retail'

interface WordMapTerm {
  /** Words in the person's fact, matched whole and ignoring case. */
  from: string[]
  /** What the new field usually calls it. */
  to: string
}
interface WordMapRole {
  title: string
  /** Words in the person's facts that point at this role. A role is proposed when at least one is there. */
  from: string[]
}
interface WordMapGroup {
  field: WordMapField
  terms: WordMapTerm[]
  roles: WordMapRole[]
}

const WORD_MAP: WordMapGroup[] = [
  {
    field: 'teaching',
    terms: [
      { from: ['unit plans', 'unit plan', 'lesson plans', 'lesson plan', 'schemes of work'], to: 'learning units' },
      { from: ['curriculum'], to: 'curriculum design' },
      { from: ['students', 'pupils'], to: 'learners' },
      { from: ['assessments', 'assessment', 'rubrics', 'rubric', 'grading'], to: 'measurable outcomes' },
      { from: ['parent conferences', 'parents'], to: 'stakeholder communication' },
      { from: ['mentored new teachers', 'mentored teachers', 'student teachers'], to: 'coaching and onboarding' },
      { from: ['classroom', 'classes'], to: 'training sessions' },
      { from: ['differentiated', 'differentiation'], to: 'adapting content for different audiences' }
    ],
    roles: [
      { title: 'Instructional designer', from: ['unit plans', 'unit plan', 'lesson plans', 'curriculum', 'rubrics'] },
      { title: 'Learning experience designer', from: ['unit plans', 'unit plan', 'curriculum', 'differentiated'] },
      { title: 'Corporate trainer', from: ['taught', 'classroom', 'classes', 'teacher', 'mentored new teachers'] },
      { title: 'Learning and development specialist', from: ['mentored new teachers', 'professional development'] }
    ]
  },
  {
    field: 'military',
    terms: [
      { from: ['nco', 'sergeant', 'squad leader', 'platoon sergeant', 'section commander'], to: 'team lead' },
      { from: ['soldiers', 'troops', 'marines', 'sailors', 'airmen'], to: 'staff' },
      { from: ['logistics', 'supply'], to: 'supply chain operations' },
      { from: ['property book', 'inventory', 'equipment accountability'], to: 'asset management' },
      { from: ['mission', 'missions', 'operations order'], to: 'project' },
      { from: ['counseling', 'counselled', 'counseled', 'evaluations'], to: 'performance coaching' },
      { from: ['convoy', 'convoys', 'movement control'], to: 'transport planning' }
    ],
    roles: [
      { title: 'Operations manager', from: ['nco', 'sergeant', 'platoon sergeant', 'operations order', 'mission'] },
      { title: 'Logistics coordinator', from: ['logistics', 'convoy', 'convoys', 'movement control'] },
      { title: 'Supply chain analyst', from: ['supply', 'property book', 'inventory'] },
      { title: 'Project manager', from: ['mission', 'missions', 'operations order'] }
    ]
  },
  {
    field: 'clinical',
    terms: [
      { from: ['charge nurse'], to: 'shift lead' },
      { from: ['epic', 'cerner', 'ehr', 'emr'], to: 'electronic health records' },
      { from: ['super-user', 'superuser', 'super user'], to: 'system champion' },
      { from: ['precepted', 'preceptor', 'trained staff', 'trained nurses'], to: 'user training' },
      { from: ['protocols', 'protocol', 'care pathways'], to: 'clinical workflows' },
      { from: ['patients'], to: 'end users of care' },
      { from: ['quality improvement', 'audit', 'audits'], to: 'process improvement' }
    ],
    roles: [
      { title: 'Clinical informatics analyst', from: ['epic', 'cerner', 'ehr', 'emr', 'super-user', 'superuser'] },
      { title: 'Clinical applications specialist', from: ['epic', 'cerner', 'super-user', 'superuser', 'super user'] },
      { title: 'Nurse educator', from: ['precepted', 'preceptor', 'trained staff', 'trained nurses'] },
      { title: 'Quality improvement lead', from: ['quality improvement', 'audit', 'audits', 'protocols'] }
    ]
  },
  {
    field: 'retail',
    terms: [
      { from: ['headcount', 'associates', 'team members'], to: 'people management' },
      { from: ['labour budget', 'labor budget', 'payroll budget', 'payroll'], to: 'budget ownership' },
      { from: ['shrink', 'shrinkage'], to: 'loss prevention' },
      { from: ['comp sales', 'sales targets', 'sales goals'], to: 'revenue targets' },
      { from: ['scheduling', 'rota', 'rotas'], to: 'workforce planning' },
      { from: ['merchandising', 'planograms', 'planogram'], to: 'visual merchandising' },
      { from: ['store', 'stores'], to: 'site' }
    ],
    roles: [
      { title: 'Operations manager', from: ['store manager', 'labour budget', 'labor budget', 'headcount'] },
      { title: 'District manager', from: ['store manager', 'stores', 'comp sales'] },
      { title: 'Workforce planning analyst', from: ['scheduling', 'rota', 'labour budget', 'labor budget'] },
      { title: 'Inventory planner', from: ['shrink', 'inventory', 'replenishment'] }
    ]
  }
]

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** True when `phrase` stands in `text` as whole words, ignoring case. */
export function hasPhrase(text: string, phrase: string): boolean {
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${escape(phrase)}(?=$|[^\\p{L}\\p{N}])`, 'iu').test(text)
}

/** `text` with the first whole-word `phrase` (ignoring case) put as `to`; unchanged when it isn't there. */
export function swapPhrase(text: string, phrase: string, to: string): string {
  return text.replace(
    new RegExp(`(^|[^\\p{L}\\p{N}])${escape(phrase)}(?=$|[^\\p{L}\\p{N}])`, 'iu'),
    (_m, pre: string) => `${pre}${to}`
  )
}

/** The word-map suggestions for one fact's text: each new-field term once, with the words of the fact it is for. */
export function suggestionsFor(text: string): { from: string; to: string; field: WordMapField }[] {
  const out: { from: string; to: string; field: WordMapField }[] = []
  for (const g of WORD_MAP)
    for (const t of g.terms) {
      const hit = t.from.find((f) => hasPhrase(text, f))
      if (hit && !out.some((o) => o.to === t.to)) out.push({ from: hit, to: t.to, field: g.field })
    }
  return out
}

/** A role title proposed by code, with the person's facts that point at it. */
export interface RoleFit {
  title: string
  field: WordMapField
  factIds: string[]
}

/** The words of a fact that roles are matched on: a role's title, an achievement, a skill or a credential. */
function factText(r: Rec): string | null {
  switch (r.kind) {
    case 'position':
      return `${r.title} ${r.plainTitle ?? ''}`
    case 'achievement':
      return r.text
    case 'skill':
    case 'credential':
      return r.name
    default:
      return null
  }
}

/**
 * Roles that fit (PRD 6.2 step 6): role titles from the word map that the person's facts point at, most facts first,
 * at most four. Rejected facts never count. Code proposes; the person picks, edits or dismisses.
 */
export function rolesThatFit(records: Rec[], max = 4): RoleFit[] {
  const found = new Map<string, RoleFit>()
  for (const g of WORD_MAP)
    for (const role of g.roles)
      for (const r of records) {
        const text = r.prov.review === 'rejected' ? null : factText(r)
        if (!text || !role.from.some((f) => hasPhrase(text, f))) continue
        const had = found.get(role.title) ?? { title: role.title, field: g.field, factIds: [] }
        if (!had.factIds.includes(r.id)) had.factIds.push(r.id)
        found.set(role.title, had)
      }
  return [...found.values()].sort((a, b) => b.factIds.length - a.factIds.length).slice(0, max)
}
