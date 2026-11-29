# Career returner (Aisha Rahman): paper review of CareerOS 2.0 PRD

Paper review only. I read PROTOCOL.md, v2.md, prd-decisions.md and design-decisions.md, and grepped the prototype. I did not run the app or open my-trial/. The prototype's welcome offers only "Just laid off", "Been searching a while", "Changing fields" and "Skip for now" (v2-prototype.html line 586). That is the same list as PRD 6.2. Version: not read from app/package.json.

## 1. My situation, and my first week

I am a chartered accountant in Toronto. I left work six years ago to care for my children and a parent, my last resume is from 2020, and my software is dated. I dread explaining the gap.

In week one I need:
- To be treated as a professional who is coming back, not as someone laid off.
- A calm, honest way to say what the six years were, with nothing invented.
- A short list of what is out of date and which refresher to do first.
- One or two realistic routes, such as a returnship, contract work or part-time work.
- Small steps that don't make me feel behind.

## 2. Feature table

| Feature (PRD section) | Rating | Why | Release / timing |
|---|---|---|---|
| Welcome question (6.2) | Would put me off today | None of the three buttons is me. I would apologise and press Skip. | 2.0b. The decision to add "Coming back after a break" fixes it, and it ships in the same release, which works. |
| Add resume and Facts found card (6.5) | Must have | My 2020 resume is my only proof. Quotes beside each fact let me check it. | 2.0a. Fine. |
| Fit read with Apply / Referral / Skip (1, 9.9) | Must have | Honest advice saves me from applying to everything. | 2.0a. Fine. |
| Deal-breakers first (9.9) | Nice to have | Useful, but a hard "years of experience" Skip would have crushed me. The design decision turns that into a gap, which I'm glad of. | 2.0b. Acceptable. |
| Fixed Skip line, "isn't a verdict on you" (5.5, 16.3) | Must have | It is exactly what I need to read. | Fine. |
| Flags a recruiter will see (6.5) | Must have, but handle gently | It names my gap, so I'm anxious. "I write the explanation myself" is right. | 2.0b. Fine. |
| Career-break record (7, decision 6) | Must have | Honest, short and in my own words. | 2.0b. Fine. |
| Returnship, contract and part-time routes (decision 6) | Must have | This is my route back. | 2.0b. Late for me. The coming-back plan comes "later", with no date. |
| Skill coach, gaps across jobs, learning plan (6.5, 8.2) | Must have | "What's out of date?" is my question. Three gap kinds sort it into related work, learnable in weeks and needs a role. | 2.0b. Fine. |
| "Meanwhile" search step in every plan week (15) | Nice to have | Sensible, though I could read it as pressure. | 2.0b. |
| Bridge wording (6.5) | Nice to have | Helpful for translating care-work skills, if I'm honest about them. | 2.0b. |
| Resume tailoring, Word and PDF (6.5) | Must have | | Available now in 1.x. |
| LinkedIn edits and findability (7) | Nice to have | I haven't touched LinkedIn in years. | 2.0b. |
| Who-do-you-know drafts and contacts (9.10, 11.1) | Nice to have | Networking frightens me. Short drafts help, and only if I add the contacts myself. | 2.0b. |
| Stories, screen prep and pitch (7) | Nice to have | I need these before my first call. | Moved to 2.1, which is late. |
| Wellbeing card (9.6, design decision 7) | Nice to have | The support lines are Canada-ready, with 988 first. I would hope never to need it. | Fine. |
| Today, "Done so far" (design decision 8) | Must have | Without it, Today is a list of debts. A record of progress would keep me going. | 2.0. Fine. |
| Chat claim check, fact chips, "Checked against N facts" (6.4, 9.2) | Nice to have | I like the idea. The "I left out a sentence" line might alarm me. | Fine. |
| Three-area layout and canvas (6.1) | Wouldn't use | It looks like too much on my old laptop. I would stay in the chat. | |
| Hand-over cards (6.6) | Nice to have | | |
| Wellbeing and distress copy (9.6) | Nice to have | Needed, and it has to be gentle. | |
| Mock interviews (2.1) and offers (2.2) | Nice to have | Not yet. | |

## 3. First session and a typical day

