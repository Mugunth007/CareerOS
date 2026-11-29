# Kevin Tran (laid-off senior engineer): review of CareerOS 0.1.4 (2.0 "Coaching room" design)

## Verdict
Not yet something I'd run 20 jobs a day through. The look is calm and the check gutter is a real differentiator over ChatGPT. But the way in for a job is chip, paste, confirm, then wait for a read, and there's no batch triage surface I could see. The 1.x Jobs list is the part I'd use daily, and I couldn't reach it reliably. I'd keep the tab open, then go back to ChatGPT plus a spreadsheet unless "paste 12 links, get a ranked list" arrives.

## What works
- **Honest dead end.** I typed a full posting. It answered "I can't answer open questions yet" (`features/chat/copy.ts:37`) and offered chips, rather than bluffing. I believe the "never invents" promise more because of it.
- **Fit card, in the gallery (`#/gallery`).** Deal-breakers come first (work authorisation, location, pay floor), then the verdict, then gaps tagged Must-have, Related work or Needs a role. That is a 5-second read. It's what I'd pay attention to.
- **"Gaps across jobs".** "Kubernetes: must-have in 4 of 6 jobs" is a code-counted figure, which ChatGPT won't give me. This is the strongest argument for the tool over a prompt.
- **Left rail.** Today, Profile, Jobs and Settings are always one click away, and the conversation list is titled by topic. The chat doesn't trap me.
- **The Skip line** ("isn't a verdict on you") is a nice touch, but see finding 8.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Speed, job intake | Adding one job is 4 or more steps in chat. Step 1 is the "Look at a job" chip, which replies "Paste the job's link or the posting text here". Then I paste. Then there is a "Read as job" confirm button (`engine.ts` paste branch: SAW_POSTING, then `replies(['read-as-job'])`). Then I wait for the read. Then I open Jobs to see it. For 12 tabs that's about 50 clicks. | `engine.ts` answer(), lines ~330-345. | Make "Read as job" the default when the paste is clearly a posting (auto-read after about 2s with Undo). Keep the confirm only for ambiguous text. |
| 2 | Major | Speed, batch | The batch case ("12 links, which 3 this week") is `read-jobs` / Batch progress. I only saw it in the gallery and the PRD. I couldn't test whether the result is a ranked tier list or a stack of 12 cards in a scrolling chat. Cards in a chat don't compare well. | `engine.ts` SAW_LINKS; PRD 6.5 Batch progress. Judged on paper. | After a batch, end with one summary card sorted Apply, Referral, Skip with one line each, linking to the Jobs page. Don't leave me scrolling a transcript. |
| 3 | Major | Check gutter | "Show checks" is off by default and sits in the top bar, so I'd never see what makes this better than ChatGPT. Once on, per-sentence markers ("Northwind · Kafka migration · unconfirmed", "rejected") are useful. The "I left out a sentence that wasn't backed" line is noise unless I can expand it. At 20 reads a day I'd turn it off after day 2. | Top bar toggle in the screenshot. Gallery Conversation section. | Keep it off by default but show one per-message line, "3 of 3 checked, 1 unconfirmed". Pin the gutter to the unconfirmed or rejected sentences only. |
| 4 | Major | Status at a glance | "What's done and what's next" is split across Today, the conversation, the Jobs page and Settings. Today with no jobs is just "Add a job you're aiming for". Tiny jobs list plus a one-line next step per row is what I need each morning, and I couldn't confirm Today shows that when populated. | Today empty state; `#/jobs` showed the Today page content when I navigated there, then went to Today again after I clicked the Jobs rail item. I couldn't tell whether this was a routing bug or interference from the shared browser. | Verify `#/jobs` renders Jobs. Make Today a literal list: job, tier, next step, status. |
| 5 | Minor | Entry | Welcome says "I can read your resume or a job you paste here". My typed posting (via the form field, not a real paste event) got NOT_YET, since paste detection keys off the paste block. I couldn't tell whether a real paste works. Assumption: a real paste works (`pasted` block). | `engine.ts` `message.blocks.find(b => b.kind === 'pasted')`. | If someone types 300 or more characters that look like a posting, treat it as a paste. Typed text and pasted text shouldn't produce different results. |
| 6 | Minor | Density | Desktop chat column is a narrow centred strip (about 300px of 800 in the screenshot), with a huge empty gap between the welcome line and the composer. For a fast user the first screen is mostly empty. | Screenshot of `#/c/new` at 800px. | Widen the column on large screens, and put the suggested chips right under the welcome rather than at the bottom. |
| 7 | Minor | Mobile or narrow | At 375px the nav drawer hid half the screen on load, and the composer plus chips take roughly the bottom third. Fine for reading, awkward for paste-heavy work. | Mobile screenshot. | Collapse the chips to one row. |
| 8 | Minor | Honesty, tone | Every Skip card carries "A skip means this posting asks for things your facts don't show yet. It isn't a verdict on you." Good the first time. By the fifth Skip I'm reading the same paragraph. | Gallery Fit read (Skip). | Show it in full on the first Skip only, then collapse it to a short "Why skip" link. |
| 9 | Minor | Conversation list | Conversations are auto-titled "Look at a job" and "Staff Backend Engine..." and clip in the rail. Twenty of these are indistinguishable. | Rail screenshot. | Title by company and role. Group by job, as the PRD says. |
| 10 | Idea | Coach flow | The hand-over card ("Skill coach joined. It sees this conversation.") is polite. I wouldn't switch coaches per question. | Gallery Conversation. | Keep "Ask the Skill coach about a gap" as a card button rather than a picker I have to manage. |
| 11 | Idea | Rail | "Feedback" in the main rail competes with Jobs for attention. | Rail screenshot. | Move it under Settings. |
| 12 | Idea | Dev or review | The shared browser tab was driven by other reviewers during my run (URL and viewport changed under me), so my walkthrough of first run and fit read was partial. | Tab URL changed to `#/today` and `#/gallery` without my navigating there. | Give reviewers their own origin or port. |

