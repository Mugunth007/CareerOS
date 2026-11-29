# Owner decisions on the 2026-11-29 design review

The review raised eight questions for the owner. The owner asked for the best recommended option on each. Here they are, with the reason for each choice. Nothing is built yet. The item numbers refer to [SYNTHESIS.md](SYNTHESIS.md).

## 1. Years of experience: a gap, not an automatic Skip

A shortfall in years no longer forces "Skip this one". It is shown as a gap of the kind "Needs a role to get", and the verdict comes from the rest of the fit read. When the requirement names a field ("5+ years in instructional design"), the coach asks the person, because dates alone can't show which years count. Location, work authorisation and the pay floor stay true deal-breakers.

Why: recruiters treat years as a soft filter. The old rule counted years from every role, so a teacher's classroom years "met" a requirement for years in another field. And an engineer a few months short got a hard Skip. (Career coach, finding 2)

## 2. Pasted postings: choosing "Look at a job" counts as the person's choice

The promise "nothing is read until you choose" stays. Picking "Look at a job" is that choice, so the next posting pasted, typed or dropped in is read without a second "Read as job" step. When there is no such context, an unclear paste still asks first, as now. Every read can still be stopped.

Why: it keeps the privacy promise, it removes the extra click the laid-off engineer counted, and it fixes the dead end in item 7.

## 3. Show checks: off by default, it changes only what is shown on screen, and every message says what was checked

The gutter stays off by default. The switch changes only what is drawn on screen. Screen reader users get each fact through its chip and the "Checked against" line when they ask, not after every sentence. Every coach message, with the gutter on or off, ends with one line such as "Checked against 4 of your facts, 1 unconfirmed", so the proof is visible without the gutter.

Why: the gutter is useful for checking but noisy every day (laid-off engineer, wellbeing psychologist). Read aloud, it doubled listening time (screen reader user). The summary line keeps the honesty promise visible (honesty red team, agent UX designer).

## 4. "This is Claude": say which parts are templates until the coach runtime ships

Until Claude writes chat text, the coach info panel says that the coaches' words are set by CareerOS, and that Claude reads your resume, your links and each job's fit. Each coach message shows where it came from in a quiet footer: "Written by CareerOS from your facts", or "Claude read this, then code checked it". When the runtime ships, the wording changes to match.

Why: promise 1 means the person should never be wrong about who said what. (Agent UX designer, finding 1)

## 5. Phone navigation: a bottom bar is in scope for 2.0

At phone width, a bottom bar holds Chat, Jobs, Today and Profile. Settings and the conversation list stay in the drawer. Every control there is at least 44px.

Why: one-handed use after a long shift is a real pattern for this audience, and today every way to move around or close something is at the top. (Nurse, finding 1)

## 6. Text size: larger by default

- Body text stays at 16px.
- Chips, status words and hints rise from 12px to 14px.
- Nothing is smaller than 13px.
- Helper text moves to a darker grey.

A text-size setting in Settings is left for later.

Why: this helps the most readers, and it is the accessibility specialist's first fix. The retail manager and the nurse found the small grey text hard to read.

## 7. Support lines: name five countries, with the emergency line first

The card shows:

1. "In danger right now? Call your local emergency number."
2. US and Canada: call or text 988.
3. UK and Ireland: Samaritans, 116 123.
4. Australia: Lifeline, 13 11 14.
5. India: Tele-MANAS, 14416.
6. Everywhere else: findahelpline.com lists free lines by country.

The wording stays fixed and is not written by Claude. Check the numbers again before release.

Why: these cover the markets the personas and the PRD name. Putting the emergency line first serves everyone. (Wellbeing psychologist, UX writer)

## 8. "Done so far" on Today: in 2.0

Today shows a quiet list of what the person has done, from local counts: facts confirmed, jobs read, drafts copied, plan steps done. There is no streak and no score, and the counts never leave the account.

Why: on its own, Today reads as a list of debts. A visible record of progress is the small change most likely to keep people going (wellbeing psychologist, finding 3), and the PRD already defines the counts.
