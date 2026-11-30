# The 2.0 design review, merged

Ten reviewers looked at the 2.0 Coaching room design. They used the approved prototype, [SYSTEM.md](../../design/SYSTEM.md), [COMPONENTS.md](../../design/COMPONENTS.md) and the pages built in PRs #159 to #178. This is their feedback merged into one list of 30 improvements. The reviewer who raised each item is in brackets. The reports are in [reports/](reports). The owner's answers to the open questions are in [DECISIONS.md](DECISIONS.md).

Where each item stands:

| Item | Covered by |
|---|---|
| 1 | #222, in #291 (the target-job rule in `app/src/honesty/targetClaim.ts`) |
| 2 | #223, open as #309 |
| 3 | #194, PR #229 |
| 4 | #192, PR #227 |
| 5 | #198, PR #233 |
| 6 | #192, PR #227; the rule against "confirmed", "verified" and "checked" in coach text is #328 |
| 7 | #198, PR #233 |
| 8 | #207, PR #246 |
| 9 | #197, PR #232 |
| 10 | #208, PR #247 |
| 11 | #194, PR #229 |
| 12 | #192, PR #227 |
| 13 | #189, PR #224 |
| 14 | #190, PR #225 |
| 15 | #196, PR #231; unique action names tested in #291 (`app/src/features/chat/chat.names.test.tsx`); the screen-reader pass is #318 |
| 16 | #211, PR #250 |
| 17 | #201, PR #236 |
| 18 | #214, PR #253 |
| 19 | #210, PR #249 |
| 20 | #209, PR #248; #212, PR #251 |
| 21 | #195, PR #230 |
| 22 | #209, PR #248 |
| 23 | #193, PR #228 |
| 24, 25 | #207, PR #246 |
| 26 | #191, PR #226 |
| 27 | #200, PR #235 |
| 28 | #205, PR #241 |
| 29 | #204, PR #240 |
| 30 | #204, #210, #216 and #219 (PRs #240, #249, #255, #258) |
| To check | #291: `#/jobs` opens Jobs |

## P0: breaks a promise or a safety need

1. **A draft edit can claim the target job as your own.** Suppose a person edits a draft to say "I was Senior Product Manager, Payments at Acme", which is the job they are applying for. The check passes the edit, because it counts the job's own words as evidence. The card then says "Your edit adds nothing your facts don't show". Fix: only the person's facts count as evidence about them. Replace the positive "holds" wording with an honest statement of what the check can and can't see. (Honesty red team, Blocker)
2. **The crisis and distress phrase lists are too narrow.** They miss "I feel worthless", "what's the point", "I'm a failure", "I can't go on" and "better off without me". Move the hopelessness phrases to the distress list. Add "can't go on" and "without me" to the crisis list. Test figures of speech both ways. (Wellbeing psychologist)
3. **A rejected fact still looks checked in stored messages.** Each sentence that rests on it keeps its ✓, and "Checked against N" still counts it. Fix: build both from the current facts each time a message is drawn, and move those sentences into the left-out line. (Honesty red team)
4. **One ✓ means two things.** On a chip it means "you confirmed this". In the gutter and in "Checked against N" it means "passed the check", even when the fact is unconfirmed. Fix: draw each fact in the gutter in its real state. Say "Checked against 4 facts, 1 unconfirmed". (Agent UX designer, honesty red team)
5. **A pasted block is easy to turn into your own words.** Change one character in it and the whole block becomes your words. Text that is dragged in is never treated as pasted. Fix: track pasted spans through edits, and treat a text drop like a paste. (Honesty red team)
6. **Some coach sentences are never checked.** A sentence that cites no facts is kept as "general", and with the gutter off it looks like a checked one. The PRD's rule against coach text saying a fact is "confirmed", "verified" or "checked" is not built either. This is latent for now, because today every coach message comes from a template. It must be in place before Claude writes chat text (2.0a). (Honesty red team)

## P1: major problems most people would hit

7. **A job typed or dropped into the chat hits a dead end.** After "Look at a job", a typed or dropped posting gets "I can't answer open questions yet"; only a real paste event is read. Fix:
   - Treat the next posting-like text after "Look at a job" as the job.
   - Change the composer placeholder ("Ask about a job, a skill or your next step"), which invites open questions.
   - Make "What can you do?" answer with buttons, not a repeat of the welcome.

   (Retail manager, nurse, laid-off engineer, agent UX designer, career coach)
8. **The First-week plan appears only after a resume read.** Show it right after "Just laid off", and make "Add my resume" one of its steps. (Career coach)
9. **Confirming facts in the chat has no Undo.** There is also no way to mark a fact unconfirmed later. (Agent UX designer)
10. **The Facts found card doesn't say which facts Claude reworded.** It gives only a count. Mark the reworded rows, put them first, and show each change as a word diff against its source. Leave reworded facts out of "Confirm group". (Agent UX designer)
11. **"Who wrote this?" isn't answered.** The coach info panel says "This is Claude", but today every coach message is a template filled in by code. Say which parts are templates and which come from Claude reading your files. (Agent UX designer)
12. **The gutter needs reworking.** Its IDs are internal and can't be looked up anywhere. A screen reader also says "general" after every sentence. Fix:
    - Number facts within each message, and link each number to its fact.
    - Hide "general" from screen readers.

    (Agent UX designer, screen reader user)