## Missing for someone like me
1. A single-screen triage view: all jobs, tier, reason, next step, one-click status (applied, waiting, skip), sortable. This is the thing I'd do 20 times a day.
2. Bulk paste of 5 to 12 links or postings, with a ranked result and no per-job confirm.
3. Keyboard shortcuts: a new job, jump to Jobs, mark applied.
4. A "since yesterday" line on Today, with a severance or runway clock I can set myself. My worry is time, and a calm tone doesn't reduce that. It's an assumption that the clock should be optional.
5. A resume-impact preview with numbers (scale, systems) before I commit to tailoring. I only saw this on paper.

## Questions for the owner
1. Is chat meant to be the daily driver, or the front door with Jobs and Today as the daily driver? The PRD says "screens stay", but the build leads with chat.
2. Should a pasted posting auto-read, or always ask first? "Nothing is read until you choose" is a privacy promise, but it costs a click per job.
3. Is the gutter meant to be always visible for new users, as the proof of the honesty promise, or hidden by default as it is now?

## How I reviewed
- **Ran:** my own tab on the localhost:5188 dev server. I opened `#/c/new`, used the "Look at a job" chip, typed a fictional posting (Northwind Freight staff backend role, Kafka, Go or Java, US work authorisation), and got the NOT_YET reply. I also saw Today with no jobs, the left rail and Jobs routing. I read the full text of `#/gallery`, which has the Fit read (Apply with referral and Skip), Gaps across jobs, First-week plan, Learning plan, Draft message and the Job card.
- **On paper:** the PRD (`docs/prd/v2.md` sections 1-6), `app/src/features/chat/engine.ts` and `copy.ts`. I did not complete a real fit read, Profile or Settings in the live app, because the shared tab was repeatedly navigated and resized by someone else. I also couldn't test a real clipboard paste. A fit read on a seeded or sample profile would still be needed to judge Jobs list speed. I did not read `my-trial/`. All data was fictional.
- **Version:** `app/package.json` is 0.1.4.
