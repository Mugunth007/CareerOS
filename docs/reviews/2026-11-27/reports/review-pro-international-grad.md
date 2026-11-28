# International new graduate (Li Wei, F-1 / OPT, H-1B needed): review of CareerOS 0.1.1

## Verdict
I would try it once and probably not come back. The honesty and "Skip this one" ideas are what I need to stop applying out of fear, but CareerOS has no idea I need sponsorship: work authorization is a pass/fail gate matched against a profile that has no place for it, so it can tell me to skip a job I can legally take, and it never tells me to skip a job that will not sponsor unless the posting says so. It also has no record type for projects or coursework, which are most of my profile. I would not yet tell a friend in my spot.

## What works
- Honest skip advice. fit.md: "recommend skipping as readily as applying", a failed gate forces "Skip this one" with the sentence "This job requires <requirement>, and nothing in your profile shows it." That is the focus I lack. (docs/specs/fit.md, assessFit.ts RULES)
- Work authorization is treated as a gate and rated first (assessFit.ts line 27); readPosting.ts line 27 and 31 turn "authorized without sponsorship" into an application question. So the idea is present.
- No score or percentage anywhere, so I cannot game a number or panic over one (fit.md "Reading it").
- Thin profile is handled without invention: dates are never guessed, missing numbers are dropped, and the resume says nothing it cannot back (profile.md, resume.md). I will not be tempted to pad.
- First run is short and says "You can stop and come back" and offers "Set up later" (firstrun.md). Calm for an anxious person.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker | Fit / visa | No place to state work authorization or sponsorship need. The gate check is code: a gate with nothing in the profile that shows it is "new", forcing Skip. An OPT student is authorized to work, so "Legally authorized to work in the United States" would wrongly force Skip. "Without sponsorship" should force Skip for me but only because nothing shows it, not because the app knows my situation. Either way the read is not about me. | fit.md "A must-have (gate) that is 'new' is a failed gate"; fitFixtures.ts line 62; assessFit.test.ts line 174; no visa/work-status field in schemas.ts RecSchema | Add a confirmed "work status" fact (for example "F-1 OPT, STEM extension eligible, needs H-1B sponsorship") typed by me, shown in the profile, sent to the fit read and used for work-authorization gates. Never infer it. |
| 2 | Major | Fit / visa | Silent postings. readPosting records a gate "only when the posting states it; where it is silent, record nothing". Most postings say nothing, so the read cannot warn me that the company probably will not sponsor. I will apply to all of them out of fear. | readPosting.ts line 27 | Add a neutral line on the job: "This posting does not say whether it sponsors." Keep it a statement, not a guess about the company. Let me record "asked / said yes / said no" myself. |
| 3 | Major | Profile model | No record kind for projects, coursework, thesis or internships as such. Internships fit "position", but class projects must become skills or position-less achievements, with no heading on the resume. My profile is mostly this. | schemas.ts RecSchema kinds (person, position, education, credential, skill, link, achievement); readResume.ts kinds list | Add "project" (and optionally "coursework" under education) as a kind with the same quote rule; let the resume show a Projects section. |
| 4 | Major | Skip advice | "Skip this one" may scare more than help me. The reason names the missing must-have, which is good, but a thin profile will show many "New to you" items and many Skips. With a 90-day clock I need to know which skips are about me (fixable) and which are about the job (never will fit). | fit.md "Reading it"; copy fit/copy.ts line 8; fit.md verdict rules | Distinguish "gate you cannot change" from "gap you can close", and say which in the reason. Keep the three-gap cap. |
| 5 | Major | Positioning | Everything is written for laid-off or career-changing professionals, not new graduates. The fit rules reward years of experience ("Eight years of product roles" is the example answer), and entry-level and internship-to-hire roles are not mentioned. Screenshots use a senior PM (site/screenshot-targets.png: Jordan Rivera, Senior Product Manager). I do not see myself. | assessFit.ts example JSON; PROTOCOL.md "What CareerOS is"; site/screenshot-targets.png | Add a student/new-grad example to the site and the first-run copy; tell the fit prompt that internships, projects and coursework count as evidence for entry-level roles. |
| 6 | Minor | Timing | Nothing knows my 90-day unemployment clock. Today shows no deadline; the tool cannot say "you have 61 days left, these three jobs are worth it". | today.md and today/copy.ts have no date or deadline concept; firstrun direction has only "role" and "won't accept" free text | Let me save my OPT end date as a private fact and show days left on Today. Not a score; a plain date. |
| 7 | Minor | Direction | First-run field "Anything you won't accept? (pay, location, hours)" does not suggest "no sponsorship" as a limit. The limit is passed to the fit read (fit.md third fenced block) but I would not know to put it there. | firstrun.md step 1 | Add "sponsorship" to the hint and make the fit read quote it back. |
| 8 | Minor | Resume | Resume lines drop any name not in the records. Course names and tools I used in class that were never typed in will vanish; I would not know why. Upside: no invented facts. | resume.md honesty line check | Say what was dropped and offer "Add by hand" next to the dropped line (partly exists for the profile step). |
| 9 | Idea | Trust | Promises mattered most as: no invented facts (I fear a recruiter or my DSO/USCIS-facing record contradicting my resume) and data stays in my account. I believe the first because it is code-checked and tested; the second I believe less than I would on a page I could read in one minute. | README.md, PRIVACY.md; honesty.md | Put a one-paragraph "what is checked, what is not" on the first-run screen. |

