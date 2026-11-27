# Denise Carter, retail store manager moving to corporate ops/training: review of CareerOS 0.1.1

## Verdict
I might get a useful result, but only if my daughter sat next to me for the install, and I would be on my own the first time Claude says "artifact". The honest skip advice and the "every fact shows its source" idea are what I wanted, because I have been burned by resume sites. Nothing in the tool speaks to someone with 15 years of store management and no degree, so I would not tell a friend yet. (Blind spot: when I get stuck I assume it's me and quietly close the window. Several findings below are places where I would have done that and you would never hear about it.)

## What works
1. Step 1 asks plainly "What kind of role do you want next?" and "Anything you won't accept? (pay, location, hours)" (firstrun/copy.ts). The second question is exactly my situation (I can't move from Ohio).
2. "This takes about ten minutes. You can stop and come back." and a "Set up later" link on every step (firstrun spec). It lowers my anxiety.
3. Fit verdicts are words: "Apply", "Apply, with a referral", "Skip this one" (fit/copy.ts), with a reason. The screenshot (site/screenshot-targets.png) reads like a person talking, and "Find someone at Acme who can refer you" is a next step I can do.
4. Resume honesty: "N lines rest on facts you haven't confirmed" and "left out because your profile doesn't support them" (resume/copy.ts). I believe a tool that admits what it dropped.
5. Settings: "Export backup", and "Type DELETE to confirm" with a warning to back up first (settings/copy.ts). My data feels mine.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker | Install | The install steps are three lines and assume I know what "add the plugin in Claude" means. The README has a comment "install steps: confirm before launch". The skill talks about "artifact", "capabilities" and a release link. If the plugin step fails, I have no recovery text. I would blame myself and stop. | README.md "Install"; plugin/careeros/skills/careeros/SKILL.md | Write install as numbered steps with a picture per step, and say what I should see after each one. Include "if you don't see this, here's what to do". |
| 2 | Major | Jargon | Words I don't use: "records", "record" ("Added 14 records from resume. Check each one and confirm it."), "source", "Claude's read", "tier", "Opportunistic", "Deprioritize", "Boilerplate", "Gate/Core/Listed" mapped to "Must have/Core/Also listed", "Knockouts" (the code name; the UI says "Questions the application may ask"). | profile/copy.ts describeRead; targets/copy.ts TIER_HEADINGS, TIER_LABEL | Say "facts" everywhere, never "records". Rename tiers to plain time words ("This week / Soon / If time allows / Not worth it"). |
| 3 | Major | Profile | "Confirm" and "Reject" are not explained at the moment they matter. A first resume can produce dozens of items. "Confirm all" exists, but nothing tells me whether it is safe. I might click Confirm all just to get through it, which defeats promise 1. Or I might sit paralysed. | profile/copy.ts INTRO, CONFIRM_ALL, toConfirm | Add one sentence next to the buttons: "Confirm means 'yes, that's true'. Reject means 'don't ever use this'." Show a sample of one fact with its source words. |
| 4 | Major | Fit for my story | Nothing is written for retail-to-corporate career changers. My strengths (running 80 people, a store P&L, shrink, scheduling, training new hires) are "transferable" skills, and the fit labels do include "Transferable". But the must-have gate for "Bachelor's degree" on corporate postings is how I get a Skip. I can't tell whether it says "Skip: you have no degree" when 10 of 12 similar jobs would take experience instead. | fit/copy.ts RESULT_LABELS and GROUPS; no retail language in app/src or docs/specs (searched) | Test the fit prompt with a no-degree store manager against "or equivalent experience" postings. Say in the reason when a degree is the only gap and the posting allows experience. |
| 5 | Major | Links | Reading job links and LinkedIn "works when CareerOS is open in a chat in the Claude desktop app, not in its own installed window." I don't know the difference between a chat and an installed window. Settings also offers "Install as an app", which then breaks the link reading. | README Install; settings/copy.ts INSTALL, INSTALL_ELSEWHERE; messages.ts BROWSER_UNAVAILABLE | Remove or hide "Install as an app" for new users, or say plainly "If links don't work, paste the job text instead". |
| 6 | Major | Resume | Honesty checks may drop good lines I need. The README says plain-word numbers and names get checked, and that "led" vs "helped" can't be told apart. I'd write "managed" and my resume says "led"; I wouldn't know which line is wrong. Dropped lines are only counted ("3 lines left out"), not shown. | README "How it keeps its word"; resume/copy.ts droppedLines | Let me open the dropped lines and see why, so I can fix the source fact myself. |
| 7 | Major | Resume | No guidance on what a corporate ops or training resume should show from retail work. The tool tailors to the job text but I don't know whether to claim "trained 200 associates" until I confirm each one. | resume/copy.ts INTRO | Ask me for a few numbers (team size, sales, training programs) in profile building, since only confirmed facts are used. A short "Add what you did" prompt for my kind of work. |
| 8 | Minor | Privacy | "Sent to Claude to be read, as in any conversation" is honest. But PRIVACY.md also says my browser loads Google Fonts and jsDelivr. I don't know what an "internet address" exposure means for me. The three promises hold, but a plain line like "nobody at CareerOS can see your resume" would settle me faster. | settings/copy.ts PRIVACY; PRIVACY.md Libraries and fonts | Put the plain one-line answer first. |
| 9 | Minor | LinkedIn | I have to copy edits by hand; "Applying these to LinkedIn for you is coming in an update." That's fine, but the copy button is per-field, so 8 edits means 8 trips. I'd probably only do the headline. | linkedin/copy.ts FOOTNOTE, EditsPanel | Offer a single "copy everything" or a step-by-step "where to paste it in LinkedIn". |
| 10 | Minor | Errors | "CareerOS couldn't load what it needs to read this file" and "Check your connection". I'd think my wifi was down. | profile/copy.ts NO_READER | Name what to do first: paste the text. |
| 11 | Minor | Today | The Today screen's next steps ("Confirm N facts your resume for Acme relies on") are good, but "Nothing needs you right now" doesn't tell me why I'd come back tomorrow. | today/copy.ts | Give a reason to return (e.g. "3 jobs haven't been touched in 10 days"). |
| 12 | Idea | Progress | No sense of how far I've come. I'd feel "I did something" from a short checklist ("Profile 12 facts confirmed. 2 jobs read. 1 resume"). | settings and today copy | Add a progress summary. |

## Missing for someone like me
1. A plain, picture-led install and first-run walkthrough with "what you should see next" at every step.
2. A glossary-free vocabulary: no "records", "artifact", "tier", "plugin".
3. Help turning retail work into corporate language (and a clear stance on degree requirements).
4. A cover-letter or short "why me" note for a career-changer (README "Not yet" lists cover letters).
5. Interview practice for the corporate switch (open issue #7, mock interview).
6. Job finding. I don't know where to look for ops/training roles. README "Not yet" lists it.
7. A human to ask. Feedback goes to GitHub issues, which I have never used.

## Questions for the owner
1. Is a no-degree career changer a target user? If yes, the fit prompt and tier names need testing and rewording for me.
2. Should "Install as an app" be shown at all, given it breaks link reading?
3. Is GitHub the only help channel? Someone like me won't open an issue.

## How I reviewed
Paper only, as instructed, because many reviewers were running in parallel. I did not use the browser, start the dev server, or run tests or builds. I read PROTOCOL.md, README.md, PRIVACY.md (first part), docs/specs/firstrun.md, the copy.ts files for firstrun, profile, fit, targets, resume, linkedin, settings and today, the plugin SKILL.md (first part), and site/screenshot-firstrun.png and site/screenshot-targets.png. I also listed open issues. I did not read the prompts in app/src/ai/tasks, the other specs or the other screenshots in detail, so findings 4, 6 and 7 are inferences about what Claude's output will be. I could not judge the real install, the real fit reads or the resume download.

Verdict questions: Did I get to a useful result without help? Probably not past install; on paper, with my daughter, yes. What word made me want to stop? "Plugin", then "artifact", then "records".

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority | Rough effort | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Illustrated install and first-run guide, with a recovery path | Install is three lines with a "confirm before launch" comment (README) | Anyone who has never used Claude | Now | S | Yes |
| 2 | Plain-words pass: replace "records", "tier" names, "Opportunistic/Deprioritize" | Jargon in profile/copy.ts and targets/copy.ts | Non-technical users | Now | S | Yes |
| 3 | Explainer for Confirm vs Reject with an example fact and its source words | Confirm all can be clicked blindly, which weakens promise 1 | First-time profile builders | Now | S | Yes (strengthens 1) |
| 4 | See the dropped resume/fit lines and the reason | Only a count is shown (droppedLines) | Anyone whose lines get dropped | Next | M | Yes |
| 5 | Degree-gap handling in fit reads ("or equivalent experience") | No-degree users risk unfair Skips | Career changers without a degree | Next | M | Yes (honest, not a score) |
| 6 | Guided "tell us what you did" prompts for non-office work (team size, sales, training) | Corporate resume needs numbers I haven't typed | Retail, hospitality, trades | Next | M | Yes (facts confirmed by the person) |
| 7 | Mock interview (issue #7) | Career changers fear corporate interviews; already roadmap | Career changers | Later | L | Yes |
| 8 | Cover letters / "why me" note (README Not yet) | A switch from retail needs the story told | Career changers | Later | M | Yes if built on confirmed facts |
| 9 | LinkedIn write-back (issue #6) | Copy field by field is tedious | Everyone | Later | L | Yes, but check LinkedIn terms |
| 10 | Non-GitHub help route (email-free in-app "ask" text and FAQ) | Feedback goes to GitHub issues | Non-developers | Next | S | Yes |
