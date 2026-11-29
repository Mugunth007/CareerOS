# JT Washington: UX research on the CareerOS 2.0 PRD (paper review)

I read the protocol, the PRD (v2.md), prd-decisions.md and design-decisions.md. I did not open the prototype HTML, so every flow comment comes from the PRD text. I did not touch `my-trial/`.

## 1. My situation and first week

I'm a retired Army E-7 with 20 years in logistics, moving into civilian ops or project management in North Carolina. My records are NCOER bullets, MOS codes and rank titles. I hold a clearance.

In week one I need five things:
- Read my NCOERs and translate them truthfully. For example, "NCOIC, 40 soldiers, $12M equipment accountability" becomes plain civilian terms without shrinking or inflating it.
- Keep the clearance visible.
- Read 5 to 10 postings and get Apply or Skip with reasons.
- Get one tailored resume.
- Know where my data lives.

## 2. Feature table

| Feature (PRD section) | Rating | Why | Release / timing |
|---|---|---|---|
| Resume read, Facts found card (6.5) | Must have | This is the base. It only works if it handles NCOER format and acronyms. The PRD never says it does. | 1.x today, fine |
| Bridge wording (6.5, 9.2 item 5) | Must have | This is my main problem. Saved terms become "allowed words, never evidence", which is how I'd want it. | 2.0b, late. I need it in week one. |
| Fit read, verdict plus reasons (6.5) | Must have | I want the mission and the standard, and Skip is useful. | 1.x, fine |
| Deal-breakers (9.9) | Must have | Location matters to me. Clearance is not in the list (work authorisation, location, years, pay). | 2.0b |
| Years as a gap, not an automatic Skip (design-decisions 1) | Must have | Good. My years sit in a different field's vocabulary. | Adopted |
| Tailored resume, Word/PDF (6.5) | Must have | This is the product. | 1.x |
| Jobs table as daily surface (prd-decisions 12) | Must have | Right call. I'll live in the list. | 2.0a |
| Batch read (10) | Nice to have | I'd use it once I'm moving. | 2.0a |
| Career coach chat (6, 7) | Nice to have | I can ask questions, but I'd rather click. It's useful for "what's the civilian word for X". | 2.0b |
| Claim check and fact chips (9.2, 6.4) | Must have (the promise) | The sentence-level check is what I'd trust. | 2.0b |
| First-week plan (6.2) | Wouldn't use | I'm retired, not laid off. I want it skippable. | 2.0b |
| Welcome question "Just laid off / Searching / Changing fields" (6.2) | Would put me off slightly | None of the three is "Retiring or separating from service". | 2.0b |
| Skill coach, gaps, learning plans (8.2) | Nice to have | Useful for PMP or Lean Six Sigma gaps. | 2.0b |
| Networking drafts and contacts (9.10, 6.5) | Nice to have | A "who do you know?" note works for me. I'd use veteran networks. | 2.0b |
| Pitch, stories, screen prep (7) | Must have, but late | "Tell me about yourself" is where I lose civilians. | Moved to 2.1, too late for me |
| Recruiter flags (6.5) | Nice to have | I have no gaps. | 2.0b |
| Wellbeing card (9.6) | Wouldn't use | I respect it. | 2.0b |
| Coach personas and hand-overs (6.6, 8) | Would put me off | This reads like marketing: "Career coach", "Skill coach", "Switch?". One answerer, please. | 2.0b |
| Mock interviews (7) | Nice to have | | 2.1 |
| "Was this useful?" on every message (12) | Wouldn't use | Fluff. | |
| Backup, delete, no server (11, 16) | Must have | | Fine |

## 3. First session and typical day

**First run.** This is where I'd stall. Section 6.2 reads: "One question, as buttons: 'Just laid off', 'Been searching a while' or 'Changing fields'." I'm none of those. Retired after 20 years doesn't fit, and the question is skippable but looks like it wasn't built for me. The prd-decisions item 6 adds "Coming back after a break" for returners. Separated service members get nothing. I'd want a fourth button, "Leaving the military".

**Add my resume.** An NCOER is not a resume. The PRD says nothing about Army evaluations as sources, or about "SFC", "NCOIC", "MOS 92Y" or "TDY". My worry is that `properTerms` and `roleWords` (9.2) treat "NCOIC" or "Platoon Sergeant" as unknown names. The check might strip them, or flag my own fact as not backed. I need to see the first Facts found card before I trust any of this. If the card comes back looking like it understood nothing, I quit there.

**Bridge wording.** Section 9.2 item 5 says translated words become allowed terms "as words, never as evidence", and "Numbers, names, role words and dates still have to be in the linked original fact." That's honest, and I like it. But Bridge arrives in 2.0b, and the first fit read will probably stumble on my vocabulary before then.

