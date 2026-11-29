import type { Rec, Requirement, Target } from '../../model/types'

// "See someone like me" (PRD 6.2, Appendix B.2): three more made-up people beside Jordan Rivera, each with one made-up
// job and a fit read written ahead of time. Nothing here is sent to Claude or saved; the sample runs each answer through
// the same checks as a real one, every time it opens.

const at = '2026-11-01T00:00:00.000Z'
const prov = (source: string) => (quote: string) => ({ sourceId: source, quote, review: 'confirmed' as const })
const req = (id: string, tier: Requirement['tier'], text: string): Requirement => ({ id, tier, text, quote: text })
const job = (t: Pick<Target, 'id' | 'company' | 'role' | 'location' | 'requirements'>): Target => ({
  ...t,
  sourceId: `${t.id}_posting`,
  knockouts: [],
  tier: 3,
  tierSetBy: 'app',
  reason: '',
  nextStep: '',
  status: 'To apply',
  addedAt: at
})

export interface SamplePerson {
  id: 'teacher' | 'store' | 'nurse'
  records: Rec[]
  target: Target
  /** Claude's fit read, written ahead of time; checked like a real one. */
  fit: unknown
}

const t = prov('sample_teacher_resume')
const TEACHER: SamplePerson = {
  id: 'teacher',
  records: [
    {
      id: 'st_person',
      kind: 'person',
      name: 'Ana Ortiz',
      location: 'Phoenix, AZ',
      prov: t('Ana Ortiz, Phoenix, AZ'),
      updatedAt: at
    },
    {
      id: 'st_pos',
      kind: 'position',
      organization: 'Desert Vista High School',
      title: 'English Teacher',
      start: '2015-08',
      end: 'present',
      prov: t('English Teacher, Desert Vista High School, 2015 - present'),
      updatedAt: at
    },
    {
      id: 'st_units',
      kind: 'achievement',
      positionId: 'st_pos',
      text: 'Designed unit plans for 140 students',
      numbers: ['140'],
      prov: t('Designed unit plans for 140 students'),
      updatedAt: at
    },
    {
      id: 'st_words',
      kind: 'achievement',
      positionId: 'st_pos',
      bridgeOf: 'st_units',
      text: 'Designed learning units with measurable outcomes for 140 learners',
      numbers: ['140'],
      prov: t('Designed learning units with measurable outcomes for 140 learners'),
      updatedAt: at
    },
    {
      id: 'st_mentor',
      kind: 'achievement',
      positionId: 'st_pos',
      text: 'Mentored new teachers in the English department',
      numbers: [],
      prov: t('Mentored new teachers in the English department'),
      updatedAt: at
    }
  ],
  target: job({
    id: 'sample_job_learning',
    company: 'Brightpath Learning',
    role: 'Learning Experience Designer',
    location: 'Remote (United States)',
    requirements: [
      req('st_req_design', 'core', 'Experience designing learning content'),
      req('st_req_tools', 'core', 'Experience with e-learning authoring tools'),
      req('st_req_coach', 'listed', 'Comfort coaching others')
    ]
  }),
  fit: {
    items: [
      {
        requirementId: 'st_req_design',
        result: 'transferable',
        recordIds: ['st_units', 'st_words'],
        note: 'Unit plans are learning content, in classroom words.'
      },
      {
        requirementId: 'st_req_tools',
        result: 'new',
        recordIds: [],
        note: 'Nothing in the profile shows authoring tools.'
      },
      {
        requirementId: 'st_req_coach',
        result: 'met',
        recordIds: ['st_mentor'],
        note: 'Mentoring new teachers is coaching.'
      }
    ],
    gaps: ['st_req_tools'],
    verdict: 'apply-with-referral',
    reason: 'Curriculum design counts as related work here, and a referral would help past the missing tools.'
  }
}

