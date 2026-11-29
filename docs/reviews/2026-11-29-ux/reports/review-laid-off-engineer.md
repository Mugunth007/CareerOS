# Kevin (laid-off senior engineer): paper review of the CareerOS 2.0 PRD

I reviewed on paper: the PRD, prd-decisions.md and design-decisions.md. I did not open the prototype HTML, and I did not run the app or read `my-trial/`. Anything about the prototype is an assumption.

## 1. My situation and week one
Twelve years at big tech, four internal transfers, laid off. The severance clock is running and the mortgage is real. I have 40 job tabs open and I already use ChatGPT for resumes.

In week one I need five things:
- A profile built from my resume in minutes.
- Fit reads on 10 to 15 postings fast, with a plain "skip" and a reason.
- Two or three resumes tailored with scale and numbers.
- A short list for this week.
- One real way in to each target company.

I do not need a coach to chat with. ChatGPT is already that.

## 2. Feature table

| Feature (PRD section) | Rating | Why | Release / timing |
|---|---|---|---|
| Resume read into Facts found (6.2, 6.5) | Must have | Fast profile is the entry ticket. I want the quotes to prove nothing was made up. | 1.x exists; fine |
| Fit read with Apply, Referral or Skip, reason, 3 gaps (6.5) | Must have | This is the one thing ChatGPT does badly. An honest skip saves me hours. | 2.0a; works |
| Deal-breakers first (9.9) | Must have | I would skip a Seattle-only onsite role without a long read. Years is now a gap, not an auto-Skip (design decision 1), which is right. | 2.0b; late. I want it in 2.0a |
| Batch read of 10 links (`batchRead`, 10) | Must have | This is my whole use case: 12 links, which three. | 2.0a; works |
| Jobs table as the daily surface (prd-decisions 12) | Must have | I will live in a ranked list, not a chat. Good that it gets polish in 2.0a. | 2.0a; good |
| Tailored resume with checked lines, Word/PDF (6.5) | Must have | It only beats ChatGPT if the numbers are mine and nothing is invented. | 2.0a; fine |
| Way in per job (principle 7) | Nice to have | Honest, and "ask your network" is true. But it is generic advice, not a name. | 2.0b |
| Draft "who do you know?" note and referral ask (9.10) | Nice to have | A 100-word limit and one ask is good. ChatGPT drafts these too. | 2.0b |
| Chat as front door, coach picker, `@` (6.3) | Wouldn't use | I want a list and a button, not a conversation. | 2.0b; I will use the screens |
| Sentence-level claim check, chips, "Checked against N facts" (6.4, 9.2) | Nice to have | I like the proof, but it matters in prose, which I will rarely read. | 2.0b |
| Skill coach, gaps across jobs, learning plans (8.2, 6.5) | Nice to have | "Kubernetes is a must-have in 4 of 6 jobs" is useful. A learning plan is not what I need this week. | 2.0b |
| First-week plan (6.2) | Wouldn't use | Patronising for a 12-year engineer. It is skippable, which is fine. | 2.0b |
| Welcome "how are you" question (6.2) | Would put me off | One question, skippable, I'll tolerate it. If it is mandatory I'm gone. | 2.0b |
| Wellbeing card (9.6) | Wouldn't use | I get why it exists. It must not fire on "this market is killing me". | 2.0b |
| Recruiter flags (short jobs, overlaps, gaps) (6.5) | Nice to have | Four transfers could look odd. I want to know before a recruiter says it. | 2.0b |
| LinkedIn edits and findability (7) | Nice to have | Useful once, not daily. | 2.0b |
| Stories, screen prep, pitch (moved to 2.1) | Nice to have | Screens come fast after I apply. Moving them to 2.1 hurts. | 2.1; too late |
| Mock interviews (2.1) | Nice to have | I will check it when I land loops. | 2.1 |
| Today with "Done so far" (design decision 8) | Nice to have | Counts without a streak are fine. | 2.0 |
| Backup, delete, local-only data (11, Settings) | Must have | I need to trust it before I paste my work history. | 2.0a |
| Hand-over cards between coaches (6.6) | Wouldn't use | One more click. | 2.0b |
| Offers and pay (2.2) | Nice to have | I will need compare-offers later. | 2.2 |

Timing: the rebaseline (prd-decisions 1) helps me. The guided engine plus the Jobs table ships first, and that is what I want. Everything chat-shaped can come later.

## 3. First session and a typical day

**First session.**
- §6.2 step 1: "Just laid off / Been searching a while / Changing fields". "It can be skipped." Good. I would skip it.
- Step 2: "Add my resume". I drop in a PDF. I want facts in under two minutes. PRD §1 says "within five minutes of choosing to look at a job". Five minutes is too long. My ChatGPT paste takes about 30 seconds, so I need a hard time target.
- Step 3, Facts found: "Confirming facts can wait". Good. I would not confirm 60 facts by hand. "Confirm group" per role helps. If it asks me to confirm one by one, I close the tab.
- Step 4: "Just laid off" goes to the First-week plan before any verdict. I'd hit that, roll my eyes and look for the job box. Make the job box the first thing, and the plan a link.
- Pasting a link: §6.3 says "Nothing is read until they press" a button. The owner has fixed this (design decision 2): choosing "Look at a job" counts as the choice. Good. Without that fix I would have quit at the extra click.

