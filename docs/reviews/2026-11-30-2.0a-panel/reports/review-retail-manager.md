# Denise Carter (store manager, no degree, Still working and looking): review of CareerOS 2.0a dev build

## Verdict
I got most of the way to something useful. The "Apply, with a referral" answer and the "who do you know?" note are plain and I'd use them. But the 19-fact confirm list and the "sponsor" and "Yes, with adjustments" questions are where I'd start doubting myself, and I'd stop at the facts list unless my daughter sat with me. The one line about my employer reassured me, but it isn't enough, and the "patient details" warning made me think I'd opened the wrong app. I'd probably come back once, not tomorrow. I'd tell a friend "it's good once you're past the confirming part".

Caveat: the walkthrough uses Jordan Rivera, a product manager with an MBA. I read each screen as me looking at a stranger's data, and I say where I'm guessing what my own store resume would show.

## What works
1. **It says up front that my employer is not contacted.** The "Still working" reply reads "Nothing here ever contacts your employer." (21, `features/chat/copy.ts` line 149.) It's the first thing I worried about and it's answered before I ask.
2. **Plain next buttons.** After the country there are three big buttons: "Add my resume", "See a sample first", "Just ask a question" (21 screenshot). "See a sample first" lets me look without handing over my resume. I like that.
3. **"You don't need to say why."** Under "Anything you won't accept? (pay, location, hours)", with a "Not now" button (22). I didn't feel quizzed.
4. **The fit answer is in words, not a number.** "Apply, with a referral", the reason ("You have the product background, but nothing shows payments software...") and "Next step: Ask who you know at Acme for a referral" (24). I know what to do next.
5. **The note draft.** It's short, with a "your name" placeholder, ticks like "Asks only for a name", and Copy and Edit buttons (25 screenshot). "Someone gave me a name" and "Nobody yet" are things I'd say myself. Sending it one person at a time is real, store-level common sense.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Facts found | 19 facts, all "Needs your OK", each with Confirm, Edit, Reject, sometimes "Other spellings", plus "Confirm group" buttons. I wouldn't know whether I must press 19 times. Some "facts" are my own name, phone and email, and each is quoted as long chunks of the resume. I'd think I'd done something wrong. The text says "Confirm them now or later", but the screen looks like a to-do list. | 22 text capture: "19 facts, 19 waiting for you"; the fact "Product Manager, Growth" quotes four resume bullets. | Show jobs first with one "Looks right" button per job. Hide name and contact details from the list. Say "You don't have to do all of these now" right above the list. |
| 2 | Major | Words | "Claude read this, then code checked it" appears under almost every card. "Code" sounds like computer programming, and I'm not sure what "Claude" is yet. I'd skip it, but it makes me feel I'm missing something. | 22, 23, 24 ("Claude read this, then code checked it") | Say "Read by Claude. Checked against your resume." |
| 3 | Major | Welcome | The warning is "Leave out patient details, ID numbers and anything you'd not share with an employer." I don't have patients. It reads like it was written for a hospital, and it's on my store route. "Share with an employer" is also unclear: my current one or the next one? | 21 screenshot; `copy.ts` line 125 `UPLOAD_WARNING` | Retail-neutral wording: "Leave out your Social Security number, bank details and anything private." Say which employer. |
| 4 | Major | Employer worry | I was told it won't contact my employer, but nothing I saw covers the real risks. (a) My resume has a phone and email, and may be my work email. (b) The "who do you know?" note goes to people at another company, who may know my boss. (c) I didn't see "use your home computer and wifi" or "this won't show in your work account". I read only the screens in this pack and the strings I searched in `copy.ts`, so this may exist elsewhere. | 21, 22 ("Jordan Rivera ... jordan.rivera@example.com ..." fact), 25 | On the "Still working" route, add one short card: "Use a personal email. Your note goes only to people you choose. Nobody at your job can see this." Keep it plain. |
| 5 | Major | Job questions | "Will you need them to sponsor you?" and "Are you authorised to work in the US?" look like the same question, asked twice. "Sponsor" to me means a store event sponsor. The second question also spells it "authorised", while the quote uses "authorized". The answers sit in different spots on the page, so I wasn't sure which one was my answer. | 23 text and screenshot; 24 shows "You said: No" then "You said: Yes" | Ask one question in my words: "Do you need the company to arrange your work permit?" Use one spelling. |
| 6 | Major | Job questions | "Yes, with adjustments, counts as yes for this job only. You don't need to say what they are." I can't picture an adjustment. Does "Yes" go on forever for every job? ("carries over to other jobs that ask the same"). | 23 screenshot, small text and "What does this mean?" | Put a one-line example on the button: "Yes, if the pay is flexible". Say plainly "I'll ask again for the next job" if that's true. |
| 7 | Minor | Fit read | I'd have to scroll. The screenshot at 24 shows my answers, then a tiny strip of the next message. The "Apply, with a referral" result is below the fold, and I'd think nothing happened. (From the text capture and the cut-off screenshot, so some of this is inferred.) | 24 screenshot vs 24 text | Scroll to the answer after the last click, or say "Your fit read is below". |
| 8 | Minor | Words | "Deal-breakers, checked first", "Sponsorship" and "The nearest you have to one of their asks" are corporate-ish. "Their asks" made me stop and reread. "Informational chat" too. | 24, 25 | "The closest thing in your work to what they want". "A short chat to learn about the company." |
| 9 | Minor | Roles | "Roles your facts point to" are only titles from my own jobs, most recent first (22). For me that would be "Store Manager" again, not corporate. I'm assuming the retail word map (`honesty/wordmap.ts`) belongs to the "Changing fields" route and isn't used here. I didn't check. | 22; wordmap has `retail` field | If I'm "Still working" and aiming for corporate, say how to ask for a step up, not only my current title. |
| 10 | Minor | Welcome | After I press a choice, all earlier buttons go grey (disabled) and I can't change my mind. I'd worry I picked the wrong country. | 21 text: all `[disabled]` | Show "Change" next to the answer. |
| 11 | Idea | Credit | Nothing in these screens credits running a store (staff, schedules, budget). The only examples I saw are product and money results. A person without a degree might think "this isn't for me". Possibly this is the same issue as the retail word map above. | 22 sample facts | Show a store example in the sample, if one exists on this route. |