const s = prov('sample_store_resume')
const STORE: SamplePerson = {
  id: 'store',
  records: [
    {
      id: 'ss_person',
      kind: 'person',
      name: 'Dana Brooks',
      location: 'Columbus, OH',
      prov: s('Dana Brooks, Columbus, OH'),
      updatedAt: at
    },
    {
      id: 'ss_pos',
      kind: 'position',
      organization: 'Fieldstone Home',
      title: 'Store Manager',
      start: '2011-04',
      end: 'present',
      prov: s('Store Manager, Fieldstone Home, 2011 - present'),
      updatedAt: at
    },
    {
      id: 'ss_team',
      kind: 'achievement',
      positionId: 'ss_pos',
      text: 'Managed a headcount of 42 and the labor budget for the store',
      numbers: ['42'],
      prov: s('Managed a headcount of 42 and the labor budget for the store'),
      updatedAt: at
    },
    {
      id: 'ss_shrink',
      kind: 'achievement',
      positionId: 'ss_pos',
      text: 'Cut shrink by a third in two years',
      numbers: [],
      prov: s('Cut shrink by a third in two years'),
      updatedAt: at
    }
  ],
  target: job({
    id: 'sample_job_ops',
    company: 'Northline Distribution',
    role: 'Operations Manager',
    location: 'Columbus, OH',
    requirements: [
      req('ss_req_degree', 'core', "Bachelor's degree in business or a related field"),
      req('ss_req_people', 'core', 'Experience managing a team of 20 or more'),
      req('ss_req_budget', 'core', 'Experience owning a budget')
    ]
  }),
  fit: {
    items: [
      {
        requirementId: 'ss_req_degree',
        result: 'new',
        recordIds: [],
        note: 'No degree in the profile. Experience in a role like this is often accepted in its place.'
      },
      {
        requirementId: 'ss_req_people',
        result: 'met',
        recordIds: ['ss_team'],
        note: 'A headcount of 42 is people management.'
      },
      {
        requirementId: 'ss_req_budget',
        result: 'met',
        recordIds: ['ss_team'],
        note: 'The labor budget is budget ownership.'
      }
    ],
    gaps: ['ss_req_degree'],
    verdict: 'apply-with-referral',
    reason:
      'The people and budget work fit well; a degree is a gap, and a referral helps it be weighed against experience.'
  }
}

const n = prov('sample_nurse_resume')
const NURSE: SamplePerson = {
  id: 'nurse',
  records: [
    {
      id: 'sn_person',
      kind: 'person',
      name: 'Rose Okafor',
      location: 'Houston, TX',
      prov: n('Rose Okafor, Houston, TX'),
      updatedAt: at
    },
    {
      id: 'sn_pos',
      kind: 'position',
      organization: 'Bayou General Hospital',
      title: 'ICU Nurse',
      start: '2016-06',
      end: 'present',
      prov: n('ICU Nurse, Bayou General Hospital, 2016 - present'),
      updatedAt: at
    },
    {
      id: 'sn_epic',
      kind: 'achievement',
      positionId: 'sn_pos',
      text: 'Epic super-user for the unit, trained 40 staff',
      numbers: ['40'],
      prov: n('Epic super-user for the unit, trained 40 staff'),
      updatedAt: at
    },
    {
      id: 'sn_rn',
      kind: 'credential',
      name: 'RN',
      issuer: 'Texas Board of Nursing',
      region: 'Texas',
      status: 'active',
      prov: n('RN, Texas Board of Nursing'),
      updatedAt: at
    },
    {
      id: 'sn_cert',
      kind: 'credential',
      name: 'Informatics nursing certification',
      status: 'in-progress',
      prov: n('Informatics nursing certification (in progress)'),
      updatedAt: at
    }
  ],
  target: job({
    id: 'sample_job_informatics',
    company: 'Gulf Health Systems',
    role: 'Clinical Informatics Analyst',
    location: 'Houston, TX (hybrid)',
    requirements: [
      req('sn_req_license', 'core', 'Active RN license'),
      req('sn_req_ehr', 'core', 'Experience with electronic health records in a clinical setting'),
      req('sn_req_cert', 'listed', 'Informatics certification')
    ]
  }),
  fit: {
    items: [
      {
        requirementId: 'sn_req_license',
        result: 'met',
        recordIds: ['sn_rn'],
        note: 'An active RN license is on record.'
      },
      {
        requirementId: 'sn_req_ehr',
        result: 'transferable',
        recordIds: ['sn_epic'],
        note: 'Being the unit super-user is related work.'
      },
      {
        requirementId: 'sn_req_cert',
        result: 'partly',
        recordIds: ['sn_cert'],
        note: 'In progress, never shown as held.'
      }
    ],
    gaps: ['sn_req_cert'],
    verdict: 'apply-with-referral',
    reason: 'The license and the super-user work fit; the certification is in progress, so a referral helps.'
  }
}

export const SAMPLE_PEOPLE: SamplePerson[] = [TEACHER, STORE, NURSE]
