// Every user-facing string the sample shows.

export const SAMPLE_LABEL = 'Sample'
export const IS_SAMPLE =
  'This is a sample. Jordan Rivera and both jobs are made up. Nothing here was sent to Claude, and nothing is saved.'
export const HOW_MADE =
  "Claude's answers on this page were written ahead of time. CareerOS's code checked them the same way it checks every answer Claude gives you: each resume line against the facts it rests on, and each fit read against the profile."
export const START_OWN = 'Start with your own resume'
export const VERDICT = 'Verdict'
export const WHAT_JOB_ASKS = 'What the job asks for'
export const TAILORED_RESUME = 'Tailored resume'
export const RESUME_INTRO = 'Every line below rests on a fact in the profile. The check kept these lines.'
export const LEFT_OUT = 'Left out by the check'
export const LEFT_OUT_INTRO = 'Claude suggested this line. The check left it out, and says why.'
export const LEFT_TAG = 'Left out'
export const ORIGINAL_FACT = 'The fact it rests on'
export const PROFILE_INTRO = 'The facts every line and every read on this page is checked against.'

// See someone like me (PRD 6.2, #216)
export const LIKE_ME = 'See someone like me'
export const PEOPLE = {
  jordan: { label: 'A product manager', title: 'A sample: Jordan Rivera, made up', name: 'Jordan' },
  teacher: { label: 'A teacher', title: 'A sample: Ana Ortiz, a teacher, made up', name: 'Ana' },
  store: { label: 'A store manager', title: 'A sample: Dana Brooks, a store manager, made up', name: 'Dana' },
  nurse: { label: 'An ICU nurse', title: 'A sample: Rose Okafor, an ICU nurse, made up', name: 'Rose' }
} as const
export const profileOf = (name: string) => `${name}'s profile`
export const FIT_KIND = 'Fit read'
export const IS_SAMPLE_OTHER =
  'This is a sample. This person and this job are made up. Nothing here was sent to Claude, and nothing is saved.'
