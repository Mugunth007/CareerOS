# Occupational psychologist (unemployment and wellbeing): review of CareerOS 0.1.1

## Verdict
I would recommend it to my support groups with two caveats. The core design is kind in the right ways: the person decides, nothing is scored, and "New to you" is stated plainly. But the app is silent at the moments that hurt (a verdict of "Skip this one", a Rejected status, an empty Today) and shows no progress at all, so people could drift away unnoticed.

## What works
- No score anywhere (spec fit.md "Reading it": no percentage, bar or count). Scores are a known driver of rumination in jobseekers; this is the right call.
- "You decide how much time each job gets" (targets/copy.ts INTRO) and tier/status edited by the person (targets.md). This restores a sense of control.
- Gaps capped at three under "Work on these" (fit.md). Limits overwhelm and gives a short, actionable list.
- Honest skip advice with a reason, and "Nothing to do" as the next step (fit/copy.ts NOTHING_TO_DO) gives permission to stop spending effort.
- First run: "This takes about ten minutes. You can stop and come back." (firstrun/copy.ts) and "Skip for now" lower the entry barrier. "Nothing counts until you confirm it" gives agency.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Skip verdict | The hardest moment: a person who badly needs work, on a job they wanted, reads "Skip this one" plus a flat reason such as "This job requires X, and nothing in your profile shows it." The forced-skip reason text is blunt and says nothing about what the person does have, or that the call is theirs. | fit.md "The answer is checked" (forced reason string); fit/copy.ts VERDICT_WORDS; the person can only override tier by hand | Keep the verdict. Add one fixed line under any Skip: "This is a read of the posting against your profile, not a judgment of you. The decision is yours." Rewrite forced reason to lead with what the job asks: "This role requires X. Your profile does not show it yet." Lead the Claude prompt to name one real strength (from a confirmed record) first, only when a record supports it. |
| 2 | Major | No progress or small wins | Nothing shows what the person has done. Today only lists what is outstanding; an empty list says "Nothing needs you right now." which reads as flat or as "you are done and have nothing". Applied/Interviewing jobs give no sign of effort made. | today.md "When there is nothing"; today/copy.ts NOTHING_NEEDED; no progress strings in any copy.ts | Add a quiet, non-scored "Done recently" line on Today in words (for example "You confirmed 6 facts and read 2 jobs this week"). Counts of the person's own actions are fine; they are not a fit score. Make NOTHING_NEEDED warmer: "You're up to date. A good moment to add a job or take a break." |
| 3 | Major | Rejected status | A recruiter rejection is the single most painful event. Status "Rejected" is just a dropdown value; the job then silently vanishes from Today (today.md: Rejected gives nothing) and sits in the list with its old reason and next step. No acknowledgement, no prompt to reflect or to move on. | today.md "The list"; targetLogic.ts statuses; targets.md within-tier order | When status changes to Rejected or Withdrawn, show one line once: "That's hard to hear. It says little about your worth. Want to look at your next job?" with a link to Today. Keep it dismissible and never repeated. Sort Rejected below active jobs (already done) and collapse them. |
| 4 | Major | Distress | The tool never recognises distress. Free-text fields (what you want, limits, contact, feedback) can hold words like "hopeless" or "I can't do this anymore". Nothing points to support, and Claude's prompts carry no safety instruction. | firstrun/copy.ts WANTS_LABEL/LIMITS_LABEL; feedback feature; no support text in any copy.ts or assessFit.ts | Do not build a detector or therapy. Add one static line in Settings and the Feedback screen: "Job loss is hard. If you are struggling, talk to someone: a friend, your doctor, or a local helpline." plus a link to a regional directory. Add a one-line instruction to the Claude prompts: if the person writes of self-harm, stop the task and give support information. (This is a signpost, not care; I am deliberately keeping to what a job tool can do.) |
| 5 | Minor | Long list | Many jobs create a wall of rows under four tier headings, each with reason and next step. Tier 1 is called "Apply this week", which sets an implicit weekly quota and can read as failure when missed. | targets/copy.ts TIER_HEADINGS | Rename tier 1 "Apply soon" and 2 "Next" or keep and let the person rename. Show only the first few rows of each tier with "Show 5 more". |
| 6 | Minor | "Deprioritize" and "Posted over 3 weeks ago" | Tier 4 wording is managerial. "Posted over 3 weeks ago" can read as "you are too late" on a job the person is anxious about. | targets/copy.ts TIER_HEADINGS[4], POSTED_LONG_AGO | "Not a priority" for tier 4. Soften to "Posted 3+ weeks ago. It may be filled; worth a quick check." |
| 7 | Minor | Rejecting facts | "Reject" on a profile fact sits next to a resume being read as a list of items "to confirm". A person with a gap or short tenure may feel the tool is auditing them. Rejection is also permanent (Reject undo postponed, issue #8). | profile/copy.ts REJECT, TO_CONFIRM; profile.md line 28 | Prefer "Not true" or "Remove" in the label, and ship Reject undo (#8) sooner: a mis-click on a hard-won achievement is distressing. |
| 8 | Minor | Gap language | "New to you" is honest and gentle. But "Partly" and "Transferable" are mixed with "Work on these" with no next action to take. A gap with no route feels like a verdict. | fit.md "Reading it"; fit/copy.ts WORK_ON_THESE | Under each gap add a one-line next action from Claude ("Name one project where you did this" or "Ask your referral about it"). |
| 9 | Idea | Pacing | The three first-run steps assume energy. People in the first weeks after a layoff often have little. | firstrun/copy.ts STEPS | Show a visible "Step 1 of 3 done" tick on return so the person sees what they already did. |

## Missing for someone like me
1. Any visible progress or "you did something today" signal (finding 2).
2. A moment of acknowledgement on rejection and on Skip (findings 1, 3).
3. A signpost to human support (finding 4).
4. An optional "rest" action: mark Today as done for the day, or snooze it, so the tool does not feel like a constant to-do list.
5. A gentle prompt for the person who has not opened the app in days (cannot be done without tracking or a server; at most on return, show "Welcome back. Here is the one thing to do first."). This respects promise 3.

## Questions for the owner
1. Are you willing to add a small amount of fixed supportive text (skip, rejection, support line), or does the tone of "no coaching" matter more to you?
2. May Today show counts of the person's own completed actions (not scores)?
3. Should Claude be allowed to name a strength before a skip verdict, provided a confirmed record backs it?

## How I reviewed
Paper only, as requested: no browser, dev server or npm commands. I read docs/reviews/PROTOCOL.md, specs fit.md, today.md, targets.md, profile.md, README, the copy.ts files for fit, today, targets, profile, firstrun and settings, the assessFit.ts prompt (grep only) and site/screenshot-targets.png. I did not read the feedback or resume copy in depth. I did not see the running app, so layout-level feelings (how a skip verdict is visually framed) are assumptions. Open issues checked: #7 mock interview, #6 LinkedIn write-back, #8 (Reject undo) are relevant; nothing open covers wellbeing.

## Features to build
| # | Feature | Why (problem, evidence) | Who it is for | Priority | Rough effort | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Supportive framing under "Skip this one" (fixed line, strength-first reason) | Hardest moment; blunt forced reason in fit.md | Anyone with a Skip verdict, especially long-term unemployed | Now | S | Yes. Static text; reason still from confirmed records |
| 2 | Rejection acknowledgement on status change to Rejected/Withdrawn | Rejected jobs just vanish from Today (today.md) | People with several rejections | Now | S | Yes |
| 3 | Support signpost (Settings, Feedback, prompt instruction) | No distress handling anywhere | People in crisis; support-group members | Now | S | Yes. Static; no tracking |
| 4 | "Done recently" progress line on Today, warmer empty state | No progress shown; NOTHING_NEEDED is flat | Everyone, especially after weeks of no replies | Next | M | Yes, if counts are of own actions, not scores |
| 5 | Reject undo (open issue #8) | Permanent reject of a fact is distressing | People mis-clicking on achievements | Next | S | Yes |
| 6 | Next action per gap in "Work on these" | Gap with no route reads as a verdict | People with career-change gaps | Next | M | Yes, grounded in profile records |
| 7 | "Welcome back" and one-thing-first view when returning | Energy is low; list can be a wall | People after a break | Later | S | Yes, local only |
| 8 | Collapse long tiers and archive Rejected | Long list is demoralising | Heavy users with 15+ jobs | Later | M | Yes |
| 9 | Mock interview (open issue #7) | Interview anxiety; practice builds confidence. Keep feedback kind | People with few interviews | Later | L | Yes if no scoring |
