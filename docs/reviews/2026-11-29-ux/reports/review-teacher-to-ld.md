# Maria Gonzalez (teacher to instructional design): paper review of the CareerOS 2.0 PRD

I read the PRD and both decision files. I did not open the clickable prototype, so I may have missed details that only show there. I did not open `my-trial/`.

## 1. My situation and my first week
I have taught high-school English in Phoenix for 10 years. I have a certificate course, a small portfolio and no corporate vocabulary. My real work was curriculum design, assessment and coaching colleagues, and I describe it in teacher words.

In week one I need three things:
- Someone to tell me which of my facts count, and how to say them in L&D words without lying.
- A fit read that doesn't just say "Skip" to every corporate posting.
- A small plan I can do between grading and lesson plans.

## 2. Feature table

| Feature | Rating | Why | Release / timing |
|---|---|---|---|
| Bridge wording (translation, 6.5, 9.2) | **Must have** | This is the whole product for me. It is also the most important thing in the PRD that is not in 2.0a. | 2.0b. Too late. I would want it in 2.0a. |
| Facts found card with quotes and Confirm (6.5) | Must have | I need to see my own words counted. | 2.0a. Works. |
| Fit read with verdict, reason, three gaps (6.5) | Must have | Only useful if it doesn't "Skip" me for teacher wording. | 2.0a. Works. |
| Gap kinds: related work, learnable, needs a role (6.5) | Must have | "Related work, describe it in your own words" is exactly my case. | 2.0b. I'd rather have it sooner. |
| Skill coach and learning plan with a "meanwhile" step | Nice to have | Helpful, but I would first want to know whether my certificate already counts. | 2.0b. Fine. |
| Tailored resume and LinkedIn edits (1.x tasks) | Must have | I need these to apply. | 2.0a. Works. |
| Chat as the front door (6.1, 6.3) | Nice to have | Asking questions in my own words is natural for an English teacher. But the 2.0a/2.0b split (below) makes it unclear when I get it. | 2.0b, gated on the Phase 0 spike. Unsure. |
| Welcome question "Just laid off / Been searching / Changing fields" (6.2) | Must have | "Changing fields" feels like it was written for me. | 2.0a. Good. |
| Deal-breakers first (9.9) | Nice to have | Useful for location and pay. Years of experience is now a soft gap (design decision 1). | 2.0b. Fine. |
| Networking drafts, "who do you know?" notes, contacts | Nice to have | I know few corporate people. The "kind of route" idea (principle 7) is honest and helps. | 2.0b. Fine. |
| Skip line: "It isn't a verdict on you" (5, 16) | Must have | I take a Skip personally. | Not stated in the release table. |
| Wellbeing card and fixed distress replies | Nice to have | Reassuring, though I hope I never need it. | 2.0b. Fine. |
| Interview stories, screen prep, pitch | Must have | Interviews scare me most. | Moved to 2.1 (prd-decisions item 2). Too late for me. |
| Mock interviews, Networking coach | Nice to have | | 2.1. Fine. |
| Offers and pay, first 90 days | Wouldn't use yet | | 2.2. Fine. |
| Three-area layout, canvas, fact chips, "Checked against N facts" | Nice to have | I like the proof. I worry that all this machinery makes it feel like a big tool. | 2.0b. Fine. |
| Batch reading of 10 links | Wouldn't use | I will look at one or two jobs at a time. | 2.0a. Fine. |
| Recruiter flags (short jobs, gaps) | Wouldn't use | I have one long job. | 2.0b. Fine. |
| Today with "Done so far" (design decision 8) | Nice to have | Progress without a streak is kind. | 2.0. Good. |
| Phone bottom bar (design decision 5) | Must have | I would use this on my phone between classes. | 2.0. Good. |

## 3. First session and a typical day

**Where I'd feel good.** The welcome in 6.2 starts by asking how I am before it reaches a verdict. "A verdict never comes before someone has been asked how they are" is the first time a tool has sounded like a colleague. "Changing fields" is on the button list. I am also glad the fit read "works on unconfirmed facts and says so", so I don't have to confirm 40 teacher facts before I see anything.

**Where I'd get stuck.**
1. **The first fit read.** Step 5 reads "Got a job you're looking at? Paste the link or the text." I don't know which postings to try. I am a career changer with no target list. I'd paste a posting for "Learning Experience Designer", get "Skip", and then close the tab. The PRD never says the first fit read will recognise my curriculum design as relevant. Appendix B only shows an engineer's Kafka migration. Nothing shows an English teacher getting an "Apply" or "Apply with a referral".
2. **The bridge step is a menu item, not part of the flow.** In 6.5, Bridge wording is a card with "Save as my words / Edit / Dismiss". In section 7, "How do I describe classroom work in L&D words?" is just one question I have to know to ask. The first-run flow in 6.2 does not offer it. I would expect it right after Facts found: "I see 'designed unit plans'. Want to see how L&D would word that?"
3. **The claim check could strip the translation.** Section 9.2 point 5 allows bridge terms only after I save a Bridge card. Until then, would "you designed learning outcomes" fail the name and role-word rules because I wrote "unit goals"? The PRD admits "the check removes too much and the chat feels broken" (section 15). For me, the early messages are the ones that matter most, and they would be the ones the check strips.
4. **The two-release gap.** Under prd-decisions item 1, 2.0a is "the guided engine already built". Chat arrives in 2.0b, "gated on the phase 0 spike". So on day one I would get the 1.x screens with no chat. I can't tell whether the 2.0a first run is still the "welcome message" in 6.2.
5. **"What do you know about me?" cards ending in a count.** Section 9.2 point 6 says counts come from code. I like that. But a card such as "Gaps across jobs: Kubernetes, must-have in 4 of 6 jobs" is built for people with six jobs. I would have two.
6. **Anxiety.** "Rejected facts collapse into 'Rejected (3) · Undo'" and "I left out a sentence that wasn't backed by your facts" are honest, but they read as the tool saying it doesn't believe me. For someone who undersells herself, that line could feel like another rejection. Please make it sound like "I held this back until you tell me it's true".

