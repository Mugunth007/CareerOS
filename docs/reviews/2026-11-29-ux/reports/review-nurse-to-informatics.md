# Grace Adeyemi (ICU RN, BSN, 9 years): paper review of the CareerOS 2.0 PRD

I read PROTOCOL.md, v2.md, prd-decisions.md and design-decisions.md. I did not open the prototype HTML, so I'm judging from the PRD text only. I did not open `my-trial/`.

## 1. My situation and first week

I'm an ICU nurse in Houston, RN and BSN, with nine years at the bedside and burnout. I was an Epic super-user and I'm studying for an informatics certification. I use tools on my phone after 12-hour shifts, and I'm tired when I do.

In week one I need five things:
- To get my resume in and see my licence and certification recorded exactly (RN, BSN, the certification marked "in progress").
- To see Epic super-user work and training colleagues counted as tech evidence.
- To read a few informatics postings and be told Apply or Skip, in plain words.
- To get one short next step per evening.
- To be sure nothing is invented.

## 2. Feature table

| Feature (release) | Rating | Why, and whether the timing works |
|---|---|---|
| Resume upload and Facts found card (2.0a) | Must have | My whole story starts here. I need licences stated as facts. Timing is fine. |
| Fit read with Apply, Referral or Skip, and a reason (2.0a, the existing engine) | Must have | This is the honest-skip promise I came for. |
| Jobs table as the daily surface (2.0a, decision 12) | Must have | I'd open this every day, not the chat. Good that it gets polish first. |
| Career coach chat, Claude-written (2.0b, gated on the spike) | Nice to have | I'd ask "Am I ready for informatics?" but I'd be fine with buttons. The wait is OK. |
| Fact chips and "Checked against N facts" (6.4) | Nice to have | The one-line proof matters. Chips on every sentence would be noise on a phone. |
| Bridge wording (2.0b) | Must have | This is the bridge I need: "charge nurse workflow fix" becomes "process improvement". Not shipping in 2.0a hurts. |
| Gaps across jobs, with the three gap kinds (2.0b) | Must have | "Related work" is exactly my Epic work. |
| Skill coach and learning plan (2.0b) | Nice to have | I'd use it once. The "meanwhile search step" is a good touch. |
| Deal-breakers (location, authorisation, pay) (2.0b) | Nice to have | Location matters to me. Authorisation doesn't. |
| First-week plan (2.0b) | Wouldn't use | I'm not laid off. I'm burned out and still employed. |
| Welcome question "Just laid off / Searching / Changing fields" | Nice to have | I'd tap "Changing fields". Nobody has to ask how I am. |
| Tailored resume, Word/PDF (1.x, kept) | Must have | I need this on a phone. Downloading a Word file on a phone is fiddly. |
| LinkedIn edits (1.x) | Nice to have | I'd use it once. |
| Referral and "who do you know?" drafts (2.0b) | Nice to have | Hospital IT folks are my network. Drafting helps when I'm tired. |
| Contacts (2.0b) | Wouldn't use | Typing contacts on a phone after a shift is too much. |
| Recruiter flags (2.0b) | Nice to have | Mine would be clean. |
| Stories, screen prep, pitch (moved to 2.1) | Must have, later | I'd need "tell me about yourself" for informatics roles. The 2.1 delay is a real cost. |
| Mock interviews (2.1) | Nice to have | Not yet. |
| Offers (2.1/2.2) | Wouldn't use | Not yet. |
| Wellbeing card (9.6) | Nice to have | A fixed card is fine. It would put me off if it fired when I said "this shift is killing me". |
| Canvas and three-column layout (6.1) | Wouldn't use | I'm on a phone. |
| Local counts, "Done so far" (decision 8) | Nice to have | A quiet list is OK. No streaks is right. |
| Backup, delete, conversation delete (11, Settings) | Must have | I need to know I can wipe it. |

## 3. First session and typical day

**First run (6.2).** The question is skippable, which is good.

I'd get stuck after "Add my resume". Attaching a file on a phone means finding a PDF in my files, and I may only have the resume as a Word file or a LinkedIn page. I'm not sure what happens if I have neither. I'd give up here if the read takes minutes with no progress. The PRD does say the status line names each step ("Reading your Acme facts…"), which helps.

Then "Facts found: Confirming facts can wait; the fit read works on unconfirmed facts and says so." That sentence reassures me. Still, on a phone, confirming 30+ facts one by one is tiring. "Confirm group" is the right fix.

**The bridge.** My worry is in 6.5 and 9.2. Hospital words are not tech words. The bridge wording card sits in 2.0b, while 2.0a is only the already-built engine. In the first release, would the fit read see that "Epic super-user, trained 40 staff on a new MAR workflow" matches an informatics analyst posting? The PRD never says. Section 9.2 rule 4 is strict: posting text is never evidence. That's honest, but it could leave me with "Skip: no informatics title in your facts". That would feel like the tool saying my nursing doesn't count. The fixed skip line ("It isn't a verdict on you", 16.3) helps, but the reason line matters more.

