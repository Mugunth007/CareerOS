# Startup CTO (hiring manager): review of CareerOS 0.1.1

## Verdict
I would not reject a resume from this tool on sight, which is rare. The lines are plain and quantified, and the banned-word list and number check keep out the AI filler I screen against. But the output proves less than it appears to: it checks that words and numbers appear in the profile, not that the person owned the work. Blind spot: I overweight startup pace and underweight big-company experience, so I may be too hard on the tool's flat treatment of scope.

## What works
- Lines carry a figure and an outcome. In screenshot-resume.png: "Led the migration to usage-based pricing and added $2.4M ARR in two quarters." and "Raised trial-to-active conversion from 31% to 37% across 14 experiments". That is what I screen for.
- Banned stock phrases are dropped in code, not just asked of the model (spec resume.md, "The answer is checked"; writeResume.ts hasBannedWord, MAX_LINE 300).
- A figure not in the records kills the line (resume.md; the edit message "This number isn't in your profile"). Fabricated metrics are my number one reason to reject.
- The job's own wording is not accepted as evidence (resume.md, requirement-word rule). This stops keyword-stuffed resumes echoing my posting.
- The fit read can say Skip, and a failed must-have forces Skip (fit.md). I want candidates to stop applying to jobs they cannot do.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Honesty vs scope | The checks cannot tell "led" from "helped", so scope and ownership, the thing I hire on, is unverified. The resume shows "Led" with no team size or role in the decision. | honesty.md "Known limits": cannot see negation or scope; writeResume.ts rule 3 only asks the model not to turn "supported" into "led". | Have the profile ask for each achievement: your role (owned / shared / contributed), team size and period. Show it on the line's "what it rests on" panel. |
| 2 | Major | Trust signal | The yellow marks mean "not confirmed by candidate". They read as a defect and cannot be seen by me. In the screenshot, all 15 lines are marked, so the product's honesty feature is mostly a to-do list. Downloads still go out marked or unmarked identically. | resume.md "Download": the files carry the checked lines only; no mark in the docx/pdf. The screenshot shows "15 lines rest on facts you haven't confirmed". | Make confirming the default path (confirm all in one pass). Do not add visible marks to the file. A hiring manager sees only the finished resume, so "never invents" is invisible to me. |
| 3 | Major | Verification | Nothing lets me verify a claim. Confirmed means the candidate clicked it. There is no way for a candidate to hand me evidence such as a link, repo or reference. | resume.md only lists the header and links confirmed by the person. | Offer an optional "evidence" field per achievement (public link, reference name) that appears as a footnote only when the person adds it. |
| 4 | Minor | Summary line | The summary is a restated achievement ("Product manager who moved customers to usage-based pricing..."). It adds nothing after the first bullet. It is a wasted line at the top, where I read hardest. | screenshot-resume.png Summary vs first experience line. | Prefer a one-line scope statement (level, domain, team size) built from the position record, or omit the summary when it duplicates a bullet. |
| 5 | Minor | Fit read | Fit is driven by the person's profile alone. It tells candidates the "Skip" verdict from the posting's must-haves, but postings overstate must-haves. A candidate told to skip a role I would interview for is a loss. | fit.md: a "new" must-have forces skip. Targets screenshot reasons off posting text. | Say in the Skip reason that the posting's must-have list may be softer than written, and let the candidate override with a note. The skip is already the person's call, so state that clearly. |
| 6 | Minor | Role guidance | Candidates are not told what a Series B startup values: breadth, ownership, shipped outcomes, speed, comfort with ambiguity. The tool applies one standard to every company. | No company-stage handling in assessFit.ts or writeResume.ts prompts. Tier rules are generic. | Add a short "what this kind of role looks for" note derived from the posting (stage, team size if stated). Keep it as words, not a score. |
| 7 | Minor | Big-company bias check (my blind spot) | Big-company experience carries scope in different units: systems, orgs, budget. The number check handles figures but a line like "Owned part of a platform serving millions" depends on the person's own wording. I may undervalue this and the tool gives no way to state it. | resume.md number rules compare figures only. | Treat scale words as profile facts the person can add, same as figures. Do not auto-translate big-company scope into startup terms. |
| 8 | Idea | Format | Single-column, real headings, no tables or images, Georgia/Times. This is good for ATS and for my reading. | resume.md "Download", Word and PDF specs. | Keep. |

## Missing for someone like me
1. Any signal of ownership, team size and level on each line.
2. A way to verify claims (evidence links, references).
3. A short "why I am a fit for this stage of company" line. Not a cover letter, a "Not yet" item.
4. Candidates told what hiring managers skim: top third of page one, first line of each role.

## Questions for the owner
1. Should an achievement carry an ownership field (owned / shared / contributed) the model must preserve?
2. Do you want candidates to export a separate "evidence appendix", or is the resume file the only output?
3. Is a Skip verdict allowed to be overridden with a written reason that the app then respects in later reads?

## How I reviewed
On paper only. I read docs/reviews/PROTOCOL.md, docs/specs/resume.md, fit.md and the Known limits in honesty.md, app/src/ai/tasks/writeResume.ts, and the screenshots site/screenshot-resume.png and screenshot-targets.png. I listed the export folder, README "Not yet" and open issues (#3 to #14, #45). I did not open the built-in browser, start the dev server, or run npm test, e2e or build, because many reviewers run in parallel. I did not read the export code line by line, so the docx/pdf layout claims come from the spec. I did not read my-trial/.

Answers to the prompt questions:
- Line I would call about: "Led the migration to usage-based pricing and added $2.4M ARR in two quarters." Scope is partly clear (a migration, a number, a time). I would still ask how big the team was.
- "Never invents a fact" is visible to the candidate (yellow marks, "1 line Claude suggested was left out") but not to me. On the file I receive it is invisible. I only notice it by the absence of filler.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority | Rough effort | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Ownership and scope fields per achievement (role, team size, period) | Checks cannot see "led" vs "helped" (honesty.md Known limits); I hire on ownership | Candidate, hiring manager | Now | M | Yes: facts come from the person, shown with source words. Related to issue #10 (fact-check gaps), not the same |
| 2 | Bulk confirm of marked lines with a review pass | Screenshot shows 15 of 15 lines unconfirmed; honesty becomes a chore | Candidate | Now | S | Yes: nothing confirmed until the person says so |
| 3 | Optional evidence links per achievement, shown as footnotes | I cannot verify claims; confirmed only means self-attested | Candidate, hiring manager | Next | M | Yes: data stays in the person's account |
| 4 | Role-stage note in the fit read (startup vs large company, in words) | Generic fit; candidates are not told what my kind of role looks for | Candidate | Next | S | Yes: no score, words only |
| 5 | Summary built from scope (level, domain, team size), not from a bullet | Summary duplicates the first bullet in the screenshot | Candidate | Next | S | Yes |
| 6 | Skip override with a written reason that later reads respect | Posting must-haves are often softer than stated; forced skip (fit.md) | Candidate | Later | S | Yes; the person decides, the verdict stays honest |
| 7 | Big-company scale facts (org, systems, budget) as profile fields | Guards against my startup bias; scope in different units | Candidate from big company | Later | S | Yes |
| 8 | Cover letters (already in README "Not yet") | A two-line "why this stage" would help; keep it facts-only | Candidate | Later | L | Yes if built on the same line check; not in an open issue |
| 9 | Mock interview (issue #7) | Evidence-probing questions on each resume line would test ownership claims | Candidate | Later | L | Yes; issue #7 priority is right as Later |
