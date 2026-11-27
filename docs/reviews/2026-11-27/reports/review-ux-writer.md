# UX writer: review of CareerOS 0.1.1

## Verdict
I would put my name on the bones of this copy. It is plain, short, mostly kind, and every string lives in a copy.ts. It is not ready for someone fresh off a layoff: the same idea has several names (fact, record, line, edit), the error messages often stop at "try again", and a few words (tier, boilerplate, gate, knockouts, opportunistic, deprioritize) are internal vocabulary. Fixable in a day of editing.

## What works
- Verdict words are plain and decisive: "Skip this one", "Apply, with a referral" (fit/copy.ts:5-9).
- Honest-limit copy is direct: "Rests on a fact you haven't confirmed." (resume/copy.ts:25); "left out because your words aren't in your resume" (profile/copy.ts:30-37).
- Most errors have a way out: paste instead, do it by hand (ai/errors.ts:6-10, profile/copy.ts:5-10).
- Settings warnings are specific about what is lost (settings/copy.ts:7, 35-36).
- Most buttons are verbs and per-row aria labels name the item (profile/copy.ts:104-110, targets/copy.ts:49-69).

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Terms | One thing, many names: fact, record, line, edit, achievement, detail, "what it rests on", "what supports", "records behind". The person must guess these are the same thing. | profile/copy.ts:29,74-75; fit/copy.ts:27-30; linkedin/copy.ts:32; messages.ts:29-31 | Pick one glossary (below). Use "fact" in all user words; keep "record" in code only. |
| 2 | Major | Jargon | Job tiers are numbered and use internal words: "Opportunistic", "Deprioritize", "Boilerplate", "Must have/Core/Listed", "Knockouts". Screenshot shows "2 · Next 2 weeks" with no explanation. | targets/copy.ts:6-11,43-48,59; site/screenshot-targets.png | "Apply this week", "Apply in the next 2 weeks", "Only if time allows", "Not a priority". Drop the numbers. Hide boilerplate or call it "Standard wording". |
| 3 | Major | Errors | Several end without a next step or blame the person's connection with no cause. | messages.ts:16 ("tell us" with no how); ai/errors.ts:10; ai/errors.ts:7; linkedin/copy.ts:15 | See rewrites below. |
| 4 | Major | Tone | Cheerful or cold at the wrong moment: "Nothing needs you right now." is fine, but "Skip this one" gives no comfort for a person who has had many no's, and "Deprioritize" sounds like a manager. No line anywhere acknowledges the situation. | fit/copy.ts:8; targets/copy.ts:10; today/copy.ts:10 | Keep the verdict direct, add a reason line first (already exists) and say "Not worth your time" in the reason. Add one calm line on first run: "Take your time. Nothing is sent anywhere without you." |
| 5 | Major | Consistency | "Read the fit" is the main step but "fit" is jargon; "Read" is overloaded (Claude reads, you read). Also "Read pasted posting" / "Read pasted page" / "Read pasted text" / "Read link". | fit/copy.ts:44; today/copy.ts:5; links/copy.ts:7,11; profile/copy.ts:90 | "Check this job" (the fit read), "Use pasted text" for all paste buttons. |
| 6 | Minor | Duplicates | NEED_FIT and NEED_FIT_FIRST are identical and say nothing about where to go. "Read the fit first." | resume/copy.ts:3-4 | Merge; "Check this job first, then write your resume." |
| 7 | Minor | Buttons | Not verbs or vague: "Confirm" repeated with "Confirm all" (risky: bulk-confirm is the promise-breaking click); "Done"; "Continue"; "Set up later"/"Skip for now" sit side by side with the same meaning; "Write it again" vs "Write again" vs "Read again". | profile/copy.ts:70,72; firstrun/copy.ts:7-11; resume/copy.ts:15 / linkedin/copy.ts:46; screenshot-firstrun.png | One "Set up later". "Confirm all" should say what it confirms: "Confirm all 8 from this resume". One verb for redo: "Try again". |
| 8 | Minor | Plain words | "Claude's read:", "Proposed ... text", "Standard wording", "Work on these", "Credentials", "Person", "Opportunistic", "Verdict", "Issuer", "Field of study" read as form or consulting language. | fit/copy.ts:32,36-37; linkedin/copy.ts:38; profile/copy.ts:76,79 | "Why", "Suggested text", "Common wording", "Gaps to close", "Licenses and certificates", "About you". |
| 9 | Minor | Format hints | "YYYY or YYYY-MM" is for programmers. | profile/copy.ts:94-96 | "Year or month, like 2021 or 2021-06". Accept "present" in the hint for end. |
| 10 | Minor | Typo/duplication | Same string defined 3+ times: CANCEL, SAVE, CONFIRM, savedAs, ADD_BY_HAND, TOO_LONG (also in ai/errors.ts:9), NO_JOBS. Drift risk (e.g. TOO_LONG already duplicated). | profile/copy.ts:7 vs ai/errors.ts:9; settings/copy.ts:20 vs resume/copy.ts:50 | Move shared ones to messages.ts. |
| 11 | Minor | Honest wording | "Confirm before using" and "Confirm before sending" differ; "sending" is wrong, as nothing is sent (it is downloaded). | resume/copy.ts:19; linkedin/copy.ts:34 | "Confirm first" for both. |
| 12 | Idea | Reading age | Mostly grade 6-8. Long ones go higher: profile INTRO (profile/copy.ts:68-69), linkedin INTRO (45), BROWSER_UNAVAILABLE (messages.ts:19), targets INTRO. | as cited | Cap at two short sentences. Move explanation behind a "How this works" link. |

