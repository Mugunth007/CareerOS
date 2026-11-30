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
    // Field-reviewed (#441), then re-reviewed by the teacher persona: grading is feedback, not measured outcomes; a
    // committee seat is collaboration, not leadership; one word about rubrics is not instructional design.
    field: 'teaching',
    terms: [
      {
        from: [
          'unit plans',
          'unit plan',
          'lesson plans',
          'lesson plan',
          'lesson planning',
          'planned lessons',
          'schemes of work'
        ],
        to: 'learning units'
      },
      { from: ['scope and sequence', 'year-long scope and sequence'], to: 'learning program design' },
      { from: ['curriculum'], to: 'curriculum design' },
      { from: ['students', 'pupils'], to: 'learners' },
      { from: ['assessments', 'assessment', 'rubrics', 'rubric'], to: 'assessment design' },
      { from: ['grading', 'graded', 'marking'], to: 'feedback on learner work' },
      { from: ['parent conferences'], to: 'stakeholder communication' },
      {
        from: [
          'mentored new teachers',
          'mentored teachers',
          'student teachers',
          'coached colleagues',
          'trained colleagues'
        ],
        to: 'coaching and onboarding'
      },
      {
        from: ['student data', 'analysed student data', 'analyzed student data', 'data review'],
        to: 'learning data analysis'
      },
      {
        from: ['department chair', 'department head', 'head of department', 'led a department'],
        to: 'team leadership'
      },
      { from: ['curriculum committee'], to: 'cross-team collaboration' },
      { from: ['professional learning community'], to: 'peer learning group' },
      { from: ['google classroom', 'canvas', 'schoology'], to: 'learning management system' },
      { from: ['taught', 'professional development'], to: 'training delivery' },
      { from: ['classroom', 'classes'], to: 'facilitated sessions' },
      { from: ['differentiated', 'differentiation'], to: 'adapting content for different audiences' }
    ],
    roles: [
      {
        title: 'Instructional designer',
        from: ['unit plans', 'unit plan', 'lesson plans', 'lesson planning', 'scope and sequence']
      },
      { title: 'Curriculum developer', from: ['curriculum', 'rubrics', 'assessments', 'scope and sequence'] },
      { title: 'Learning experience designer', from: ['unit plans', 'unit plan', 'differentiated'] },
      { title: 'Corporate trainer', from: ['taught', 'classroom', 'classes', 'teacher', 'mentored new teachers'] },
      {
        title: 'Learning and development specialist',
        from: ['mentored new teachers', 'professional development', 'trained colleagues', 'coached colleagues']
      }
    ]
  },
  {
    // Field-reviewed (#441), then re-reviewed by the veteran persona: ranks map by the size of what they led, in
    // the abbreviations people write, and writing evaluations is formal appraisal, not coaching.
    field: 'military',
    terms: [
      {
        from: [
          'nco',
          'sergeant',
          'sgt',
          'staff sergeant',
          'ssg',
          'squad leader',
          'team leader',
          'section commander',
          'corporal',
          'cpl'
        ],
        to: 'team lead'
      },
      { from: ['ncoic'], to: 'section supervisor' },
      {
        from: ['platoon sergeant', 'plt sgt', 'sergeant first class', 'sfc', 'platoon leader'],
        to: 'operations supervisor'
      },
      {
        from: ['first sergeant', '1sg', 'master sergeant', 'msg', 'sergeant major', 'sgm', 'csm', 'company commander'],
        to: 'operations manager'
      },
      { from: ['executive officer', 'xo'], to: 'deputy operations manager' },
      { from: ['soldiers', 'troops', 'marines', 'sailors', 'airmen'], to: 'staff' },
      { from: ['logistics', 'supply', 'sustainment', 'supply sergeant'], to: 'supply chain operations' },
      { from: ['s4', 'g4', 'bn s4'], to: 'logistics department' },
      {
        from: [
          'property book',
          'pbo',
          'property book officer',
          'hand receipt',
          'inventory',
          'equipment accountability'
        ],
        to: 'asset management'
      },
      { from: ['motor pool'], to: 'fleet maintenance' },
      { from: ['readiness'], to: 'operational readiness' },
      { from: ['mission', 'missions', 'operations order'], to: 'project' },
      { from: ['evaluations', 'ncoer', 'ncoers'], to: 'performance reviews' },
      { from: ['counseling', 'counselled', 'counseled'], to: 'performance coaching' },
      { from: ['mos'], to: 'job specialty' },
      { from: ['deployment', 'deployments', 'deployed'], to: 'overseas deployment' },
      { from: ['convoy', 'convoys', 'movement control'], to: 'transport operations' }
    ],
    roles: [
      {
        title: 'Operations manager',
        from: ['first sergeant', '1sg', 'platoon sergeant', 'plt sgt', 'sfc', 'platoon leader', 'company commander']
      },
      { title: 'Logistics manager', from: ['s4', 'g4', 'sustainment', 'logistics'] },
      { title: 'Logistics coordinator', from: ['logistics', 'convoy', 'convoys', 'movement control'] },
      { title: 'Supply chain manager', from: ['property book', 'pbo', 'sustainment', 'equipment accountability'] },
      { title: 'Supply chain analyst', from: ['supply', 'property book', 'inventory'] },
      { title: 'Project manager', from: ['operations order', 'mission planning'] }
    ]
  },
  {
    // Field-reviewed (#441), then re-reviewed by the nurse persona: "patients" stays, the system's name stays, and
    // charting in Epic alone is every nurse's job, so it points at no informatics title.
    field: 'clinical',
    terms: [
      { from: ['charge nurse'], to: 'shift lead' },
      { from: ['epic'], to: 'Epic (electronic health records)' },
      { from: ['cerner'], to: 'Cerner (electronic health records)' },
      { from: ['ehr', 'emr'], to: 'electronic health records' },
      { from: ['super-user', 'superuser', 'super user'], to: 'system champion' },
      { from: ['go-live', 'go-live support', 'go live'], to: 'system implementation support' },
      { from: ['order sets', 'order set'], to: 'order sets (clinical decision support)' },
      { from: ['downtime procedures', 'downtime procedure'], to: 'downtime and business continuity procedures' },
      { from: ['precepted', 'preceptor', 'trained staff', 'trained nurses'], to: 'onboarding and training new staff' },
      { from: ['protocols', 'protocol', 'care pathways'], to: 'clinical workflows' },
      { from: ['audit', 'audits'], to: 'compliance audits' }
    ],
    roles: [
      {
        title: 'Nurse informaticist',
        from: ['super-user', 'superuser', 'super user', 'go-live', 'order sets', 'downtime procedures']
      },
      {
        title: 'Clinical informatics analyst',
        from: ['super-user', 'superuser', 'super user', 'go-live', 'order sets']
      },
      {
        title: 'Clinical applications specialist',
        from: ['super-user', 'superuser', 'super user', 'go-live', 'go live']
      },
      { title: 'Nurse educator', from: ['precepted', 'preceptor', 'trained staff', 'trained nurses'] },
      { title: 'Quality improvement lead', from: ['quality improvement', 'qi'] }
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
      // The longest of the term's phrases that is there: "platoon sergeant" rather than "sergeant".
      const hit = t.from.filter((f) => hasPhrase(text, f)).sort((a, b) => b.length - a.length)[0]
      if (hit && !out.some((o) => o.to === t.to)) out.push({ from: hit, to: t.to, field: g.field })
    }
  // A phrase inside a longer one that also matched is the same words: "sergeant" in "platoon sergeant" is not a
  // second, smaller rank (#441).
  return out.filter((o) => !out.some((x) => x !== o && x.from.length > o.from.length && hasPhrase(x.from, o.from)))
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
