# Samuel Osei, blind data analyst: paper review of the CareerOS 2.0 PRD

Caveat: this is a paper review. I read the PRD, the two decision files and the prototype's markup. I did not use the prototype with a screen reader. I can't judge anything purely visual, such as chip styling (solid or dashed) or the three-column layout.

## 1. My situation and week one
I'm a data analyst in London, blind since birth, aiming for senior. I use NVDA on Windows and VoiceOver on a Mac, keyboard only. I've abandoned many job sites because their forms were unusable.

In week one I need five things:
- Get my resume in.
- Read a few jobs and get an honest fit read.
- Get a tailored Word file that is tagged and reads in the right order.
- Do all of it without sighted help.
- Keep my data in my own account.

**The US-first beachhead worries me.** The PRD says "laid-off or transitioning tech professionals in the US" (section 3). I'm in London. Deal-breakers include "work authorisation", "988" is the first crisis line, and the sample person is in Austin. The design decisions do add UK and Ireland Samaritans and a "Where are you searching?" question (decision 5), which helps. I can't tell whether UK CV norms are covered. "Later: international coaches and CV norms" suggests not.

## 2. Features

| Feature | Rating | Release and timing | Why |
|---|---|---|---|
| Chat with the Career coach | Nice to have | 2.0a/2.0b. Decision 1 puts Claude-written chat in 2.0b, behind the Phase 0 spike. | I move fast with a screen reader. A chat is a long linear log, which is slower than a table for scanning. The Jobs table is the thing I'd use daily (decision 12). |
| Claim check and "Checked against N facts" line | Must have | Chat, 2.0b. The line exists in the guided engine in 2.0a. | This is why I'd trust it. Hearing "Checked against 4 of your facts, 1 unconfirmed" once per message is right. |
| Fact chips on every sentence | Nice to have | 2.0b | Read aloud this clutters. Decision 3 (off by default, summary line instead) fixes it. |
| Facts found card with confirm, reject and edit | Must have | 2.0a | I need to see the quote each fact came from. Grouped Confirm works if each group is a heading. |
| Resume attach and drop | Must have | 2.0b composer | "Drop on the conversation" is mouse-only. I need an Attach button, and the prototype has one (`aria-label="Attach a file"`). |
| Job read and fit read with deal-breakers first | Must have | 2.0a/2.0b | A plain Apply or Skip with a reason is what I want. Years as a gap, not a hard Skip (design decision 1), is right. |
| Question for you card (Yes, No, With sponsorship) | Must have | 2.0b | It is a short, answerable question. Decision 9 adds "Yes, with adjustments". I'd choose that, and I'm glad the coach never asks what the adjustment is. |
| Batch reading of links | Nice to have | 2.0a | Useful once I have a pile of postings. |
| Tailored resume, Word and PDF | Must have | 2.0a | The PRD never says the downloaded files are tagged. See section 4. |
| LinkedIn edits | Nice to have | 2.0a | Copy and Open need to be real buttons. |
| Skill coach, gaps across jobs, learning plans | Nice to have | 2.0b | I'm a data analyst, so I'd use gaps across jobs. The "meanwhile" search step suits me. |
| Hand-over card (Switch or Stay) | Wouldn't use | 2.0b | A second coach for one extra topic adds a stop. I'd rather ask one coach. |
| Contacts and draft messages | Nice to have | 2.0b | Drafting a "who do you know?" note is useful. Contacts are manual, which is honest. |
| Recruiter flags, LinkedIn findability | Nice to have | 2.0b | Code finds the gaps and I write the explanation. Good. |
| Stories, screen prep, pitch | Must have, but late | 2.1 (decision 2 moves them from 2.0b) | Interviews are my next hurdle after the application. I'd wait. |
| Mock interviews | Nice to have | 2.1 | Fine to wait. |
| Wellbeing card with crisis lines | Would put me off if done badly | 2.0b | Fixed text is right. A "this market is killing me" phrase must not trigger it. The card must not trap focus. |
| First-week plan | Wouldn't use | 2.0b | I'm not laid off. I'm glad I can skip the welcome question. |
| Canvas on the right | Would put me off | 2.0b | I'm unsure it will work for me. Opening a panel can drop my place in the log, and focus management on close is a stated promise (6.1) I'd have to test. |
| Today, with "Done so far" | Nice to have | 2.0b | Counts only, no streak. Fine. |
| Backup, restore, delete conversation | Must have | 2.0a (backup), 2.0b (conversations) | I won't trust it without a way out. Undo for 10 seconds is too short for a keyboard-and-speech user (see section 6). |
| Offers and pay | Nice to have | 2.2, with a simple comparison in 2.1 | Not yet relevant. |

## 3. First session and a typical day