## Ten strings I would rewrite first
Rewrites are short on purpose. I can over-polish; treat these as drafts for the owner's voice.
1. targets/copy.ts:9-10 "3 · Opportunistic" / "4 · Deprioritize" -> "Only if you have time" / "Not a priority".
2. fit/copy.ts:44 and targets/copy.ts:14 "Read the fit" -> "Check this job".
3. messages.ts:16 "...Export a backup and tell us." -> "CareerOS has more saved items than it can show. Export a backup in Settings, then send us a note in Feedback."
4. ai/errors.ts:10 "That didn't work. Try again, or do this by hand." -> "Claude couldn't finish that. Your work is safe. Try again, or do this step by hand."
5. ai/errors.ts:6 "Claude isn't available in this view." -> "Claude can't help from this window. Open CareerOS in a chat in the Claude app, or do this by hand."
6. linkedin/copy.ts:15 "LinkedIn didn't show this list in time." -> "LinkedIn was too slow to show this list. Try again, or paste the text."
7. profile/copy.ts:70-72 "Confirm all" -> "Confirm all 8 facts" (the count in the label; also say "only if you have checked them").
8. resume/copy.ts:3-4 "Read the fit first." -> "Check this job first, then write your resume."
9. fit/copy.ts:32 "Claude's read: ..." -> "Why: ..."
10. profile/copy.ts:94 "YYYY or YYYY-MM" -> "Year or month, like 2021 or 2021-06".
Runners-up: "Deprioritize" row heading, "Boilerplate", "Knockouts" ("Questions the application may ask" is good, keep that, drop the code name from any visible place), SIGN_IN_MESSAGE needs "Then press Read again".

## Glossary: yes, the app needs one (and has none)
Put it in docs/design-system.md and test strings against it.
| Use | Never use |
|---|---|
| fact (one thing in your profile) | record, item, detail, achievement |
| confirm (you say it is true) | approve, verify, accept |
| source (where a fact came from: file, link, typed) | basis, origin |
| job (a posting you track) | target, role, requisition |
| check a job (the fit read) | fit read, verdict, score |
| gap (a requirement you do not meet) | weakness, new to you (as a label, soften) |
| line (one sentence in a resume) | bullet, edit (for resumes) |
| suggestion (LinkedIn text from Claude) | proposed text, edit |
| download (resume file) | send, export (keep "export" only for backups) |
| backup (one file of your data) | export, archive |
| priority group (job grouping) | tier, bucket |

## Missing for someone like me
1. A glossary and a one-page voice guide (calm, direct, "you", no exclamation marks).
2. A kind first-run line that does not pretend nothing happened and does not gush.
3. Error messages that all say what is safe ("Your work is saved") and the next step.
4. Plain labels on the four job groups, with a single sentence on how the order is chosen.
5. "Skip this one" with a gentle reason pattern ("This job asks for X; your profile has none. Your time is better spent on...").

## Questions for the owner
1. Is "fact" the one word you want, given people may call these "experience"? (Affects the whole app.)
2. Should the first-run flow say anything about layoff or stress, or stay neutral?
3. Is bulk "Confirm all" meant to stay, given it works against the "nothing counts until you say so" promise?

## How I reviewed
Paper only, because many reviewers run at once. I did not use the built-in browser, start the dev server, or run npm test, e2e or build. I read every copy.ts, features/messages.ts, ai/errors.ts, docs/reviews/PROTOCOL.md, README "Not yet", the open issue list, and the screenshots site/screenshot-targets.png and screenshot-firstrun.png. I did not read the specs in depth or the strings that live outside copy.ts (ingest/pageText.ts, domain/labels.ts, export/resumeModel.ts, nav.ts, Shell.tsx), so those are unreviewed. Reading-age claims are my estimate, not a measured score.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority (Now / Next / Later) | Rough effort (S / M / L) | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Glossary plus a copy lint test (banned words: record, tier, target, basis) | Four names for one thing (finding 1); TOO_LONG duplicated in two files (profile/copy.ts:7, ai/errors.ts:9) | Every user, and contributors | Now | S | Yes (supports promise 1 by being clear what "confirmed" means) |
| 2 | Plain job group names with a one-line "why this order" | "Opportunistic", "Deprioritize" and numbered headings in targets/copy.ts:6-11; shown in screenshot-targets.png | People new to the app, stressed | Now | S | Yes (promise 2) |
| 3 | Error messages with next steps and "your work is safe" | ai/errors.ts:10, messages.ts:16, linkedin/copy.ts:15 stop at "try again" | Anyone who hits an error | Now | S | Yes |
| 4 | Undo for Reject (and for Confirm all) | Already listed in issue #8 (Reject undo); bulk confirm risk in profile/copy.ts:70 | Anyone reviewing many facts | Next | M | Yes (promise 1) |
| 5 | Kind first-run and an "Add this later" path that explains what is lost | firstrun/copy.ts has two skip routes with the same meaning; no acknowledgement of the situation | People after a layoff | Next | S | Yes |
| 6 | Mock interview (already roadmap) | Issue #7 and README "Not yet" | Anyone with an interview coming | Later | L | Yes if answers draw only on confirmed facts |
| 7 | LinkedIn write-back (already roadmap) | Issue #6 and README "Not yet"; today people copy text by hand (linkedin/copy.ts:22) | LinkedIn-heavy searchers | Later | L | Mostly (promise 3 needs care; promise 1 intact) |
| 8 | Plain-language "How this works" page, linked from Profile and Jobs | Intros run long (finding 12) because they explain the honesty model inline | New users | Next | S | Yes |