**Typical day.**
- I paste 12 links and open the Jobs table.
- The batch card says "Reading 4 of 10". The fit read comes with deal-breaker Questions: "hybrid in Austin, can you work there?" Answers carry over (§9.9). Good. The first run will have five or six questions, though. Ask them once, up front, in one batch.
- Then the daily loop: three Apply, two Skip, one tailored resume.
- Under every Skip there is a fixed line (§16.3): "It isn't a verdict on you." On the tenth skip of the day, that line is noise. Show it once, collapse it after.

**Where I would bail.**
- If the conversation is the default view (§16.1 "2.0b opens on the chat"). Jobs table first.
- If a message hits "I left out a sentence that wasn't backed by your facts" (§6.4) more than once a day. The PRD itself admits "the chat feels broken" is a risk (§15). A 99% pass rate (§12) is fine for prose. I need it to hold on the resume lines.
- Free-plan limits (§15). If a 12-job batch hits a cap mid-way and I have no warning, that is a dealbreaker.

## 4. Missing, and what I would cut

**Missing.**
1. A speed target in the PRD. Resume to profile under 2 minutes, job to read under 30 seconds. The PRD has no latency number anywhere.
2. Paste-many. I want to dump 12 links or postings into one box, not one at a time. §7 says "Read these 10 links" in chat, but the Jobs table has no such entry point.
3. Tab-killer view: a compare of all 12 on one screen with verdict, top gap and next step, sortable. §6.5 has the cards, but cards in chat are the wrong shape for 12 jobs.
4. Quantification help. "Make this line stronger" asks me for the missing number (§7). Good, but I need it applied across my whole resume at once, listing every bullet that reads like a ticket title.
5. A direct comparison to ChatGPT. Why this beats a good prompt: the proof of no invented facts and the skip logic. Say that on the first screen.
6. Severance and benefits tracking. The PRD refuses it (§9.8). Fine, but a "days of runway" line on Today would help me prioritise. Optional.

**Cut or defer.**
- Hand-over cards (§6.6). Let the Career coach answer skill questions in 2.0.
- Coach picker and `@` (§6.3).
- The Wellbeing psychologist's extra rules beyond a fixed card.
- Hiring-manager personas for mock interviews (2.1). It is a flashy feature I will not trust until the basics work.

## 5. Trust

**Builds trust.**
- Every fact shows the quote it came from (§6.5). I can audit it, which ChatGPT never lets me do.
- The "Checked against N facts, 1 unconfirmed" footer on every message (design decision 3). Visible proof beats a promise.
- "Code decides what is shown" (§5.2) and no CareerOS server (§1). I will paste my employer history and comp figures only if that holds.
- Deal-breaker answers never go to Claude (prd-decisions 3). Good. I was nervous about visa and pay info.
- Honest "Skip", no score (§4 non-goals). I can believe a skip more than a 73% match.

**Breeds distrust.**
- Coaches have personas, but the app says "Claude following CareerOS's instructions" (§8.1). The PRD says that, but the design decision (4) admits chat text is templated until the runtime ships. If the footer says "Written by CareerOS", I trust it more. Keep it.
- The classifier that "can only fail" a sentence (§9.2.7). It sounds clever but it is another thing that can silently drop content.
- Contacts (§11.1): I'd rather not type colleagues' names into any tool. The new rule (prd-decisions 4) helps: Claude sees only an ID and company.
- Pay: "never a market figure from memory" (§9.5). Honest, but it means no salary help, which I would need for offers.

## 6. Top 5 improvements, ranked

1. **Put the Jobs table, not chat, first, and add a paste-many box with a one-screen compare.** Changes §16.1 (default view), §6.1 (layout) and §7 "Many jobs". This is the daily driver, and prd-decisions 12 should become the default view too.
2. **Set speed targets and put them in exit gates.** Resume to profile, job to fit read, batch of 10. Changes §1 (the five-minute moment), §12 (success measures) and §13 (2.0a gate). Without numbers I will compare against ChatGPT and leave.
3. **Move deal-breakers into 2.0a and ask the questions once, in a batch.** Changes §9.9, §13 (2.0a and 2.0b scope) and §6.5 (Question for you card). It is the first thing that saves me time.
4. **Make the welcome and First-week plan skippable with one click, and job box first.** Changes §6.2 steps 1 and 4. "Just laid off" must not delay the first fit read.
5. **Put the bullet-quality pass in 2.0a: a resume-wide "needs a number or ownership detail" list.** Changes §7 (Resume row, "Make this line stronger") and §6.5 (Resume card). This is the concrete resume impact ChatGPT does not audit. Stories and screen prep staying in 2.1 is acceptable only if this ships first.

**Verdict as me.** Would I use it after 20 minutes? Yes, for batch fit reads and for an honest skip, if it is fast. I would use the chat only when I have to. The honesty checks are the reason to switch from ChatGPT, so show that proof on screen one.
