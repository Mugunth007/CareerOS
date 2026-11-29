# Oleksandr Bondarenko: user review of the CareerOS 2.0 PRD (paper review)

I read PROTOCOL.md, the PRD (v2.md), prd-decisions.md and design-decisions.md. I did not open the prototype HTML, so I judge flows only from the PRD text. I mark assumptions.

## 1. My situation and my first week
I am a mechanical engineer with 18 years at a manufacturing firm in Ukraine. I now live in Calgary on permanent residency. My resume is translated, and my degree recognition is in progress. Employers ask for "Canadian experience".

In week one I need five things: a profile that keeps my Ukrainian companies, products and degree as true facts; clear steps for degree recognition and engineering licensing; an honest answer to "Canadian experience"; a few jobs read with plain verdicts; plain English with no idioms.

## 2. Feature table
| Feature | Release | Rating | Why |
|---|---|---|---|
| Resume read and Facts found card with quotes (6.5) | 2.0a | Must have | I can check each fact against my own words. Timing good. |
| Job read and fit read: Apply, Referral or Skip (6.5) | 2.0a | Must have | The main value. Timing good. |
| Claim check on every sentence (9.2) | 2.0a | Must have, with a worry | I want it. But rule 5, "names must match a record", may drop my foreign names (section 4). |
| Chat with coaches (6.1 to 6.4) | 2.0b | Nice to have | I prefer clear lists and buttons. It is good that the 1.x screens stay. |
| Welcome question "Just laid off / Been searching a while / Changing fields" (6.2) | 2.0b | Would put me off | None is my case. "Been searching a while" and "laid off" are hard for me to read. |
| First-week plan (6.5) | 2.0b | Wouldn't use | It is for people laid off. My plan is credentials. |
| Deal-breakers first (9.9) | 2.0b | Must have | Engineers check requirements first. Work authorisation matters. It comes late. |
| Bridge wording (6.5) | 2.0b | Must have | I need this most: Ukrainian terms into Canadian terms without lying. |
| Gaps across jobs, Skill coach (6.5, 8.2) | 2.0b | Nice to have | I like the three gap kinds. "Needs a role to get" fits "Canadian experience". |
| Learning plan | 2.0b | Nice to have | Useful only if it covers Canadian standards. It may not name courses without a source (8.2), so I assume it cannot. |
| Contacts and "who do you know?" notes (6.5, 9.10) | 2.0b | Nice to have | I have few contacts in Canada. The route order is honest (principle 7). |
| Resume tailoring, LinkedIn edits | 2.0a/b | Must have | The 1.x checked tasks. |
| Recruiter flags (6.5) | 2.0b | Nice to have | 18 years at one firm may look odd. I want help to explain it. |
| Wellbeing card (9.6, decision 7) | 2.0b | Nice to have | Canada's 988 is included. Good. |
| Stories and screen prep | moved to 2.1 | Would use later | The delay is a pity. A recruiter call is my first fear. |
| Mock interview | 2.1 | Nice to have | After I get interviews. |
| Offers and pay | 2.2 | Wouldn't use yet | |
| Backup, delete, local data (11.1, 16) | 2.0a | Must have | Data control matters to me. |

## 3. First session and a typical day
**First run.** The welcome question (6.2) has three buttons, and none is mine. It "can be skipped", which helps. Next: "Add my resume", "See a sample first" or "Just ask a question". I add my translated resume. Then I expect the Facts found card to keep my Ukrainian employer, product and degree. The PRD never says how foreign names are treated.

**Phrases that confuse me or stop me:**
- 6.2: "Just laid off", "Been searching a while". I would ask what they mean and which is mine.
- 6.5: "Hand-over", "way in" and "Starter prompts" are unclear. Appendix B has "Later." and "cold"; I do not know "cold" here.
- 9.9: "Years of experience against the posting's stated minimum, counted by code from the person's dates." Design decision 1 later makes a shortfall a gap, not a Skip. Good. But the PRD does not say my 18 foreign years count. I would feel anxious.
- 6.2: "Got a job you're looking at? Paste the link or the text." Clear.
- Appendix B: "Checked against 3 of your facts". I like this line.

