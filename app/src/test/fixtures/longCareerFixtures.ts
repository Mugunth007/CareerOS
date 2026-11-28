// Fictional test data: a 30-year career (1996 to now) with twelve roles, for leaving out and folding (#72).
// Only tests import this file.
import type { FitRead, Rec, ResumeDoc, ResumeLine, Target } from '../../model/types'

const at = '2026-11-01T00:00:00.000Z'
const prov = { sourceId: 'src_long', quote: 'x', review: 'confirmed' as const }

const ROLES: [title: string, organization: string, start: string, end: string][] = [
  ['Vice President of Engineering', 'Harbor Freight Systems', '2021-04', 'present'],
  ['Senior Director of Engineering', 'Harbor Freight Systems', '2017-02', '2021-03'],
  ['Director of Platform Engineering', 'Bluestone Logistics', '2013-06', '2017-01'],
  ['Engineering Manager, Payments', 'Bluestone Logistics', '2010-09', '2013-05'],
  ['Senior Software Engineer', 'Corvid Telecom', '2007-01', '2010-08'],
  ['Software Engineer II', 'Corvid Telecom', '2004-03', '2006-12'],
  ['Software Engineer', 'Maplewood Insurance', '2001-08', '2004-02'],
  ['Systems Programmer', 'Maplewood Insurance', '1999-05', '2001-07'],
  ['Junior Programmer', 'Tidewater Data', '1998-01', '1999-04'],
  ['Programmer Analyst', 'Tidewater Data', '1997-03', '1997-12'],
  ['Technical Support Analyst', 'Granite Office Supply', '1996-06', '1997-02'],
  ['Computer Lab Assistant', 'Granite Office Supply', '1996-01', '1996-05']
]
const WORK = [
  'Led the rebuild of the order routing service so that releases went out every week instead of every quarter',
  'Hired and coached a team of engineers and managers, and wrote the promotion guide the department still uses',
  'Moved the billing reports off the overnight batch and onto a streaming pipeline that finance reads each morning',
  'Ran the incident review practice and turned the findings into a shared runbook for every on-call engineer',
  'Worked with sales and support to replace the customer escalation queue with a single tracked intake form',
  'Wrote the design review template and chaired the architecture forum that approved every new service'
]

export const LONG_POSITIONS: Rec[] = ROLES.map(([title, organization, start, end], i) => ({
  id: `pos_${i}`,
  kind: 'position',
  title,
  organization,
  start,
  end,
  prov,
  updatedAt: at
}))
const achievements: Rec[] = ROLES.flatMap((_, i) =>
  WORK.map((text, j) => ({
    id: `ach_${i}_${j}`,
    kind: 'achievement' as const,
    positionId: `pos_${i}`,
    text,
    numbers: [],
    prov,
    updatedAt: at
  }))
)
const SKILLS = [
  'Distributed systems',
  'Engineering management',
  'Incident response',
  'Hiring',
  'Payments',
  'Streaming data',
  'Service design',
  'Budgeting',
  'Vendor management',
  'Mentoring',
  'Technical writing',
  'Roadmapping'
]

export const LONG_RECORDS: Rec[] = [
  {
    id: 'person',
    kind: 'person',
    name: 'Morgan Ellery',
    email: 'morgan.ellery@example.com',
    location: 'Portland, OR',
    prov,
    updatedAt: at
  },
  ...LONG_POSITIONS,
  ...achievements,
  ...SKILLS.map((name, i): Rec => ({ id: `skill_${i}`, kind: 'skill', name, prov, updatedAt: at })),
  {
    id: 'edu_ms',
    kind: 'education',
    school: 'Cascade State University',
    degree: 'MS',
    field: 'Computer Science',
    end: '2003',
    prov,
    updatedAt: at
  },
  {
    id: 'edu_bs',
    kind: 'education',
    school: 'Cascade State University',
    degree: 'BS',
    field: 'Mathematics',
    end: '1995',
    prov,
    updatedAt: at
  },
  { id: 'cred_pm', kind: 'credential', name: 'Project Management Professional', issued: '2009', prov, updatedAt: at },
  { id: 'cred_cloud', kind: 'credential', name: 'Cloud Architect Associate', issued: '2019', prov, updatedAt: at }
]

export const LONG_TARGET: Target = {
  id: 'tgt_long',
  sourceId: 'src_posting',
  company: 'Juniper Freight',
  role: 'Head of Engineering',
  requirements: [{ id: 'req_lead', text: 'Lead engineering teams', tier: 'core', quote: 'Lead engineering teams' }],
  knockouts: [],
  tier: 2,
  tierSetBy: 'app',
  reason: 'r',
  nextStep: 'n',
  status: 'To apply',
  addedAt: at
}
export const LONG_FIT: FitRead = {
  id: 'fit_long',
  targetId: LONG_TARGET.id,
  items: [{ requirementId: 'req_lead', result: 'met', recordIds: ['pos_0'], note: 'Leads engineering.' }],
  gaps: [],
  verdict: 'apply',
  reason: 'Fits.',
  createdAt: at
}

const line = (id: string, section: ResumeLine['section'], text: string, restsOn: string[], positionId?: string) => ({
  id,
  section,
  text,
  restsOn,
  needsConfirm: false,
  ...(positionId ? { positionId } : {})
})
/** A full resume: two summary lines, six lines for every role, and every skill. */
export const LONG_DOC: ResumeDoc = {
  id: 'res_long',
  targetId: LONG_TARGET.id,
  createdAt: '2026-11-03T00:00:00.000Z',
  lines: [
    line('s0', 'summary', WORK[0], ['ach_0_0']),
    line('s1', 'summary', WORK[1], ['ach_0_1']),
    ...ROLES.flatMap((_, i) =>
      WORK.map((text, j) => line(`e${i}_${j}`, 'experience', text, [`ach_${i}_${j}`], `pos_${i}`))
    ),
    ...SKILLS.map((name, i) => line(`k${i}`, 'skills', name, [`skill_${i}`]))
  ]
}
