/** A backup file as CareerOS 1.x wrote it: schema 1, with no conversations, contacts, career breaks or choices. */
export const V1_BACKUP = JSON.stringify({
  app: 'careeros',
  schema: 1,
  exportedAt: '2026-06-01T09:00:00.000Z',
  sources: [
    { id: 's1', kind: 'resume', name: 'Resume', text: 'Jordan Rivera, Acme', addedAt: '2026-05-01T00:00:00.000Z' }
  ],
  records: [
    {
      id: 'p1',
      kind: 'person',
      name: 'Jordan Rivera',
      updatedAt: '2026-05-01T00:00:00.000Z',
      prov: { sourceId: 's1', quote: 'Jordan Rivera', review: 'confirmed' }
    },
    {
      id: 'k1',
      kind: 'skill',
      name: 'SQL',
      updatedAt: '2026-05-01T00:00:00.000Z',
      prov: { sourceId: 's1', quote: 'SQL', review: 'unreviewed' }
    }
  ],
  targets: [
    {
      id: 't1',
      sourceId: 's1',
      company: 'Initech',
      role: 'Lead',
      requirements: [],
      knockouts: [],
      tier: 1,
      tierSetBy: 'person',
      reason: 'r',
      nextStep: 'n',
      status: 'Applied',
      addedAt: '2026-05-02T00:00:00.000Z'
    }
  ],
  fitReads: [],
  resumes: [],
  direction: { wants: 'a lead role', limits: 'remote', skipped: false },
  setup: { dismissed: true }
})