## Missing for someone like me
1. Work status and sponsorship fact, and a fit read that uses it (findings 1 and 2).
2. Projects and coursework as first-class records (3).
3. Entry-level framing and examples (5).
4. A way to say "ask about sponsorship" as a next step and track the answer per job (2).
5. OPT/H-1B clock on Today (6).
6. A list of sponsoring employers. I do not expect CareerOS to know this: "Finding jobs for you" is in the Not-yet list, and a sponsor list would be outside the "never invents a fact" promise unless I paste it in. I accept that.

## Questions for the owner
1. Is CareerOS for new graduates too, or only for career transitions? That decides findings 3 and 5.
2. May the profile hold one user-typed "work status" fact that is sent to Claude, and is that fine under the privacy promise? (It is sensitive personal data, but stays in the user's account.)
3. Should a missing visa fact make the read say "cannot tell" instead of forcing Skip?

## How I reviewed
Paper only, as asked: no browser, dev server, tests or build. I read docs/reviews/PROTOCOL.md, README.md, docs/specs/fit.md, firstrun.md, profile.md, resume.md, the targets and today copy.ts files, app/src/model/schemas.ts, app/src/ai/tasks/assessFit.ts, readPosting.ts and readResume.ts, test fixtures that mention sponsorship, the list of open GitHub issues, and site/screenshot-targets.png. I did not open linkedin-edits.md, settings.md or the other screenshots in detail, so backup and delete, and LinkedIn edits, are not judged. Everything about how it feels (anxiety, delight) is my inference from the words, not from a run. Blind spot: I will apply to everything out of fear, so I judge the tool by whether it stops me; today it only stops me when the posting itself states a gate.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority (Now / Next / Later) | Rough effort (S / M / L) | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Typed "work status" fact (for example F-1 OPT, needs sponsorship) used by gate checks | Gates are checked against a profile with no field for it (schemas.ts; fit.md failed-gate rule) so authorized people can be told Skip | International students and graduates, anyone on a visa | Now | M | Yes: typed by me, confirmed, never inferred |
| 2 | "This posting does not say about sponsorship" notice and per-job sponsorship answer tracker | Silent postings record nothing (readPosting.ts line 27); I apply to all of them | Visa holders | Now | S | Yes: states a fact about the posting only |
| 3 | Project and coursework record kinds with a resume Projects section | No such kinds in RecSchema; thin profiles are mostly this | New graduates, career changers | Now | M | Yes: same quote rule |
| 4 | Entry-level / student framing in fit prompt, first run, and site examples | Example answers and screenshots are senior; prompt rewards years | New graduates | Next | S | Yes |
| 5 | "Cannot change" versus "can close" labelling on gaps and skips | Many Skips on a thin profile feel like rejection | Anxious new graduates | Next | S | Yes: no score, still max three gaps |
| 6 | Private deadline (OPT end date) shown on Today as days left | Nothing models the 90-day clock (today.md) | OPT students, laid-off visa holders | Next | S | Yes: plain date, stays in my account |
| 7 | "Add a sponsorship question" as a suggested next step and message draft | Not-yet list has no outreach; reaching HR is how I would ask | Visa holders | Later | M | Yes if I send it myself |
| 8 | Dropped-line explainer with "Add by hand" on the resume | Silent drops of class tools and course names (resume.md) | Thin-profile users | Later | S | Yes |
| 9 | LinkedIn write-back (open issue #6) | Copying edits by hand is slow, but the 90-day clock favors fit over polish | Everyone | Later; priority right, below 1 to 3 | L | Needs care with LinkedIn terms |
| 10 | Mock interview (open issue #7) | Useful for behavioral and visa questions, but not the first blocker | New graduates | Later | L | Yes if it invents nothing about me |