**Typical day.** The Jobs table, then pasting a link. Decision 2 in design-decisions.md (choosing "Look at a job" means no second "Read as job" click) saves me a tap. Good.

**Where I'd get anxious or give up:**
- 6.4: "I couldn't answer that from your facts. Try asking about one job or one skill." When I'm tired, a refusal that tells me to rephrase is a wall. I'd close the app.
- 9.2: the 99% pass target means about 1 sentence in 100 gets cut. That's fine. The failure message is the risk.
- 8.2 and 6.6: Hand-over cards ("Switch to the Skill coach? Switch / Stay") add a decision after a long shift. I'd rather one coach.
- 6.5: Question for you cards ("Can you meet this?") and a stack of cards in one conversation. Many cards on a phone means scrolling.
- 6.2 step 5 and 9.10 depend on a long typed message. I would not type 2,000 characters on a phone. Dictation is a non-goal. That bothers me, because voice-to-text is how I'd actually write.

## 4. Missing, and what I'd cut

**Missing:**
1. **Licences and certifications as a first-class record.** 2.0 never names them. I need "RN, Texas (or compact), active" and "CPHIMS/informatics cert, in progress" shown as exact facts, never reworded or promoted to "certified". A fact card needs a status field: active, in progress, expired.
2. **A clinical-to-tech translation map.** The teacher-to-instructional-design case is in the PRD (Maria). Nursing to informatics is not, and it is the same pattern. Bedside work like Epic super-user, training, and workflow fixes should show up as "related work" gaps.
3. **A phone-first path.** The bottom bar (decision 5) helps. Nothing says a whole evening session works in under 5 minutes, one-handed, with no typing. I'd want a one-tap "next step for tonight".
4. **Dictation.** It is listed as a non-goal. For me it's near a must.
5. **Pause and come back.** A "tired mode" or snooze with no guilt. Today as a list of debts (design decision 8) is already a worry for me.
6. **Clinical-adjacent roles named.** Informatics analyst, clinical product, implementation. The PRD says "tech professionals" (section 3) and the beachhead is laid-off engineers. I'm not in it, and I'd feel like a guest.

**Cut:**
- Hand-over cards. One coach with topic buttons would do.
- The three-column canvas, if the phone is my main device.
- The first-week plan for someone still employed, as a prompt.
- Contacts for the first release.

## 5. Trust

**What builds trust:**
- Every fact shows its quote. Code checks, not Claude (principle 2).
- Nothing counts as confirmed until I say so.
- No server, and my data stays in my Claude account.
- Decision 3: deal-breaker answers never go to Claude. Decision 4: contacts are stored as an ID, not a sentence.
- Honest "we don't have salary data" (9.5).
- Design decision 4: the footer says "Written by CareerOS from your facts" or "Claude read this, then code checked it". I like that I'm told who wrote what.

**What worries me:**
- My resume has patient-care detail. I can't use patient information at all, and nothing says the app warns me against pasting PHI (protected health information). I'd want a plain line: "Don't paste patient information."
- 9.2 rule 7: a second AI reads my facts to check the first. That's more of my data in more calls. The PRD says what is sent (11.2), which helps.
- "Show checks" off by default (design decision 3). I'd be fine with it, as long as the "Checked against N facts" line is always there.
- Unconfirmed facts shown with dashed chips. If the tool uses them for a fit read, I need it to say so each time.

## 6. Top 5 improvements, ranked

1. **Licences and certifications as exact, typed facts, with a status** (active, in progress, expired). Never reworded in drafts. Changes 6.5 (Facts found), 9.2 (line rules), and 9.10 (drafts rest on confirmed facts).
2. **Move bridge wording (decision 2, 6.5) and the "related work" gap kind into 2.0a.** Add a clinical-to-informatics example beside the teacher one. Changes section 13 (phases), section 3 (audiences), and section 7 ("Translating my experience").
3. **Phone-first first session.** Allow no-typing paths (buttons and quick replies), and keep a resume read to one tap from a file or pasted text. Move dictation out of the non-goals. Changes 4 (non-goals), 6.2, 6.3.
4. **Softer failure on the claim check.** Replace "I couldn't answer that…" with a tap-to-pick of the narrower questions it can answer. Changes 9.2 rule 8 and 6.4.
5. **A no-guilt "not tonight" option and a PHI warning in the composer.** Add a snooze on Today, and one fixed line about patient information. Changes 6.2, 9.6 and design decision 8, and the privacy copy (11.2).
