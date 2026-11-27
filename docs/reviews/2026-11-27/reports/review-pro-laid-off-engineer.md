# Laid-off senior engineer (Kevin Tran): review of CareerOS 0.1.1

## Verdict
I would try it tonight and probably keep it for the 5 to 10 jobs I care about, but I would not run all 40 tabs through it. The honest skip call, the quote-backed facts and the code-checked resume are things ChatGPT does not give me. But everything is one job at a time, a confirm-everything profile costs minutes I resent, and nothing helps me triage in bulk. I would tell a friend "good for the shortlist, not for the pile". (Impatient: I judged on paper and would abandon any step that stalls past about 30 seconds with no progress.)

## What works
- Skip advice with a reason and no score. fit.md: forced "skip" when a must-have is missing, at most three gaps, scores stripped. ChatGPT flatters me; this does not.
- Every fact keeps its source quote (profile.md "Where this came from"). I can see why a line exists.
- Resume lines are code-checked: invented figures, tools, names and stock adjectives are dropped, and the dropped count is shown (resume.md). A one-line "N lines need confirming" at download is honest and fast.
- Jobs list is scannable: tier, reason, next step, status in one row (site/screenshot-targets.png). The "Posted over 3 weeks ago" note matters when I am racing a severance clock.
- Backup, restore and delete with typed DELETE (settings.md). My data is mine.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Speed / jobs | Jobs are added one at a time (link or paste). With 40 open tabs this is the bottleneck, and each fit read is a separate click and a wait of "a minute". | targets.md "Adding a target"; fit.md "Claude can take a minute"; copy.ts ADD_JOB, READ_THE_FIT | Paste many links at once, queue the reads, show progress. |
| 2 | Major | Speed / profile | After import every fact is "unreviewed" and the resume marks lines resting on unconfirmed facts. For a 12-year, four-transfer history that is dozens of rows to confirm. "Confirm all" exists but the intent to review each is the promise, so it feels like homework before any payoff. | profile.md "Confirm all"; resume.md yellow-mark count; firstrun.md "about ten minutes" | Let first run reach a fit read before full review (it does), and show the biggest-impact facts first (Today already has "Confirm N facts your resume relies on"). Keep that. |
| 3 | Major | Vs ChatGPT | Nothing on the screens tells me in one line why this beats pasting my resume and a job into ChatGPT. The advantages (no invention, skip honesty, tracker) are real but only visible after the work. | README, firstrun copy has no comparison; STEPS copy | State the three differences on first run; show a sample skip read before asking for my resume. |
| 4 | Major | Trust / Skip | A Skip is forced only when a must-have "gate" is missing. Four internal transfers means my titles are messy; if the profile misses something, I get a wrong skip with no override on the verdict itself. Only tier is editable. | fit.md "forces the verdict"; "When the person set the tier, nothing changes" | Let me say "I have this" on a requirement and re-read; show which record would change the read. |
| 5 | Major | Links | Reading links needs the Claude desktop app chat; in the installed window it fails and I must paste. Most job boards I use are behind logins, so paste will be the common path. | targets.md "Claude app's browser is not available"; settings.md | Make paste the visible default; a one-click "paste from clipboard". |
| 6 | Minor | Resume | Resume exits only as one tailored Word or PDF per job; PDF fails on non-Latin characters. No base resume I can re-use for jobs I apply to fast. | resume.md Download; issue #8 | Fix Unicode PDF (#8); add an untailored "base" export. |
| 7 | Minor | Honesty limits | Dates that do not match their quote are dropped silently (issue #9). For a career with overlapping transfers, a missing date makes me doubt the tool. | issue #9 "Dates ... dropped without telling the person" | Show "date left out: not in your resume" on the record. |
| 8 | Minor | Return tomorrow | Today shows "Nothing needs you right now." Nothing pulls me back: no follow-up dates, no "applied 7 days ago". | today/copy.ts NOTHING_NEEDED | Add dated nudges stored locally. |
| 9 | Minor | LinkedIn | LinkedIn edits are copy-paste only and the import is partial ("may not show everything"). Cover letters absent too. | linkedin-edits.md; profile/copy.ts LINKEDIN_MAY_BE_PARTIAL; README Not yet | Acceptable now; keep #6 behind resume work. |
| 10 | Idea | Compare | Side-by-side of jobs to decide where to spend the week. | targets.md has tiers, no compare | Compare view of top 3 reads. |

## Missing for someone like me
1. Bulk add and batch fit reads for a pile of jobs.
2. A first-run line that says why this is better than ChatGPT, before I invest.
3. A way to correct a fit read ("I do have this") without editing my profile by hand.
4. Follow-up reminders and a weekly "who to nudge" list (referral next-steps exist but no tracking of outreach).
5. Interview prep and cover letters (both in Not yet; mock interview is #7).

## Questions for the owner
1. Is the confirm-every-fact step a promise you will not loosen, even for a fast "preview" resume with all lines marked?
2. Do you want to be a shortlist tool (5 to 10 jobs) or a pipeline tool (50 jobs)? That changes whether bulk add is Now.
3. Should the app say outright it is competing with a ChatGPT workflow, and show a side-by-side?

## How I reviewed
Paper only, as asked: no browser, dev server, tests or build. I read PROTOCOL.md, specs for firstrun, fit, targets, profile, resume, linkedin-edits and settings, copy.ts for firstrun, fit, targets, today, profile and links, the README "Not yet" list, open issues (#6, #7, #8, #9, #13) and site/screenshot-targets.png. Anything about actual wait times is an assumption from the spec's "can take a minute". I did not look at my-trial/.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority | Rough effort | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Bulk add jobs (paste many links or texts) with a queued fit read and progress | One-at-a-time add and read (targets.md, fit.md) cannot cover 40 tabs | Laid-off people with a long list | Now | M | Yes: no score, no server |
| 2 | "Why this beats ChatGPT" first-run sample: a sample skip read shown before upload | firstrun copy has no value pitch; sceptical users leave | Sceptics, ChatGPT users | Now | S | Yes |
| 3 | Disagree with a requirement result ("I have this") and re-read | Forced skip with only tier editable (fit.md) | People with messy titles | Next | M | Yes, if the person's claim is stored as a typed, confirmed fact with source "Typed by you" |
| 4 | Paste-first job add with clipboard shortcut; warn early when link reading is unavailable | Link reading limited to desktop chat (targets.md) | Everyone behind logins | Now | S | Yes |
| 5 | Follow-up reminders and applied-date nudges on Today | Today empty state "Nothing needs you right now"; no reason to return | Active searchers | Next | M | Yes (local only) |
| 6 | Unicode PDF font and base (untailored) resume export | Issue #8 PDF fallback; no quick reuse | Anyone with accents in name | Next | S | Yes |
| 7 | Tell me when a date or number was left out and why | Issue #9 silent drops | Long-career users | Next | S | Yes, strengthens promise 1 |
| 8 | Job compare view for the top three reads | Choosing where to spend the week; tiers only | Shortlist builders | Later | M | Yes if no score |
| 9 | Mock interview (issue #7) | README Not yet; engineers need loops prep | Engineers | Later | L | Yes |
| 10 | LinkedIn write-back (issue #6) | Copy-paste is tolerable; risk with LinkedIn terms | Everyone | Later | L | Mostly; terms risk |