**First run (6.2).** The welcome question "Just laid off / Been searching a while / Changing fields" is skippable, so I'd skip it. Then "Add my resume / See a sample first / Just ask a question". I'd attach my resume. The status line says "Reading your resume…". The prototype has `role="status"` and `aria-live="polite"`, which I'd expect to announce politely. The Facts found card follows.

**Where I'd get stuck.**
- **Hearing the claim check.** Section 6.4 says "Sentences appear as each one passes... screen readers hear each passing sentence once." Streamed, checked sentences arriving one by one into a log mean NVDA reads fragments while I'm still reading the previous one. I need a way to hear the whole finished message once. I don't want a stream of live announcements. This is my main worry about the chat.
- **The failed-sentence line.** "I left out a sentence that wasn't backed by your facts" (6.4). I'd find that unsettling in the middle of a fit read. It is honest, but I'd want to know whether the missing sentence mattered.
- **Focus.** Section 12 says "Focus stays in the composer after Send, and moves to a card only when the person asks." So after "Read this job" I have to find the Fit read card. I need a documented key to jump to the latest card, and a heading per card. The prototype has `<h3>` card headings, which is good. It has no `tabindex` handling that I could find.
- **Decision 2.** Choosing "Look at a job" so the next paste is read at once suits me. It saves a stop.

**A typical day.** I'd open Jobs, not chat (decision 12), read the tiers, open a fit read and tailor a resume. That is the part I'd rely on, and it ships in 2.0a. The chat adds little until Claude writes the text. Decision 4 says that until the runtime ships, the footer says "Written by CareerOS from your facts". I like that. It tells me who is speaking.

## 4. Missing, and what I'd cut

**Missing.**
- **Tagged documents.** Section 12's accessibility list covers the chat only. It says nothing about the downloaded Word and PDF. Tagging, heading order, reading order, language set and no layout tables belong in the PRD. That file is what a recruiter's screen reader or ATS reads.
- **A keyboard map.** The PRD mentions Send, Stop, Undo and Switch. It has no shortcut for the next or previous card, or the latest message.
- **UK support.** Spelling, CV format and UK deal-breakers such as right to work. See section 1.
- **Disclosure guidance.** Nothing on whether and how to mention a disability or adjustments to a recruiter. "Yes, with adjustments" without follow-up is the right default. Coaches may help me decide what to say, but I'm not asking for advice on my condition.
- **A way to hear a Skip verdict without the canned line.** The fixed line "It isn't a verdict on you" would be read on every Skip. That gets repetitive and a little patronising to me. I'd want it once, not every time.

**Cut.**
- Hand-overs. One coach is enough.
- The second coach's separate identity in 2.0.
- The classifier second opinion shown as a failed-sentence line. Keep the check and drop the narration.

## 5. Trust

**What makes me trust it.**
- The facts rest on quoted words, and nothing counts until I confirm it (promise 1).
- A wrong sentence is dropped, and the PRD is honest about its limits (9.2, "known limits").
- "Contacts are never read from LinkedIn" and "no CareerOS server".
- Deal-breaker answers never go to Claude (decision 3).
- "Written by CareerOS" versus "Claude read this" labelling.

**What makes me distrust it.**
- The check mark is a claim I can't verify myself.
- Chat text I can't scroll back through quickly, if sentences disappear.
- A coach with a human voice. The PRD uses role names and an info panel, which is right.
- Undo that vanishes after 10 seconds (4, principle 4). On a keyboard I'd miss the window while the screen reader is still talking.

## 6. Top 5 improvements

1. **Tag and test the downloads (section 12, Accessibility).** Require a tagged Word and PDF with a heading structure, correct reading order and a set language. A real screen-reader user must confirm it, which the owner's accessibility gate (decision 7) already requires for the app. Extend it to the files.
2. **Announce a finished message once, not a stream (6.4, 11.3, 12).** Buffer the sentences and announce them when the message completes, with a status line only for the step. Provide a single "read last message" key.
3. **A keyboard map and focus rules (6.1, 6.3, 12).** Add shortcuts to jump between cards, to the latest card and to the composer. Closing the canvas returns focus, as stated. Opening it must not lose my place in the log.
4. **Make Undo last until I leave the page (principle 4, 5.4).** Ten seconds is too short with a screen reader. Keep the Undo control in the card's own button group until I act again.
5. **Say what a UK user gets (3, 7, 14).** State which parts work for someone in the UK, such as right to work and CV format, and say plainly what doesn't yet. Show the skip line once, not on every Skip (5.5, 16).

**Would I come back tomorrow?** Yes for the Jobs table, the fit read and the tailored resume in 2.0a, if the files are tagged. For the chat, I'd wait for a screen-reader pass before I rely on it. I'd tell a friend in the same spot to try it after 2.0a.

No files changed. Nothing in `my-trial/` was read.