**First session.**
- **Welcome question.** The sentence "It asks how the person is first" (6.2) is kind. Then "1. One question, as buttons: 'Just laid off', 'Been searching a while' or 'Changing fields'. It can be skipped." Is it okay to say I am none of those? I would feel like an exception on the first screen. Decision 6 adds a "Coming back after a break" button, but the PRD text and prototype don't show it yet.
- **Resume upload.** My resume ends in 2020. I'm worried the Facts found card will look stale or have blanks. It does not say how it greets a six-year gap. The PRD names a "gap over six months" flag (6.5) but never says it appears before I've asked about it. I'd be afraid it greets me with a red flag.
- **Confirming facts.** "Confirming facts can wait" (6.2.3) helps. Confirm, Reject and Edit on every record is a lot of decisions for a nervous person on day one.
- **Pasting a job.** "Everyone else: 'Got a job you're looking at?'" (6.2.5). I might not feel ready. I would want a step before this: "What would you like to learn first?"
- **Fit read.** Stated in 9.9, 3, "Years of experience against the posting's stated minimum" made me tense. The design decision softens it to a gap. If a job asks for "recent experience in X" and I have a six-year gap, will it say Skip? The Skip line helps, but the reason underneath could still hurt.

**A typical day.**
- Chat is "how people come in" and Jobs is the surface for every day (decision 12).
- I would open Today, see a few starter suggestions, read one job and look at its fit read.
- "Is my Python enough for this job?" is the kind of question I would ask.
- I worry about fatigue. "Checked against N facts", chips, cards and a canvas on every answer is a lot to take in.
- The "Learning plans become a way to avoid the search" risk (15) tells me the product guards against me hiding in courses. It's true of me, and the "meanwhile" line is fair, but it must not read as scolding.

**Where I would give up:**
- On the welcome screen, if no button fits.
- On a first fit read that says "Skip" for a recency gap, without naming that the gap is a choice I made and not a failing.

## 4. Missing, and what I would cut

**Missing:**
- Returner welcome, careers routes and the coming-back plan. All are "later" or only in decisions, not in the PRD text.
- A named refresher list for accounting software and standards. The Skill coach "must not recommend a course, provider or link it has no source for" (8.2). That is honest, but it leaves me with "learn Excel and a cloud accounting package" and no path. I'd need the coach to say what to look for, such as a provider's curriculum, and where to check it.
- Wording for the gap that is honest, short and mine. The PRD says the coach "never supplies the reason" (9.10), so help would be structure only. I'd welcome two or three structure examples with blanks I fill in.
- A way to say that the care years built real skills (organising, advocating, managing budgets) without inflating them. Bridge wording partly covers this.
- Recognition of my CA designation and years of real work. It appears as facts, but nothing says that is a strength.
- A "reduced pressure" mode: fewer cards per answer, no counts.

**Cut or defer:**
- Phone bottom bar and dark mode extras. I don't need them first.
- The three-area canvas for my first month.
- Batch reading ten links. That's Kevin's feature.

## 5. Trust

**What I would trust:**
- "Never invents a fact" and the quote beside each fact. For a gap, honest facts and no filler is the reason I'd try it.
- Coaches "never shame inactivity" (9.6).
- Data in my own Claude account, with no CareerOS server (promise 3).
- Deal-breaker answers never going to Claude (decision 3).
- Contacts stored as a fixed list with no free-text description (decision 4).

**What would make me hesitate:**
- Whether the chat ever calls my gap a flag or a risk. "Flags a recruiter will see" is accurate but sharp as a title. I'd prefer "Things a reader may ask about".
- Words like "Skip", "gap", "needs a role to get", "Rethink my targets" and "out of date" in front of me. They are fair to a recruiter and heavy for someone with low confidence. The PRD's Skip line is a good model, and I'd want a similar fixed line under every gap, not just under a Skip.
- The sentence-removed line, "I left out a sentence that wasn't backed by your facts". I would ask whether it did something wrong. Reword it as "I kept this to what your records show."
- The coaches' "role names only" rule helps me trust that I'm not talking to a person.

## 6. Top 5 improvements

1. **Put the returner path in the PRD text, with a timeline.** Add "Coming back after a break" to 6.2 step 1 and the prototype, and to 2.0b scope in 13. Move the coming-back plan (returnship, contract, part-time routes, refreshers) from "later" to 2.0b or 2.1. Changes 6.2, 7, 13.
2. **Handle recency and the gap gently in the fit read.** In 9.9 and 6.5, treat "recent experience" requirements as a gap with a related-work path, never a hard Skip. Add a fixed line under every gap, like the Skip line. Changes 5.5, 6.5, 9.9.
3. **Rename the harsh labels and wording.** "Flags a recruiter will see", "needs a role to get" and "I left out a sentence" should be softer. Add this to 16 as a tone rule that all fixed copy follows. Changes 6.4, 6.5, 16.
4. **Give the Skill coach a sourced refresher shape.** It can list what a good refresher covers and how to check a provider without naming one, plus an honest "I don't have a source for courses" line. Changes 8.2 and 10 (`savePlan`).
5. **Offer a quieter mode.** Fewer cards and no counts in prose, a "one thing today" view, and "Done so far" on by default. Also bring a short gap-statement structure, with blanks I fill in, forward from 2.1. Changes 6.1, 9.10, 13.