**The fit read.** The structure is good: deal-breakers first, then the verdict, then at most three gaps. But the deal-breaker "Work authorisation" is a visa check. For me, "Active Secret/TS" is an asset that should match "clearance required" postings. In the NC defense and logistics market, many postings ask for it. I see no field for it, no match against postings, and no chip. That's the biggest hole.

**Typical day.** Paste links, read the Jobs table, get a tier, read the way in. The "way in" (principle 7) is good. The Appendix B conversation is clean and short. I'd use it.

**Where it would read as a sales pitch.** The word "coach" appears everywhere. Hand-over cards, "Skill coach joined", "Was this useful?" and the info panel saying it is Claude following instructions all feel like product dressing. I'd stick with it because the checks are real, but I'd be skeptical for the first few sessions. I know that is my blind spot. The sentence-level checks are the substance, so the PRD should lead with them.

**Cost anxiety (assumption).** The Risks table says long chats cost more each turn, and a rate limit stops me mid-job. I'd worry about losing a batch partway through. The PRD says Stop keeps finished results, which helps.

## 4. Missing, and what I'd cut

**Missing:**
- Military translation as a first-class feature: NCOER or OER or evaluation input, rank and MOS decoding, and a plain-English equivalent for each rank.
- Clearance as a fact and a match against postings, with its level and status. Whether it is active or lapsed also matters.
- A "leaving the military" first-run path. It would cover terminal leave, TAP and SkillBridge timing, and a retirement date.
- Numbers I can defend: people led, dollars, equipment, outcomes. The "Make this line stronger" rule (asks for the missing detail) is right. I'd want it to prompt for scope, such as headcount, budget and equipment, on every bullet.
- A civilian title mapping. Today it would stay as "Sergeant First Class", or be mistranslated to "Director". The honesty checks would catch an inflated title, which is good, but the PRD doesn't say what the safe translation is.
- A federal resume format and USAJOBS (assumption: many vets look at federal roles). Not in the PRD.

**Cut or defer:** persona hand-overs, Wellbeing as a card in 2.0 (fixed copy is enough), "Was this useful?", the Offer coach, and the first-week plan for anyone not laid off.

## 5. Trust

**Raises trust:**
- "It never invents a fact", with every sentence checked before it shows (1, 9.2).
- A failed sentence is dropped and the reason shown, not the sentence itself (6.4).
- Counts come from code, not prose (principle 3).
- Facts shown as confirmed or unconfirmed on each chip (6.4).
- "No CareerOS server, no tracking" (1, 11).
- Deal-breaker answers never go to Claude (prd-decisions 3).
- Honest labels about who wrote what (design-decisions 4: "Written by CareerOS from your facts" or "Claude read this, then code checked it").

**Lowers trust:**
- Chat text goes to Claude. I need PRIVACY.md to say exactly what, in plain words, before I paste NCOERs. They hold names, units and sometimes sensitive details. A warning about operational security and PII (names, SSN and similar in an evaluation) should appear before upload. I don't see one.
- The info panel "says it is Claude following CareerOS's instructions" (8.1). That's fine, but the persona names (6.2, 8) feel like decoration.
- Rate limits and cost on the free plan (15).
- The classifier is "a second opinion that can only fail" (9.2 item 7). It's reassuring, but it could also strip valid military terms. I'd test that first.

## 6. Top 5 improvements

1. **Military input as a named source.** Add NCOER and OER, rank and MOS decoding, and a plain-English equivalent for each. Put a test for it in the red-team set (section 12). Changes sections 3, 6.2, 9.2 and 12.
2. **Clearance as a fact and a posting match.** Add it as an asset field and a clearance requirement in the fit read. Show the clearance as a chip and keep it visible on the resume. Changes sections 6.5, 9.9 and 10.
3. **A "Leaving the military" welcome button and path.** Cover retirement date, terminal leave and the first-week items that fit. Changes section 6.2 and prd-decisions 6.
4. **Move Bridge wording and the pitch into 2.0a.** Translation is the core need for transitioners, so it shouldn't wait for 2.0b or 2.1. Changes sections 7, 13 and prd-decisions 2.
5. **A plain privacy line before the first upload.** Say what goes to Claude and warn about PII in evaluations. Drop the persona and hand-over theatre in favour of a single "Ask" box. Changes sections 6.1, 6.6, 8 and 11.2.

**Would I come back tomorrow?** Yes, if the first NCOER read gets my titles and numbers right. If it doesn't, I'm gone after one session. The PRD gives me the honesty promises, but it doesn't yet show me anyone who has tested it on a military record.

Files read:
- docs/reviews/PROTOCOL.md
- docs/prd/v2.md
- docs/reviews/2026-11-29-prd/DECISIONS.md
- docs/reviews/2026-11-29-design/DECISIONS.md