**A typical day.** I'd open the Jobs table (prd-decisions item 12) between classes, check a status, and maybe ask the Career coach to look at one posting. That works. What I could not find is a three-line daily rhythm for someone with 30 minutes a day. "How should I spend my week?" is listed as a question, but nothing proactive appears except the starter suggestions.

## 4. Missing, and what I'd cut

**Missing.**
- A translation-first first run: facts, then "here is your classroom work in L&D words", then jobs.
- A career-changer sample. The sample is Jordan Rivera, and Maria is only a persona. I'd want a teacher sample to see "Apply" happen.
- Guidance on which L&D roles to look at. Section 7's "What jobs fit my background?" is under direction, but `setDirection` only saves a target I name. I need suggested target titles, drawn only from my facts.
- A way to tell whether my certificate and portfolio count. Portfolio is hardly mentioned. Learning plans should be able to propose a portfolio piece, not just a course.
- A softer wording for "needs a role to get". It sounds final. "Rethink my targets" under that gap kind could tell a changer to give up.

**Cut or defer.**
- Batch reading (2.0a) and recruiter flags. They are for Kevin and Aisha.
- The "Was this useful?" feedback on every message. It adds noise.

## 5. Trust

**What builds trust.**
- Every fact shows its quote, and the chips are visibly solid or dashed.
- The "Checked against N of your facts" line, with the design-decision tweak that it stays visible with the gutter off.
- Coaches "can't create, confirm, reject or edit a fact" (9.1). I believe it, because that is the right limit.
- The Skip line "It isn't a verdict on you" is honest. It doesn't promise more than it knows.
- Data stays in my Claude account with no CareerOS server (section 1). Deal-breaker answers never go to Claude (prd-decisions item 3).
- The quiet footer "Written by CareerOS from your facts" versus "Claude read this" (design decision 4). I like being told who is speaking.

**What would make me distrust it.**
- A Skip on a role that is plainly a fit in my own words.
- A fit read that treats years of classroom teaching as meeting "5+ years in instructional design". Design decision 1 fixes this, so I'm relieved, but the coach will ask me which years count, and I'll start explaining and apologising.
- Contacts. Item 4 says the coach sees only an ID and the company, which is good. I would still need to see it in plain words in Settings.
- Fairness. The PRD says the coach never uses name or age, which I appreciate.
- Honest but cold wording on hard moments. As an English teacher, I notice when "I couldn't answer that from your facts" sounds like a form letter.

## 6. Top five improvements, ranked

1. **Move Bridge wording into the first run and into 2.0a.** After Facts found, offer "Say this in L&D words?" for each role. Changes: 6.2 step 3, 6.5 (Bridge wording), 13 (2.0a scope), 9.2 point 5.
2. **Add a changer sample and a changer example.** Show a teacher getting "Apply" or "Apply with a referral" with curriculum design counted as related work. Changes: 6.2 (sample conversation), Appendix B.
3. **Suggest target roles from my facts.** Add a read-only "roles that fit your background" step before any posting is pasted. This keeps the promise because it comes from facts, not scores. Changes: 6.2 step 5, section 7 "Direction and change", `setDirection` in section 10.
4. **Soften the first-session wording.** Reword "I left out a sentence that wasn't backed by your facts" and "needs a role to get" so they point at the posting or the wording, not at me. Put the Skip line in 2.0a explicitly. Changes: 6.4, 6.5 (Gaps across jobs), 16.
5. **Bring a short version of interview stories and the pitch back to 2.0b.** Even a single "Tell me about yourself" built from confirmed facts would do. Or state that 2.1 will land within weeks, so changers know when it comes. Changes: section 7, 13, prd-decisions item 2.

**Answer to the protocol's closing question.** On paper, I would use it and tell a friend. I'm not yet sure it would see my teaching as relevant, because the PRD proves honesty for an engineer far more than translation for a changer. The honesty rules do not stop me from saying true things, as long as Bridge wording lands early.

Files read:
- `docs/reviews/PROTOCOL.md`
- `docs/prd/v2.md`
- `docs/reviews/2026-11-29-prd/DECISIONS.md`
- `docs/reviews/2026-11-29-design/DECISIONS.md`