**A typical day.** Prd-decision 12 (chat to come in, the Jobs table daily) suits me. I paste a job and get a fit read. I would stop if a Skip came from "Canadian experience" and I could not tell if my years counted.

**Where I would give up.** If the claim check removed sentences about my Ukrainian firm. 6.4 shows "I left out a sentence that wasn't backed by your facts". With foreign names I would see this often and trust the tool less.

## 4. Missing, and what I would cut
**Missing (the PRD targets US tech workers, section 3):**
1. Foreign names and translation. Rule 5 in 9.2 matches names against records. A translated resume may show one company as a Latin name, an abbreviation or a Cyrillic form. The PRD does not say how transliteration, abbreviations or two names for one company are matched. Bridge terms (9.2.5) cover words, not company names. This is the exact risk of true facts dropped because names look foreign.
2. Credential recognition and licensing. 9.8 sends "legal, immigration, visa" questions to a professional. It says nothing about degree recognition or engineering licensing. I need clear steps and my status ("in progress") kept as a fact. Assumption: the app may not give steps from memory (9.4), so it should at least say where to look.
3. "Canadian experience". The PRD never says how a coach answers it. Bridge wording and gap kinds come closest.
4. Canada. Appendix B says "US work authorisation". Decision 5 gives other countries neutral items only. Honest, but I get less.
5. A plain-English rule. Nothing in section 5 or 8 says coaches avoid idioms or explain them.
6. A sample person with a translated resume. Jordan Rivera is a tech worker.

**Cut or delay:** the First-week plan, the layoff welcome buttons, and `@` coach switching. Hand-overs add a step for me.

## 5. Trust
**Trust:** the three promises (section 1); the skip line "A skip means this posting asks for things your facts don't show yet. It isn't a verdict on you." (plain English); quotes beside every fact; a chat message cannot confirm a fact (9.1); "Checked against N of your facts" on every message (design decision 3); deal-breaker answers never go to Claude (prd-decision 3); no server; the info panel saying a coach is Claude (8.1); honest footers "Written by CareerOS from your facts" (design decision 4).

**Distrust:** free text written by Claude, so I would verify every claim; the classifier that can only fail sentences (9.2.7) may fail true ones with foreign names; the whole-message fallback "I couldn't answer that from your facts" (9.2.8) could appear often for me and look like the tool does not know me.

## 6. Top 5 improvements
1. **Foreign and translated names in the claim check** (9.2 rule 5). Let a person save aliases and a transliteration for each company, product and degree, so a match is never "unknown". Add red-team cases in section 12 with Cyrillic and Latin forms, abbreviations and lowercase.
2. **A "Coming from abroad" path** in 6.2, with plain labels. Add a credential record with status ("assessment in progress") as a fact type (11.1, section 7 "Profile and facts"). Add fixed-copy steps for degree recognition and licensing that say where to find the official body without giving advice (9.8).
3. **Answer "Canadian experience" directly** in section 7 (rows "Translating my experience" and "Gaps and setbacks"). Count foreign years as years (9.9, design decision 1), and use Bridge wording to describe my work in local terms.
4. **A plain-English rule** in shared coach rules (8.1): short sentences, no idioms, and a "What does this mean?" action. Rename "Hand-over", "Starter prompts", "way in", "cold" and "Been searching a while" (6.2, 6.5, 8.1, Appendix B).
5. **Real non-US deal-breakers in 2.0b** (9.9, decision 5): Canadian lines for work authorisation, location and pay. Bring a simple recruiter-screen prep forward from 2.1 (section 13), because newcomers fear that call first.

**Would I come back?** Yes, for the fit read and honest Skip advice. Not if true facts about my Ukrainian work were dropped. I would tell a friend in my situation only after improvements 1 and 2.

Files read:
- docs/reviews/PROTOCOL.md
- docs/prd/v2.md
- docs/reviews/2026-11-29-prd/DECISIONS.md
- docs/reviews/2026-11-29-design/DECISIONS.md