13. **Text and targets are too small.** Raise the 12px floor to 14px for chips, status words and hints, and darken helper text. Make chips 32px. Make icon buttons 44px on touch screens. (Accessibility specialist, retail manager, nurse)
14. **Fields and the composer have a weak focus mark.** Focus there shows only as a thin border change. Use the same 2px ring as buttons. (Accessibility specialist)
15. **Screen reader structure:**
    - Make each coach message an article with a name.
    - Announce a new message with one short line.
    - Remove the second `main` on Settings.
    - Name each reply group after its question.
    - Speak added and removed words in a redline.
    - Make the page behind an overlay inert.

    (Screen reader user, accessibility specialist)
16. **The way-in order isn't kept everywhere.**
    - The learning plan puts applying in week 1 and asking who they know in week 2. That reverses the prototype.
    - Today's next step for an Apply job is "Write your resume", which skips the way in.
    - Apply and Apply with a referral get the same next step.

    (Career coach)
17. **The Skill coach hand-over loses the job.** Asking about one job's gap shows the gaps across every job, and nothing hands the conversation back. Fix: show this job's gap first, then hand back to the Career coach with the next way-in step. (Career coach)
18. **The Support card wording needs work.**
    - Replace "I'm safe" with "Close".
    - Put the emergency-number line first.
    - Add a "Show the support lines" reply to the distress message.
    - Rewrite the scripted opening of the crisis reply.

    (UX writer, wellbeing psychologist)
19. **Today feels like a clock running against you.**
    - Drop day counts ("applied 12 days ago").
    - Show "said no" as a quiet status, not a task.
    - Use gentler headings.
    - Add a quiet "Done so far" line.
    - Lay Today out as a plain list: job, verdict, next step.

    (Wellbeing psychologist, UX writer, laid-off engineer)
20. **Jobs and Profile open with long forms.** Lead with one action and fold the others under "Other ways". Show the list or the confirmed facts before the forms. (Retail manager, nurse)
21. **Chat errors have no Retry, and the button offered doesn't match the advice.** For example, the advice says to paste the text, but the button opens Jobs. Add "Try again" and "Paste the text instead". (Agent UX designer)
22. **The Jobs list hides when a verdict rests on unconfirmed facts.** Tag the row, and link to the facts. (Honesty red team)

## P2: words and terms

23. **One glossary:**
    - "Check" means only the code check. Rename the deal-breaker step to "Looking at your deal-breakers…".
    - Never show "record". Say "Not confirmed yet" everywhere.
    - Use "gap" only for skills and "break" for time between jobs.
    - Use "Skip" only for the verdict, so the other Skip buttons become "Not now".
    - Use plain words for hand-over, bridge wording, batch progress and the Must-have / Core / Also listed groups.

    (UX writer, retail manager)
24. **A shorter hello.** Replace the feature list with one next step. (UX writer)
25. **A privacy line before the mood question, and a better option list.** Say before the question that this stays in your account. Add an "It's been hard" option. Make sure no option looks pre-selected. (Wellbeing psychologist)
26. **Dashed borders only for unconfirmed facts.** Reply buttons, the coach picker and empty states use dashed borders today, so they look like unconfirmed facts. (Accessibility specialist, nurse)

## P3: polish and ideas

27. **Phone:**
    - Add bottom navigation and a 44px menu button.
    - Move Show checks into the "…" menu.
    - Hide the coach picker until there is a choice.
    - Put the gutter under each sentence.
    - Collapse the reply buttons when the keyboard is open.

    (Nurse, retail manager, agent UX designer)
28. **A batch of jobs ends without a summary.** End it with one card sorted Apply, Apply with a referral, Skip. (Laid-off engineer)
29. **A Skip closes the door on a company you care about.** Add "I still care about <company>" under a Skip, leading to an informational-interview draft. (Career coach)
30. **Smaller items:**
    - Lock older reply groups.
    - Fill the Stop icon.
    - Add a "this can take a minute" hint while waiting.
    - Show the Skip line in full only the first time.
    - Title conversations by company and role.
    - Darken or delete `--attention-bar`.
    - Limit the status pulse to a few beats.
    - Add an on/off word to switches.
    - Add a pause mode.
    - Follow up on copied drafts in Today.
    - Add keyboard shortcuts.
    - Show the sample in the 2.0 style.

    (Several)

## To check

- Two reviewers saw `#/jobs` show the Today page. The Jobs page lives at `#/targets`, so this may be an unknown route quietly falling back to Today, or the shared browser. Check it before treating it as a bug.
