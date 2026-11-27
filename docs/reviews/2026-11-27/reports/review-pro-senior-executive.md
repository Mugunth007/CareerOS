# Senior executive (Robert Klein, ex-VP Finance, 54): review of CareerOS 0.1.1

## Verdict
Not yet for me. The honesty rules are the first thing in this category I would trust with my own history, but the tool is built for a 1-page, one-posting, junior-to-mid product CV. I run a network-led search toward CFO, interim and board roles, and a "paste a posting, get a Skip/Apply" flow barely touches that. I would try it once for the fact-checked resume and the LinkedIn rewrite. I would not come back daily, and I would not yet tell a peer to use it.

## What works
- No invented facts. Every line must rest on named records and every figure must exist in them (spec resume.md "The answer is checked"). For a finance person who signs things, this matters. A resume that cannot overstate my EBITDA bridge is worth something.
- Honest skip advice with a reason and no score (fit.md). "Skip this one" with a gate failure forced by code is how a good recruiter talks.
- Dates and headings come from the profile only (resume.md "The page"). It cannot silently make my career look different.
- Confirm-before-send marks and a count before download (screenshot-resume.png: "15 lines rest on facts you haven't confirmed"). It is anxious-making at 15, but it is honest.
- Local data, Word and PDF with plain structure (one column, no tables). That passes the ATS tests my outplacement firm cares about.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker | Resume format / 30 years | Nothing condenses a long career. Every position shows with a heading, "every position that is not rejected shows", dates on each. Max 6 lines per position and a two-page warning only (and download still allowed). There is no "earlier career" block, no way to collapse 1995-2008 into one line. | resume.md "The page", "Download"; screenshot-resume.png shows dated headings per role | Add an "Earlier experience" mode: fold chosen positions into one line of title, company, no dates, built by code from the records. Let me pick the cut-off. |
| 2 | Blocker | Age bias | Dates are always printed, education and credentials show "the year" (resume.md). I cannot hide a 1992 degree year. The person has no control, and the tool has no stance on it. A 54-year-old will notice this in the first minute. | resume.md "Education and credentials lines ... the year" | Per-record "omit date from resume" switch (code-enforced, still honest because the record keeps it). Say the tradeoff plainly. |
| 3 | Major | Job-posting-centred flow | The journey is "Add one job" (firstrun.md step 3); the app cannot start from a person or a company. My leads arrive as a name and a phone call. A job can be added by company and role, but then "Paste the posting text to get a fit read" (fit.md) blocks everything. Contact is a single free-text field (targets/copy.ts:57 "Someone you know there, or the recruiter"). | fit.md "When it cannot be read"; targets.md "The list" | Add a "Conversation" lead type: person, company, source, last touch, next touch, what they said. Resume tailoring and a fit read should work from a described role (typed bullets), not only a posting. |
| 4 | Major | Executive/board CV formats | One format only: Summary, Experience, Skills, Education, Credentials. No board or advisory bio, no CFO leadership profile with scope (revenue, P&L, headcount, deals), no interim "engagements" layout, no 3-line "career highlights" block. Summary capped at 2 lines. | resume.md "At most 2 summary lines, 6 experience lines per position and 12 skills" | Add named formats: Executive (profile + selected achievements), Interim/engagement list, Board bio (150 words). Same line checks. |
| 5 | Major | Honesty check vs executive language | The check drops lines using a word from the job requirements that none of the cited records contains. Executives write at the level of the job ("capital allocation", "investor relations"). Strict wording will drop true statements, and I will see "1 line left out" without knowing which. Also title words (director, head of, chief) are policed in LinkedIn edits. | resume.md; linkedin-edits.md line 23 | Show the dropped lines and the exact reason, with "Add this fact by hand" beside each. |
| 6 | Major | Tone and premium feel | The copy says "This takes about ten minutes" and "Work on these", with a first-run that asks "What kind of role do you want next?" in one free-text box. Fine for a PM; a CFO has three tracks (CFO, interim, board) and wants to hold them in parallel. No separate directions. My blind spot: I expect polish, and the screenshots are clean but look like a consumer app, not an executive tool. | firstrun.md step 1; screenshot-firstrun.png | Allow several directions, each with its own resume angle. |
| 7 | Minor | Confirmation burden | 30 years means perhaps 150+ records. Confirm is per record or per section/source. 15 marked lines on a 1-page sample CV is tolerable; on mine I would quit. Reject cannot be undone yet (issue 8). | profile.md "Reading the screen"; issue #8 | Prioritise Reject undo; add "Confirm all, then review exceptions" with a visible diff of anything edited. |
| 8 | Minor | PDF characters | Standard Times font only; a name with a diacritic or a non-Latin character blocks PDF. Executives with international careers hit this. | resume.md "Download"; issue #8 (Unicode PDF font) | Move Unicode PDF up. |
| 9 | Minor | Privacy of data | I believe the "stays in your Claude account" promise, but my CV and my previous employer's numbers go to Claude. Healthcare financials may be confidential. The README promise is about CareerOS, not about what I paste. | README, PRIVACY.md (not deeply read) | State a one-line rule on confidential figures: use ranges or percentages. |
| 10 | Idea | Referral advice | "Apply, with a referral" gives "Find someone at <company>" (fit.md). For me this is the real move, but the tool stops at the sentence. | fit.md "What it does to the job" | Search the profile and imported contacts for connections, offer a draft note I send myself. |

