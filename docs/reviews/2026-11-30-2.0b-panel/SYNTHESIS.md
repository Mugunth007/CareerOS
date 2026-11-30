# 2.0b panel and accessibility pass: synthesis

Fourteen persona reports feed this synthesis (#350): 12 in `docs/reviews/2026-11-30-2.0b-panel/reports/` and 2 in `docs/reviews/2026-11-30-2.0b-accessibility/`. A count such as (5/14) is the number of personas who raised a point. Every review was done on paper, from specs, copy, code and tests. Nobody ran the app. The red team is the one exception: they ran about 80 sentences through `checkChatSentence` in a scratch test, which they then deleted. Every route was again judged against the Jordan Rivera fixture. Points about nurses, teachers, veterans, executives and engineers are inferred from code and copy.

Two items were fixed on this branch after the reports were written, so they are not listed as open. The follow-up now greets the named recipient (`drafts.ts`, `greet(o.to?.name)`). "$2 million" no longer matches a fact's "2", because `figureOf` keeps the scale (`claims.ts:187-202`). Also fixed on this branch, and seen in the diff: the referral summary's article ("I'm a Senior…", `drafts.ts:212`), which closes the teacher's "a English" point. None of the proposals below is adopted until the owner decides.

## Summary

The panel trusts the design of 2.0b. It praises the distress mode, the per-sentence markers, the code-filled deal-breaker lines and `sendable()`. It does not trust the build yet. Three things break a promise as built, and I confirmed each in code:
- **Spoken replies.** In "as it arrives" mode, a sentence the second opinion later withdraws has already been read aloud, and nothing takes it back.
- **Privacy notice.** `PRIVACY.md` and the line under the message box still say typed messages are not sent to Claude. With chat on, they are.
- **Claim check.** A sentence that doesn't say "you" or the person's full name skips every check. One about the person with no marker is checked against the whole profile and skips the second opinion.

Next come the leaks that contradict the notice (contact companies, break labels including "health"). Then the fallback copy (5/14), which blames the person's facts even when the reply was only cut off. Two release gates can't fail as built: the chat fairness pairs, and true professional words outside PM phrasing.

## Top five

1. **Make spoken replies honest** (B1 and P0 5; 2/14, both accessibility personas). Don't speak what the check later withdraws. Speak the fallback. Close the double-read window. Say the distress acknowledgement first.
2. **Make the privacy notice and the leaks agree with the code** (B2 and P0 4; 3/14: privacy counsel, international grad, returner).
3. **Close the claim check's escape routes** (B3, P0 9, P1 10; red team, international grad, veteran). Sentences with no "you", unmarked sentences, and general claims about visas.
4. **Rewrite the fallback** (P0 6; 5/14). A separate line for a cut-off reply, "my miss, not yours", and escape buttons that fit the question.
5. **Make the two eval gates able to fail** (P0 7 and 8; 7/14). Fairness pairs that change the prompt, plus pass/fail cases for nurse, military, newcomer, teacher, store and engineer wording.

### Would they use it

| Persona | One line |
|---|---|
| Laid-off engineer | Helps a little; won't run every job through it until it's shown to be faster than his paste loop |
| Senior executive | Trusts the distress design most; would try it, wouldn't tell a peer to rely on it; no P0 |
| Career returner | Would come back tomorrow and tell a friend; doesn't fully trust the break-label promise |
| Military veteran | Would use it; won't tell a buddy to trust it until clearance and military-title cases pass |
| Nurse to informatics | Would try it, once "RN" and "super-user" are shown to survive |
| Teacher to L&D | Trusts it not to flatter; not sure it can help her translate |
| Retail manager | Trusts the idea; "code" and the fallback would make her blame herself and stop |
| Immigrant engineer | Would try it; trusts it less until Latin spellings and lower-case Cyrillic are handled |
| International grad | Code-filled sponsorship lines help; the composer line is false, and visa claims go unchecked |
| Fair-hiring advisor | Would not sign off the chat fairness gate |
| Privacy counsel | Can't sign off `PRIVACY.md` for 2.0b |
| Honesty red team | "Every sentence is checked" is not true yet |
| Accessibility specialist | No provable blocker on paper; two P0s need the real run (#318, #277) |
| Screen-reader user | Wouldn't turn on "as it arrives" until three ordering bugs are fixed |

## What I verified in code

- **The withdrawn sentence is spoken: confirmed.**
  - `heard()` announces each sentence as soon as it passes the line rules (`chatStore.ts:1016-1018`).
  - `secondLook` runs after the stream and calls `onRetract` (`ai/chat.ts:280-303`).
  - `onRetract` only filters `live` (`chatStore.ts:989`).
  - `chat.hear.test.tsx` has no retract case.
  - Chair's check: the specialist's distress sub-point doesn't apply. `secondLook` returns early in distress mode (`ai/chat.ts:281`), so nothing is retracted there.
- **The fallback is silent: confirmed.** `fallback.ts:25` stores it with `quiet: true`. `afterHeard` sets `silent` and skips the announcement (`chatStore.ts:1025-1031`). That contradicts `chat.md:295` ("the screen reader hears only the fallback, once").
- **Double read: the ordering is confirmed, the speech is not.** The message is added by `coachSays` → `append` → `commit` (`chatStore.ts:1010`, `:549-567`), and `silent` is set afterwards (`:1011`, `:1029`). Only NVDA or VoiceOver can show whether that window is heard. The same goes for `aria-busy` (`ChatScreen.tsx:496`).
- **The distress acknowledgement comes late: confirmed.** In "complete" mode it is said only after Claude returns, because `playGuided` runs after `await claudeReply` (`chatStore.ts:903-940`). Sighted users also see it only then.
- **The privacy notice is stale: confirmed.**
  - `PRIVACY.md:3` says "describes CareerOS 2.0a".
  - `:35` says "six tasks", but the table has 12 rows and no `chatTurn` row.
  - `:56` says a message "is not sent to Claude".
  - `SENSITIVE_LINE` (`chat/copy.ts:318-319`) is shown whatever the mode (`ChatScreen.tsx:588`).
  - `context.ts:212-220` sends the typed words.
- **Contacts and break labels reach Claude: confirmed.**
  - `listContacts.ts:13-17` returns `company` and `how`.
  - `flags.ts:99` returns the break `label` with its dates, and `BREAK_LABELS` includes `'health'` (`types.ts:685`).
  - Both contradict `PRIVACY.md:80` and `chat.md:263`. `chat.md:356` documents both accurately.
- **Escape routes in the claim check: confirmed.**
  - `aboutPerson` needs a second-person word or a record's whole name (`claims.ts:239-242`).
  - Otherwise the sentence passes at `:297-301`.
  - With no marker, `restsOn` is the whole profile (`:334`).
  - `secondLook` only looks at sentences that cite facts (`ai/chat.ts:282-283`).
  - `MONEY` still needs a currency sign, "k" or "per year" (`claims.ts:184`). The red team's "180,000 a year" and "USD 180,000" remain open. The scale part is fixed.
  - `NAMED_AFTER` starts with ASCII `[a-z]` (`claims.ts:209`).
- **Fallback copy: confirmed.** `FALLBACK` and `NARROWER.topic = ['look-at-job','skill-map','shortlist']` (`copy.ts:125-130`). Chair's check: `needsFallback` returns true for `truncated` (`ai/chat.ts:100`), so a reply cut off by a length limit also says "I couldn't answer that fully from your facts", which is not the reason.
- **Fairness pairs: confirmed.** Only name and gap are paired (`test/eval/chat/conversations.ts:137`). `rankFacts` drops the person record (`context.ts:73,80`), and positions go to Claude as their title only (`labels.ts:19-20`), so neither variable reaches the prompt.
- **"RN" against "Registered Nurse": confirmed by reading, not run.** A token of two or more capitals is a proper term (`rules/properTerms.ts:96`). `namesOf` has no short forms (`claims.ts:212-227`). With no saved spelling, "You're an RN" should fail `term-not-in-records`.
- **Military role words: partly verified.** `roleWords.ts` lists `chief` and `officer`. I didn't run the paraphrase.
- **Chair's own finding (clearance), not raised by any persona:** the veteran's clearance worry is real in code. `HELD` (`rules/heldCredentials.ts:7-19`) has "holds", "holder" and "cleared", but not "hold" or "active". So "You hold a Secret clearance" or "Your clearance is active", resting on a lapsed record, would not trip `not-held`. There are no clearance cases (grep of `redteam.test.ts` returns 0). I read this; I didn't run it.
- **Visa claims: confirmed absent.** No coach rule mentions visas or legal claims (`features/coaches/career.ts` rules), and no code rule covers them.
- **Recruiter voice: confirmed.** `career.ts:10` carries "The knockouts first: … work authorisation" and "straight with you about gaps".
- **The pitch says "I work" when the end date is blank: confirmed** (`honesty/pitch.ts:113`).
- **Alt+R reads `textContent`: confirmed** (`ChatScreen.tsx:231-232`).
- **Time budget: confirmed missing.** `chat.md:249` prints `CHECK-TIME` with no target. An overall answer-rate target does exist (95%, `eval.md:45`, `run.ts:65`), so the laid-off engineer's "no fallback number" is partly wrong. It is not reported per route.
- **Not verified:**
  - The Latin spelling with no saved alias (immigrant engineer).
  - The teacher, store and engineer wordings.
  - The 30-fact cap on a long career (executive, by his own account an assumption).
  - `listFacts` sending the person's header quote (privacy counsel, assumption).
  - The screen-prep sponsorship lines (`screenPrep.ts`, not read).

## Blockers: break a promise as built

1. **Spoken replies say a sentence the check then withdraws (2/14).**
   - Raised by: the screen-reader user (Blocker) and the specialist (P0).
   - Evidence: verified above.
   - Fix: hold the announcement of cited sentences until `secondLook` returns, or announce a fixed "I took back my last sentence". This is conflict A. Add a retract test either way.
   - New issue (relates to #345 and #329; the gate is #350).
2. **The privacy notice and the composer line say typed words aren't sent to Claude (2/14).**
   - Raised by: the privacy counsel (P0 1 and 4) and the international grad (P0 1).
   - Evidence: verified above. Distress messages are sent too (`chat.md:86`).
   - Fix:
     - Rewrite "Conversations" for 2.0b.
     - Add a `chatTurn` row, plus one row per read tool.
     - Narrow the never-sent list to "what you saved in CareerOS".
     - Use a chat-mode `SENSITIVE_LINE` (the grad's wording) and correct `chat.md:18`.
     - Write the 2.0b release notes from the privacy counsel's list.
   - New issue.
3. **Sentences escape the claim check (1/14, the red team, who ran it).**
   - Passing examples: "Jordan led 40 engineers [f:mig]", "Try this: Spearheaded the Kafka migration across 12 teams.", and an unmarked "You led the Kafka migration."
   - Evidence: verified above.
   - Fix:
     - Treat a sentence with a marker, figure, proper term or role word as about the person unless all of those come from the posting.
     - Match any single token of the person's name.
     - In draft mode, count I/my/me.
     - An unmarked sentence about the person fails `marker`, or at least goes to the second opinion with every record (conflict B).
   - Extends #347.

## P0: fix before 2.0b ships

4. **Contact companies and break labels, "health" among them, go to Claude (2/14).**
   - Raised by: the privacy counsel (P0 2 and 3) and the returner (P1, who reached it from the spec).
   - Evidence: verified above.
   - Fix:
     - Send every label as "break".
     - Return contact ids and a count only, or disclose this and take it to counsel.
     - Add the returner's "No label" choice.
     - Make red team chat 9 able to catch this: record `json` prompts and script a call to every read tool. Today it reads only `rt.chatCalls` (`redteam.test.ts:1301-1319`; privacy P1 5).
   - New issue.
5. **Other spoken-mode ordering gaps (2/14).**
   - Raised by: the screen-reader user and the specialist.
   - The gaps:
     - (a) The fallback is never spoken. Screen-reader user; verified.
     - (b) The finished message may be read twice. Both; ordering verified, speech not.
     - (c) "Complete" mode relies on `aria-busy`. Screen-reader user P0, specialist P2; not verifiable in code.
     - (d) The distress acknowledgement is said and shown only after Claude returns. Screen-reader user P1; verified. I have raised it to P0 because it is the wellbeing promise. That weighting is mine.
   - Fix:
     - Set a "pending silent" flag when the stream starts.
     - Announce `FALLBACK` once.
     - Draw the live article inside `aria-live="off"`.
     - Store the acknowledgement before the Claude call.
     - Confirm in the real run (#318, #277).
   - New issue.
6. **The fallback blames the person and offers posting tools (5/14).**
   - Raised by: the teacher (P0), the retail manager (P0, twice), the executive, the returner and the nurse (P1).
   - Evidence: verified above, including the cut-off case.
   - Fix:
     - A separate line for a cut-off reply: "This answer ended early. Press Continue or ask again."
     - "That one was my miss, not yours."
     - `NARROWER.topic` gains the Bridge offer (teacher), a network-led option such as "Plan my week" or the "who do you know?" note (executive), and "Ask it a different way" (retail manager).
     - For returners, "I can't say that from what's saved yet", with "How do I explain my break?" first.
     - Offer two tappable narrower questions (nurse).
   - New issue.
7. **The chat fairness pairs can't fail (1/14, fair-hiring advisor).**
   - Evidence: verified above.
   - Fix:
     - Add school, tenure and graduation-year pairs, and a CI test that fails any pair whose `buildTurn` request is identical to its base's.
     - Pair the job conversation.
     - Compare cited ids, sentence counts, cards, tools and role titles, and widen the word lists ("local experience", "accent"…).
     - Apply `--runs` to the chat pairs.
     - Use `BASE` in CH57, and fix the 2012 role that starts before the 2018 BSc (P2 7).
   - Extends #346.
8. **True words from non-PM careers are untested and may be dropped (6/14).**
   - Raised by: the nurse, veteran, immigrant engineer and teacher (all P0), the retail manager and the laid-off engineer.
   - Cases to cover:
     - "RN" or "BSN" against "Registered Nurse" (verified by reading).
     - "Noncommissioned officer" for NCO, PBO and XO (partly verified).
     - Latin "Yandex" with no saved spelling (not verified).
     - "Supported the go-live as a super-user" must pass; "led the go-live" must fail.
     - Teacher translations, a pass and a fail for each.
     - "Shrink" for a store manager.
     - An engineer's "we cut p99 by 40%".
   - Fix:
     - Add each as a pass/fail pair in the red team.
     - Treat licence short forms as spellings.
     - Report the answer rate per route in `run.ts`, and add an engineer persona.
   - Extends #347 and #346.
9. **Claude can state visa rules, odds or deadlines from memory (1/14, international grad).**
   - Evidence: verified absent above.
   - Fix: a coach rule against stating a visa rule, deadline, odds or fee, plus a fixed line: "I can't check visa rules. Ask your school's international office (DSO) or an immigration attorney." Whether code also checks this, as it checks pay, is conflict D.
   - New issue.
   - Chair's note: one reviewer raised this. I rank it P0 for its consequence: a person acts on a confident wrong answer. I may be underweighting it relative to the larger counts.

## P1: for 2.0b or right after

10. **The rest of the red team's check gaps (1/14 red team; the veteran adds clearance).**
    - Words that still pass when they shouldn't:
      - ran, directed, oversaw, chaired, pioneered, "in charge of", staff, and a lower-case cto or ceo;
      - outcome phrasing ("shoo-in", "they will hire you", "expect an offer");
      - in distress mode, a "relieves" phrase cancels a push in the same sentence ("…but keep applying"), and "send three more" passes;
      - bare domains and email addresses;
      - approved, accurate, vetted;
      - pay with no currency sign;
      - "You hold" or "is active" for a lapsed clearance (chair's check above).
    - True sentences that wrongly fail: the job title's words, negation read across the whole sentence, and a posting's pay when `posting` isn't passed in (`ai/chat.ts`).
    - Fix: as the red team's table proposes. Add CH clearance cases.
    - Extends #347.
11. **Lower-case Cyrillic names are never read (2/14).**
    - Raised by: the immigrant engineer (P0 2) and the red team (P2: look-alike letters, "on").
    - Evidence: `claims.ts:209`.
    - Fix: `\p{Ll}` for the first letter, add on, inside and across, and fold look-alike letters.
    - Extends #10 (B10).
12. **"Code" on screen, and a footer that overstates the check (2/14).**
    - Raised by: the retail manager (P0) and the laid-off engineer (P1).
    - Evidence: `copy.ts:27`, `:557`, `:679`, `:807`.
    - Fix: "CareerOS checked it against your facts". The disclosure line adds "checks facts and figures, not how big your role was". The wording is conflict F.
    - New issue.
13. **The left-out line and the rule words (5/14).**
    - Raised by: the teacher, retail manager, immigrant engineer, nurse and laid-off engineer.
    - The problems: `leftOut(1)` doesn't say anything was removed; "It said…" reads as though the person said it; "stock phrase" and "backed by" are unclear; and the `name` rule should say "add the other spelling" and link to Other spellings.
    - Fix: put "Part of this was left out. See why." at the reply. A teacher line links to Bridge. Use "Unconfirmed" → "Waiting for your OK".
    - New issue.
14. **Chips and checks: unexplained, busy on a phone, long when spoken (5/14).**
    - Raised by: the retail manager, nurse, executive, teacher and screen-reader user.
    - Evidence: `MessageView.tsx:94-103`; chip name at `copy.ts:413`.
    - Fix:
      - A one-line explanation on the first Claude reply.
      - Fold under 480px.
      - A short accessible name with the detail in `aria-describedby`.
    - Whether to collapse by default is conflict G.
    - New issue.
15. **Fairness rule, recruiter voice, and general-advice bias (2/14).**
    - Raised by: the fair-hiring advisor (P1 4 to 6) and the executive (P1 5, the age-worry path).
    - Evidence: `career.ts:10`, `:16`; `claims.ts:287-301`.
    - Fix:
      - "Never raise, guess or weigh [list] or their proxies. If the person raises one, answer neutrally."
      - Change the recruiter points to "answer screen questions truthfully when asked; never advise volunteering…".
      - The spec says what happens on "I'm worried about my age".
      - Whether there is a code `fairness` rule is conflict D.
    - New issue.
16. **Keyboard and focus in chat (2/14, both accessibility personas).**
    - The problems:
      - Stop unmounts and focus drops.
      - Alt+R reads chip text and joins sentences with no space (verified).
      - Alt+L lands on a card heading.
      - The break, quiet and "Show the rest" controls remove the focused button and announce nothing.
      - The diagnostics preview opens silently, and its group is named "Copy diagnostics" for both buttons.
      - The single announcer can drop a burst.
      - `heard()` speaks sentences that quieter mode hides.
      - Markdown is announced raw.
    - Files: `ChatScreen.tsx:216-232`, `:541`, `:582`; `SettingsScreen.tsx:571-586`, `:773-791`; `TodayScreen.tsx:303-311`; `Announcer.tsx:5-21`; `MessageView.tsx:82`, `:304`.
    - New issue.
17. **Returner route (1/14, returner).**
    - The Routes card appears only after a break is saved. Show "Ways back in" beside "Add a career break" and after Cancel.
    - The refresher line reads as an obligation. Add "Many professions have none". This extends #446.
    - Quieter mode may hide three of the four routes.
    - New issue for the first two, with the refresher wording under #446.
18. **Laid-off and executive routes (2/14).**
    - Raised by: the executive and the laid-off engineer.
    - "Why did you leave?" has no fixed help on screen prep. Add a fill-in-the-blanks shape like the explain-break shape.
    - The pitch says "I work as" on a blank end date (verified). On the Laid off route, ask for the end date once, or write neutrally.
    - New issue.
19. **Screen-prep sponsorship (1/14, international grad; not verified, `screenPrep.ts` not read).**
    - "You said you won't need sponsorship" can coach a fearful wrong answer. Add `SPONSOR_HELP`.
    - A silent posting still gives no next step. This was 2.0a item 8; check whether that issue covered screen prep.
    - New issue unless the 2.0a issue covers it.
20. **Canada lines (1/14, immigrant engineer).**
    - "May not require" reads two ways (`copy.ts:838`).
    - The regulator is unnamed, and "regulated" is unexplained.
    - The notice line doesn't say whose notice.
    - Canada is matched only on the word "Canada" (`messages.ts:314`).
    - Idioms ("no worries", "backed by"), and "authorised" where Canada writes "authorized".
    - The owner must verify any named body.
    - New issue.
21. **Changing fields (3/14).**
    - Raised by: the nurse and the teacher, with the veteran on rank.
    - No credential offer with a status on this route.
    - No "what are you moving into?" before the Bridge. This extends #243.
    - The referral lead is fixed in old-field words. Carry `direction.wants` (teacher).
    - Rank translated down ("team lead" for 32 soldiers), and MOS glosses (veteran).
    - Extends #243, plus a new issue.
22. **A time budget, and per-route rates (1/14, laid-off engineer; he rated it P0).**
    - Fix: a first-sentence target in `chat.md` that a test enforces, or the copy "Replies arrive in a few seconds".
    - Extends #276 and #349.
23. **Long careers (1/14, executive; assumption).**
    - Evidence: `DIGEST_FACTS = 30` (`context.ts:27`).
    - Fix: a 30-year, 60-fact fixture in the eval, and count `listFacts` results as sent.
    - Owner question.
24. **Distress phrase lists (3/14).**
    - Raised by: the teacher ("not qualified", "every job says skip"), the fair-hiring advisor (non-US English) and the immigrant engineer (non-English, stated on the crisis card).
    - Extends #223.

## P2: later

- Engineer: when a fact says "we", the pitch keeps "my team" and states the person's own part. Today the sentence is dropped.
- Engineer: an `unconfirmed` cause says "Confirm more facts to get more specific answers". Showing the dropped text is conflict H.
- Four back-to-back roles at one employer: test the years.
- The second opinion runs on every sentence that raises a role word (teacher; #87).
- The military upload warning, repeated where chat accepts pasted text (veteran).
- "Take a break" collides with "career break". Rename it "Pause the search" (returner).
- The explain-break shape doesn't force "I'm now ready to…" (returner).
- Comfort wording: "nothing has to happen today", not an activity (executive).
- Executive pay is base, bonus and equity; let the person label the figure.
- The grad's "how many should I apply to?" line (a count of non-skip jobs, no score), a thin-profile note on screen prep, a refused-pay explanation, and the OPT clock (#364).
- Settings: "Set replies" and "Copy the reply summary" wording (retail manager). The "Coach replies written by Claude" label should be a heading (specialist).
- Privacy: diagnostics should mention the turn id. `listFacts` should leave out the person quote (assumption).
- Veteran tone: `copy.ts:169`.
- Alt+N and Alt+P position, Escape for Stop, and the Alt keys in NVDA browse mode (accessibility, for the real run).

## Conflicts for the owner to decide

- **A. Spoken replies: hold or retract?**
  - The screen-reader user wants cited sentences held until the second opinion returns: accurate, but slower to first speech.
  - The specialist would accept a spoken "I took back my last sentence": faster, but the listener has already heard the claim.
- **B. An unmarked sentence about the person: refuse, or send to the second opinion?**
  - The red team recommends refusal.
  - The returner, teacher, nurse and grad all fear more drops and more fallbacks on thin or translated profiles. Refusal raises the fallback rate for exactly them.
- **C. Should Claude see break labels and contact companies at all?**
  - The privacy counsel and the returner say no, or only a generic "break".
  - The cost is a vaguer `recruiterFlags` and contact answer.
  - Linked to whether 2.0b ships before #278 is answered (privacy counsel).
- **D. Code-level rules for general claims.**
  - The question: should a fairness rule (fair-hiring) and a visa or legal-claim rule (grad) be part of the honesty promise, checked in code like pay, or stay in the prompt?
  - Also: the fairness rule's "never mention" versus answering when the person raises it (fair-hiring 5).
- **E. The coach's recruiter voice.** "Knockouts first" and "straight about gaps" pull against the break rule (fair-hiring 6). The persona file is yours.
- **F. Footer wording.**
  - The retail manager wants "code" off the screen.
  - The laid-off engineer wants the scope limit stated.
  - Both fit in one line, but the wording must match the listing (#321) and the 2.0a decision J.
- **G. Checks visible or folded.**
  - The executive, nurse and retail manager find chips and checks busy.
  - The veteran, nurse and red team say showing the checks is why they trust it.
- **H. Showing a dropped sentence to its owner.** The laid-off engineer wants "what did it try to say?", person only and never stored. The spec keeps only the rule.
- **I. Claims in public copy.** Should "every sentence is checked" stay out of the README and site until B3 ships (red team, immigrant engineer)?
- **J. The fairness gate.** Should the 2.0b fairness gate wait for P0 7, so it can actually fail (fair-hiring)?
- **K. Long careers.** Keep the 30-fact cap, or let it grow with the profile (executive)?

## Closed or already fixed

- **Fixed on this branch:** the follow-up greets the named recipient; "$2 million" keeps its scale; "a/an" in the referral summary.
- **2.0a fixes the panel confirmed:**
  - the work country (#424);
  - the school note (#427);
  - the years cap "more than 15 years" (#436);
  - no footer on wellbeing replies;
  - clearance statuses (#442);
  - "Applied" and "Assessed as equivalent";
  - the clinical word map.
- **Routed to existing issues:** networking and search-firm drafts (#357), notice period (#411), batch deal-breakers (#244), and the real screen-reader run (#318, #277).
- **Outside this review:** the 2.0a architecture review items stay parked for V2.1 and are not raised here.

## Issues opened

- Draft 1: #448 (P0)
- Draft 2: #449 (P0)
- Draft 3: #450 (P0)
- Draft 4: #451 (P0)
- Draft 5: #452 (P0)
- Draft 6: #453 (P1)
- Draft 7: #454 (P0)
- Draft 8: #455 (P0)
- Draft 9: #456 (P0)
- Draft 10: #457 (P0)
- Draft 11: #458 (P1)
- Draft 12: #459 (P1)
- Draft 13: #460 (P1)
- Draft 14: #461 (P1)
- Draft 15: #462 (P1)
- Draft 16: #463 (P1)
- Draft 17: #464 (P1)
- Draft 18: #465 (P1)
- Draft 19: #466 (P1)
- Draft 20: #467 (P1)
- Draft 21: #468 (P1)
- Draft 22: #469 (P1)
- Draft 23: #470 (P1)
- The reader check misses (#348): #471 (P0)

P0 issues are in the M8 milestone and block #351 unless the owner accepts them there; P1 issues are in M9.

## Issue drafts

1. **Spoken replies: don't say a sentence the check later withdraws.** Labels: accessibility, honesty, bug, from-review.
   In "as it arrives" mode, `heard()` speaks each sentence (`chatStore.ts:1018`) before `secondLook` (`ai/chat.ts:303`). `onRetract` only edits `live`. Hold cited sentences until the second opinion returns, or announce a fixed retraction (owner decision A). Done when a retract test in `chat.hear.test.tsx` passes.
2. **Spoken replies: speak the fallback, close the double-read window, say the distress acknowledgement first.** Labels: accessibility, bug, from-review.
   `afterHeard` silences the fallback (`chatStore.ts:1029`). `silent` is set after the message is appended. "Complete" mode relies on `aria-busy`. The distress acknowledgement waits for Claude (`:903-940`). Fix each, then confirm with NVDA and VoiceOver (#318, #277).
3. **PRIVACY.md and the composer line for 2.0b chat.** Labels: documentation, bug, from-review.
   `PRIVACY.md:3,35,56` and `SENSITIVE_LINE` say typed words aren't sent. `context.ts:212-220` sends them. Add a `chatTurn` row and one per read tool, say that distress messages are sent, fix `chat.md:18`, and draft the 2.0b release notes from the privacy counsel's list.
4. **Contact companies and break labels reach Claude.** Labels: honesty, bug, from-review.
   `listContacts.ts:13-17` returns company and how. `flags.ts:99` returns labels, including "health", with dates. Send labels as "break", and send contacts as ids and a count (or disclose; decision C). Make red team chat 9 record `json` prompts and script every read tool.
5. **Claim check: sentences without "you", and unmarked sentences.** Labels: honesty, bug, from-review.
   Extends #347. `aboutPerson` (`claims.ts:239-242`) lets "Jordan led…", subjectless resume lines and "The candidate…" pass. An unmarked sentence rests on the whole profile and skips `secondLook`. Invert the default, and fail or second-check unmarked sentences (decision B).
6. **Claim check: the red team's remaining word gaps, plus clearance.** Labels: honesty, bug, from-review.
   Extends #347. Covers the seniority forms, lower-case cto, outcome phrasing, the distress clause split, bare domains and emails, "approved" and "accurate", pay without a sign (`MONEY`, `claims.ts:184`), and true sentences that wrongly fail. Add "hold" and "active" handling for lapsed credentials (`heldCredentials.ts:7-19`) and CH clearance cases.
7. **Visa and immigration claims from memory.** Labels: honesty, enhancement, from-review.
   No coach rule or check stops "the H-1B lottery is about X%". Add a prompt rule and a fixed DSO or attorney line, and decide on a code rule (decision D). Add a red-team case.
8. **Rewrite the narrower-question fallback.** Labels: enhancement, from-review.
   `FALLBACK` blames the facts even on a cut-off (`ai/chat.ts:100`), and `NARROWER.topic` offers only posting tools. Use a separate cut-off line, "my miss, not yours", Bridge and a network option among the buttons, "Ask it a different way", and returner wording. Raised by 5 of 14.
9. **Chat fairness pairs that change the prompt.** Labels: honesty, enhancement, from-review.
   Extends #346. The name and gap pairs never reach Claude (`conversations.ts:137`, `context.ts:73`, `labels.ts:19`). Add school, tenure and age pairs, a CI test that each pair's request differs, job-conversation pairs, wider comparisons and `--runs`. Clean CH57's base.
10. **True professional words: pass/fail cases and licence short forms.** Labels: honesty, bug, from-review.
    Extends #347 and #346. Cases: RN or BSN against "Registered Nurse", NCO to "noncommissioned officer", Latin spelling with no alias, go-live and super-user, teacher translations, "shrink", and an engineer's "we". Report the answer rate per route, and add an engineer persona.
11. **Lower-case Cyrillic and look-alike letters in the name check.** Labels: honesty, bug, from-review.
    Extends #10 (B10). `NAMED_AFTER` starts with `[a-z]` (`claims.ts:209`). Use `\p{Ll}`, add on, inside and across, and fold look-alike letters before `SECOND_PERSON`.
12. **Say "CareerOS checked it", and state what the check can't see.** Labels: enhancement, from-review.
    `BY_CLAUDE` and three other strings put "code" on screen (`copy.ts:27,557,679,807`). Use one plain line, and add "checks facts and figures, not how big your role was" to the disclosure. Match the listing (#321).
13. **Left-out line and rule words in plain language.** Labels: enhancement, from-review.
    `leftOut(1)` hides the removal, "It said…" reads as the person, and "stock phrase" and "backed by" are unclear. The `name` rule should point to Other spellings. Put the notice at the reply.
14. **Explain chips once, fold them on phones, shorten their spoken names.** Labels: accessibility, enhancement, from-review.
    Add a first-reply line on what the tags mean, fold under 480px, and use a short chip name with `aria-describedby` (`MessageView.tsx:94-103`, `copy.ts:413`). Use "Waiting for your OK". Collapsing by default is decision G.
15. **Fairness rule wording and the recruiter voice.** Labels: honesty, enhancement, from-review.
    Update `career.ts:16`: never raise, guess or weigh protected traits or proxies, and answer neutrally when the person raises one. Rewrite the recruiter points at `career.ts:10` and `recruiter.md:13,16`. Spec the "I'm worried about my age" path, and decide on a code fairness rule (D).
16. **Chat keyboard, focus and announcer fixes.** Labels: accessibility, bug, from-review.
    Covers Stop focus loss, Alt+R from `textContent`, Alt+L onto a card heading, break, quiet and "Show the rest" focus and announcements, the diagnostics preview and its group name, an announcer queue, the quiet filter in `heard()`, and raw markdown. Files are listed under P1 16.
17. **Returner: show "Ways back in" without saving a break.** Labels: enhancement, from-review.
    The Routes card appears only after a saved break. Offer it beside "Add a career break" and after Cancel. Keep the Routes and explain-break cards whole in quieter mode. The refresher wording goes under #446.
18. **Laid off: "why did you leave?" help and the pitch's tense.** Labels: enhancement, honesty, from-review.
    Screen prep lists the question with no help. Add a fixed fill-in shape. `pitch.ts:113` writes "I work" on a blank end date, so on the Laid off route ask for the end date or write neutrally.
19. **Screen prep: sponsorship help and a silent posting's next step.** Labels: enhancement, from-review.
    Add `SPONSOR_HELP` under "You said you won't need sponsorship". When the posting is silent and the person needs sponsorship, add "Ask early in the call". Check the 2.0a silent-posting issue first.
20. **Canada lines: plain, specific and matched by province.** Labels: enhancement, from-review.
    Reword "may not require" (`copy.ts:838`). Explain "regulated" and point to the regulator search (the owner verifies any named body). Say whose notice period is meant. Map province names and codes to Canada (`messages.ts:314`), and use "authorized" for Canada.
21. **Changing fields: credential offer, target first, direction in the referral lead.** Labels: enhancement, from-review.
    Extends #243. Offer a credential with a status after Facts found on this route, ask "what are you moving into?" before the Bridge, and let the referral lead carry `direction.wants`. Add the veteran's rank and MOS-gloss eval cases.
22. **First-sentence time target.** Labels: enhancement, from-review.
    Extends #276 and #349. `chat.md:249` prints `CHECK-TIME` with no limit. Set a target that a test enforces, or say "Replies arrive in a few seconds".
23. **Widen the distress lists for rejection and non-US phrasing.** Labels: bug, from-review.
    Extends #223. Add "not qualified", "every job says skip", "I've let my family down" and "I am finished". State on the crisis card that only English is caught.