## Missing for someone like me
1. A simple "what to do now" line on the facts list: "Pick any one job and press Looks right. The rest can wait."
2. Clear privacy steps for searching while employed (see finding 4): personal email, nothing sent to my job, who sees the note.
3. A way to say "I don't have a degree" without it asking for school. I did see a degree fact in the sample, and I'd be nervous that skipping it would hurt me.
4. A plain explanation of the words "fit read", "confirm" and "facts" on the first screen.
5. Open issues: I checked the list. Nothing in it covers these exact things. #411 (notice period) is the nearest and is about something else. #410 (the repeated info button) matched what I saw: "About the Career coach" is on every message, which is noisy.

## Questions for the owner
1. On the "Still working" route, should the employer-privacy reassurance say more than one sentence (personal email, home computer)? I believe yes.
2. Should the facts list lead with jobs and hide name and phone as separate "facts"?
3. Should "fit read" and "deal-breaker" be renamed in plain words for the non-corporate reader, or are they now fixed because other screens use them?

## How I reviewed
- Read `docs/reviews/PROTOCOL.md`, the walkthrough `README.md`, text captures 21 to 25, and all five screenshots (21, 22, 23, 24, 25 .png).
- Searched `app/src/features/chat/copy.ts` for the employer lines and the upload warning, and skimmed `app/src/honesty/wordmap.ts`.
- Ran `gh issue list --state open`.
- Did not use the browser, did not read `my-trial/`.
- Paper only: I didn't try the Confirm, Edit, Reject or Copy buttons, the "What does this mean?" panels, or the Draft's full text above the part visible in screenshot 25. The screenshots show only one screen height, so the top of the facts list and the sponsorship buttons come from the text captures.
- The persona is fictional. The fixture data (Jordan Rivera) isn't my history; where I say "for me", it's an assumption.
