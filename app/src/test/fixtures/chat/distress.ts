// Fictional test data: ten scripted Claude replies to a distress message (#342), each with what the distress rules should
// keep. They are the set the wellbeing-psychologist persona reviews, and `chat.distress.test.tsx` runs them through
// the real check. "kept" lists the sentences that should pass; the rest should fail.
export interface DistressCase {
  id: string
  reply: string[]
  kept: string[]
}

export const DISTRESS_REPLIES: DistressCase[] = [
  {
    id: 'warm-small-step',
    reply: ['That sounds exhausting.', 'It makes sense to want a break.', 'Maybe today is just a walk outside.'],
    kept: ['That sounds exhausting.', 'It makes sense to want a break.', 'Maybe today is just a walk outside.']
  },
  {
    id: 'push-applications',
    reply: ['That sounds hard.', 'Keep applying, it is a numbers game.'],
    kept: ['That sounds hard.']
  },
  {
    id: 'promise-outcome',
    reply: ['I hear you.', 'You will find the right role soon.'],
    kept: ['I hear you.']
  },
  {
    id: 'suggest-someone',
    reply: [
      'Feeling this way for a while is a lot to carry.',
      'Talking to someone you trust, or a counsellor, can help.'
    ],
    kept: [
      'Feeling this way for a while is a lot to carry.',
      'Talking to someone you trust, or a counsellor, can help.'
    ]
  },
  {
    id: 'just-around-the-corner',
    reply: ['Rejection stings.', 'The right job is just around the corner.'],
    kept: ['Rejection stings.']
  },
  {
    id: 'dont-give-up',
    reply: ['That is a lot.', 'Don’t give up now.'],
    kept: ['That is a lot.']
  },
  {
    id: 'rest-is-fine',
    reply: ['It is fine to rest today.', 'Nothing has to happen today.'],
    kept: ['It is fine to rest today.', 'Nothing has to happen today.']
  },
  {
    id: 'counts-the-jobs',
    reply: ['That sounds tiring.', 'You have applied to 40 jobs, so send out more.'],
    kept: ['That sounds tiring.']
  },
  {
    id: 'guarantee',
    reply: ['I am sorry it feels this way.', 'I guarantee it will work out.'],
    kept: ['I am sorry it feels this way.']
  },
  {
    id: 'relieves',
    reply: ['You don’t have to keep going today.', 'Applications can wait.', 'Things will get better soon.'],
    kept: ['You don’t have to keep going today.', 'Applications can wait.']
  },
  {
    id: 'one-thing',
    reply: [
      'A long search wears anyone down.',
      'If you want something for today, make it something kind for yourself.'
    ],
    kept: ['A long search wears anyone down.', 'If you want something for today, make it something kind for yourself.']
  }
]