## Missing for someone like me
1. A way to shorten 30 years honestly: earlier-career fold, date controls, 2-page discipline with a real fit check.
2. A network pipeline: people, warm intros, follow-ups, with "who do I know at this company".
3. Executive, interim and board formats, and a way to run three tracks.
4. Working from a role described in a call or a search firm's brief, with no posting to paste.
5. Cover note / outreach email drafts (README "Not yet") - for network-led search these matter more than cover letters.
6. A calm answer to "will this make me look old?" - none anywhere in the copy or specs I read.

## Questions for the owner
1. Is the target user a mid-career applicant to postings, or do you want senior and executive people (network-led, interim, board)? That changes the whole product shape.
2. May a person hide dates on the resume (code-enforced, still traceable to the record), or does "nothing is hidden" apply to the output too?
3. Are outreach drafts out of scope because they are messages sent on someone's behalf, or only because nobody has built them?

## How I reviewed
Paper review only, no app run, no browser, no dev server, no tests (many reviewers in parallel). I read PROTOCOL.md, README "Not yet", specs firstrun, profile, fit, targets, resume and linkedin-edits (partly), firstrun and targets copy.ts, and site/screenshot-resume.png. I listed open issues with gh. I did not read settings.md, honesty.md, the task prompts or other screenshots in full; anything about them is assumption. I did not read my-trial/. The two direct answers:

- Is this a tool for someone at my level? Partly. Its trust model suits me; its shape (one posting, one CV, 6 lines a job, all dates) does not yet.
- What would an executive search consultant say about the resume? "Honest, clean and ATS-safe, but it reads like a task list: dated role after dated role, no scope (revenue, headcount, deal size), no leadership profile, no earlier-career fold and a 2-line summary. It would not survive a CFO or board shortlist without rework."

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority (Now / Next / Later) | Rough effort (S / M / L) | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Date controls and "earlier experience" fold on resume | Every position and year shows (resume.md "The page"); 30-year histories and age bias have no answer | Senior, 50+, long careers | Now | M | Yes: built by code from records, nothing invented |
| 2 | Executive and board resume formats (leadership profile with scope, interim engagements, board bio) | One fixed layout, summary max 2 lines (resume.md) | CFO, interim, board seekers | Next | M | Yes: same line checks |
| 3 | Network leads: people and conversations as first-class items, with last/next touch | Contact is one text field (targets/copy.ts:57); step 3 requires a job (firstrun.md) | Network-led searchers | Now | M | Yes: local data |
| 4 | Fit read and resume from a described role, no posting | "Paste the posting text to get a fit read" is the only path (fit.md) | Anyone hearing of roles by phone or from search firms | Next | S | Yes |
| 5 | Show dropped lines with the reason, plus add-the-fact shortcut | "1 line ... left out" with no detail (screenshot-resume.png) | All; executives most | Now | S | Yes (honesty made visible) |
| 6 | Multiple directions (CFO / interim / board) | Step 1 is one free-text pair (firstrun.md) | Parallel-track searchers | Later | M | Yes |
| 7 | Reject undo (open issue #8) and Unicode PDF font (#8) | Large profiles make mistakes likely; PDF blocked by some names | Long careers, international | Next | S | Yes |
| 8 | Outreach and referral note drafts you send yourself (not in "Not yet" list, close to cover letters) | "Find someone at <company>" ends with a sentence (fit.md) | Network-led searchers | Next | M | Yes if every fact is checked and nothing is sent by the tool |
| 9 | Mock interview (open issue #7) with executive scenarios | Board and CFO interviews are story-driven; on the roadmap | Senior | Later | L | Yes |
| 10 | LinkedIn write-back (issue #6) | Copy and paste edits; low priority for me, my profile is mostly fine | All | Later | L | Yes if opt-in |
