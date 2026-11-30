# Returning-to-work chartered accountant (Aisha Rahman): review of CareerOS 0.1.4 (2.0a dev build)

## Verdict
I would use it, tentatively, and I would tell a friend in my spot to try the first ten minutes. The welcome treats the break as ordinary, and the private note is promised clearly. But it only half helps. Nothing shows my time away to an employer. It offers no returnship or refresher route (planned, #339). A few words and one data mismatch would make me flinch.

## What works
1. **The opening line is kind.** After I pick "Coming back after a break", the coach says "Coming back after time away is common, and the work you did before still counts." (file 41, chat.md line 25). That is the first time a tool has treated me as a professional. I relaxed at that point.
2. **The break is offered, not demanded.** "If you want your time away to show, add it as a career break: dates and a label. Any reason you write stays private." (BREAK_OFFER, file 42). Once I click "Add a career break", the form is plain. The labels include "Caring for someone", and the default is the softer "Personal reasons" (file 43).
3. **The private note is stated in three places.** They are the form hint "Only you see this. It isn’t sent to Claude or put in a resume or a draft." (BREAK_NOTE_HINT), PRIVACY.md ("The reason for a career break" is under "never sent"), and profile.md line 55. The profile spec says a test guards it (`profile.breaks.test.tsx`). I believe it more because it names the places it won't go. One caveat: the PRIVACY.md data list says breaks keep "an optional reason", while the form calls it a "note". That is a small mismatch in words.
4. **The "What might a reader ask about?" flags are written gently.** I read these on paper, since the walkthrough never reaches them.
   - The wording is "Things a reader may ask about" (copy.ts line 842).
   - Reassurance reads "Many people have dates like these. You decide what, if anything, to say about them." (FLAGS_REASSURE).
   - The box reads "The coach never writes this for you." (EXPLAIN_HINT), and the intro says "I never supply the reason" (FLAGS_INTRO).
   - A gap I have recorded as a break turns into a quiet row, "A career break (Caring for someone), Mar 2019 to Jun 2021.", with no buttons and no reason shown (chat.md lines 217-218). That is exactly what I want. I do not have to explain a gap I have already named.
5. **The fit read does not mention the gap.** It gave "Apply, with a referral" because "nothing shows payments software" (file 45). It judged the work, not the years away. The skip line "It isn’t a verdict on you." and "Ask who you know at Acme" in the next step (file 46) built some confidence.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Gap on the resume | The break is "to show", but it goes nowhere an employer can see. The break reason and break are never read by resume code (profile.md line 55: nothing under `ai/` or `export/` reads breaks). The tailored resume prints roles with their real dates, so my gap shows as a bare hole. I would be told "your time away can show" and then find it does not. | BREAK_OFFER (file 42); profile.md line 55; resume.md lines 31-37 (dates come from position records) | Change the offer to say what the break does. Or let the person choose an optional dated line (label only, never the note) on a resume, as they can choose to leave roles off now. Ask the owner (Q1). |
| 2 | Major | Wording | The Bridge offer says "A new field often uses other words for the same work… in your new field’s words?" to a returner who is not changing field. I would feel mislabelled as "new". The break offer follows straight after it. | File 42; copy.ts lines 624-633 (`NEW_FIELD = 'your new field’s'`); chat.md line 38 | Give the returner route its own line, for example "Say this the way you’d say it today?", or skip the offer when the person has not named a new role. |
| 3 | Major | Returner routes | No returnship, refresher, part-time or contract path appears in the route. After Facts found, I get roles to aim for and a job question. Nothing says what to do about being out of practice. | Files 42 to 46; issue #339 (planned, with "never name real programmes"); #364 coming-back plan (Later) | Keep #339 near the front of the queue. Until it ships, one fixed line after the break step would do: "Refreshers and returner routes are coming. Ask me anything meanwhile." |
| 4 | Major | Dates | A 2.0a promise the flags can't keep for me: the fixture CV has a 23-month gap (Feb 2023 to Jan 2025) with an MBA dated 2023 inside it. The break form and flags handle this, but nothing in files 42 to 46 shows the person the flags card on this route. "What might a reader ask about?" only appears after "What can you do?" (chat.md line 215). I would never find it on my own. | File 42 (no flags offer); chat.md lines 215-218 | Offer the flags reply right after "Save career break", while I am already thinking about the gap. |
| 5 | Minor | Deal-breakers | I was asked "Will you need them to sponsor you?" and "Are you authorised to work in the UK?" for a job that says it needs US authorisation and is in Chicago. The question sets the job's own words ("Acme asks: Legally authorized to work in the United States") beside my UK country. That reads as a trap. I would answer "No, Yes" and worry I got it wrong. | File 44; messages.ts lines 305-306 | Where the job names a different country, say so: "This job is in the US. Are you authorised to work there?" |
| 6 | Minor | Wording | "Gap" is the label on a flag ("Gap", copy.ts line 859, FLAG_KINDS) and the sentence is "A break of 23 months between…" (flagGap). The word is not judging, but it is the one I flinch at, and it sits beside "Short job" and "Overlap". | copy.ts lines 855-859 | Name the kind "Time between roles", or show only the sentence. |
| 7 | Minor | Confidence | Every fact says "Needs your OK" and the first big screen was 19 facts, all waiting (file 42). For someone dreading old skills, 19 open items looks like homework. The words "Confirm them now or later" help. | File 42 | Say how long confirming takes, or confirm the roles first and fold the 9 "More from resume.pdf". |
| 8 | Minor | Unconfirmed fit read | The fit read says "Some facts this read rests on aren’t confirmed yet. Confirming them makes it firmer." and "Checked against 2 of your facts, 2 need your OK" (file 45). I'd read it as "you did not do your job". | File 45 | Soften: "Your OK makes this read firmer." |
| 9 | Idea | Skills | My skills worry is software, not dates. Nothing asks "what have you used lately?" or offers a refresher note. | Whole route | Possibly a later "Skill coach" prompt. Check #341 and #336 first. They are in the roadmap. |

## Missing for someone like me
1. A returnship, refresher-course or part-or-contract route (#339 and #364 are open, with the card still to come).
2. A way for the break to show to a reader, in my words (finding 1).
3. A saved-break capture. File 43 stops before "Save career break", so I did not see the finished card, its "Private note:" line, or "Your career break is saved. Any note stays private." I read these in copy.ts, not on screen.
4. Something that says my accounting years still count. The route is written for a product manager (the fixture), and the coach has no chartered-accountant words. That is a fixture limit, not the tool's, and I assume (not checked) other careers are handled the same way.

## Questions for the owner
1. Should a career break be able to appear on a resume (label and dates only, never the note), or is private-only a deliberate line? If private-only, the offer text should say so.
2. Should the returner route wait for #339 before 2.0a goes to real people, or is one honest "coming soon" line enough?
3. Should the flags offer move to just after a career break is saved?

## How I reviewed
I read PROTOCOL.md, the walkthrough README and captures 41 to 46 (accessibility trees only, as text), `copy.ts`, chat.md, PRIVACY.md, profile.md, resume.md and issues #339 and the open list. I did not open the screenshots, the browser or the dev server, and I did not read `my-trial/`.

On paper only: the flags card, the saved break card, and everything Claude writes. The fit read in file 45 is a fixture answer. I looked at `app/src/ai/tasks/assessFit.ts` for what Claude would write. Its prompt says never to "skip" only for years or a degree, and the gaps are chosen by code from checked items (lines 46, 145-159, 216-217). Nothing in it reads breaks (the only `ai/` mentions are unrelated line-breaks). That fits the promise. The walkthrough person is the fixture Jordan Rivera, a product manager, not me. I judged the route as myself.

Relevant paths:
- docs/reviews/2026-11-30-2.0a-panel/walkthrough/ (files 41 to 46)
- app/src/features/chat/copy.ts
- docs/specs/chat.md
- docs/specs/profile.md
- PRIVACY.md
