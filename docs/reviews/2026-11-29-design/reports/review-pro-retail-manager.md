# Denise Carter (store manager, moving to corporate): design review of CareerOS 0.1.4 (2.0 "Coaching room")

## Verdict
It looks calm and nothing shouts at me, and the chat-style start is friendly. But I'd get stuck within five minutes. I paste a job and the coach says "I can't answer open questions yet", and the words "facts", "checks" and "deal-breakers" aren't explained. I'd probably decide it was me and close it. I wouldn't tell a friend about it yet.

## What works
- The first screen has a clear greeting and three buttons: "Add my resume", "Look at a job", "What can you do?". I know what to click. (screenshot at #/c/new)
- Today with an empty list shows one big dark "Add a job" button, plain and unmissable.
- Sidebar words are plain: Today, Profile, Jobs, Feedback, Settings.
- Settings: "Type DELETE to confirm" with the Delete button greyed out until then. Backup comes first, and the text says to export one first. That makes me feel safe.
- Support lines for hard moments are kind.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker | Add a job in chat | I clicked "Look at a job" and it said "Paste the job's link or the posting text here." I pasted a posting and got "I can't answer open questions yet... arrives in a later update." That reads like I did something wrong. The new chat also started a different conversation ("Getting started") with questions about whether I was laid off, so I lost track of where my paste went. | Chat after pasting. Sidebar now shows two topics, "Getting started" and "Look at a job". | Make the pasted posting be read, or say "Pasting a job works on the Jobs page. Go there" with a button. Never show "can't answer" after being told to paste. |
| 2 | Major | Jargon: facts / checks | "Show checks" (top right and in Settings), "Facts you haven't confirmed are marked", "Coaches can only say what these show". I don't know what a check is or what a fact is. Is it my resume lines? "Show checks" sounds like a bank. | Chat header toggle; Profile and Settings text: "each sentence shows the facts it rests on". | Use "Show where this came from" and "things from your resume". Explain once, with an example from a store job. |
| 3 | Major | Text size / readability | Body and helper text is very small and pale grey, and the layout leaves a huge empty gap. Helper lines like "Reading links works when CareerOS is open in a chat in the Claude desktop app..." are hard to read. The chat column is narrow, with a lot of empty space either side. | Every screenshot. Helper text looks about 8 to 9px at 800 wide. | Raise body text to about 16px and helper text to at least 14px with darker grey. Check at 100% zoom on a regular laptop. |
| 4 | Major | Profile page is a wall | The first thing is a long list of boxes: upload, paste resume, link, paste page text, "Add by hand", each with a button. I don't know which to pick. Below that is "Nothing here yet". Page is far longer than the screen. | Profile page screenshot. | Show one choice first ("Add my resume"), and fold the others under "Other ways". Put "Add by hand" last. |
| 5 | Major | Confusing words on Profile | "deal-breakers", "Work authorisation" (UK spelling, and I'd think of papers), "Counted by code, never asked", "Read pasted text", "Read link". "Counted by code" is meaningless to me. "Change your answer" shows up when no answer exists. | Profile "Your answers" section. | "Things you won't accept". "Are you allowed to work in the US?". Drop "by code". Hide "Change your answer" until there is an answer. |
| 6 | Major | Fear of losing things | I can't tell what happens when I click "Read pasted text" or "Add a resume file". Does it change my resume? Does it send it somewhere? The Jobs page says "Nothing is read until you choose" but the Profile page doesn't say it. The "..." menu on each conversation doesn't say it deletes. | Profile buttons; sidebar "..." next to each topic. | Under each button, one line saying what happens next and that nothing is saved without OK. Label the "..." menu items. |
| 7 | Minor | Disabled buttons | "Read job link", "Read pasted posting" and "Read pasted text" are pale grey and look broken or already used. I wouldn't know they wake up when I type. | Jobs page screenshot. | Show them in colour with a short note "Paste something first", or hide until there is text. |
| 8 | Minor | Navigation feel | Going to Jobs showed "Today" lit up too, and the page I got was different from the address I typed (#/jobs showed Today). It's hard to know where I am. The page title is the only clue. | Screenshots after navigating to #/jobs, and Jobs/Settings clicks. | Highlight only the current page. Add a clear page title at the top of each page. |
| 9 | Minor | Message box | The chat box says "Ask about a job, a skill or your next step" and small grey text "Enter to send. Shift+Enter for a new line. @ for a coach". "@ for a coach" and "Career coach" dropdown with a tiny arrow confuse me. I don't know what to type, and asking a question just fails. | Bottom of chat. | Show sample things to type ("Paste a job here"), and hide the coach picker until there is more than one coach. |
| 10 | Minor | Wording of the Jobs promise | "Each job gets a tier, a reason, one next step and a status." What is a tier? "Claude reads what each posting asks for" makes me wonder about Claude. I haven't been told who Claude is. | Jobs page intro and empty state. | "Each job gets a label: Apply, Apply with a referral, or Skip. Plus why." Say once, in plain words, what Claude is. |

## Missing for someone like me
1. A first screen that says in two lines what this is for and what to do first (my paste into chat didn't work).
2. A plain-word explanation of "facts" and "checks" with a store-management example (for instance "ran a $X budget").
3. A sign of progress ("Step 1 of 3: add your resume").
4. Credit for no degree: I'd look for a place that says experience counts. Assumption: not seen in anything I opened.
5. Reassurance that I can't break anything, near every button that changes things.

## Questions for the owner
1. Should pasting a job into chat work in this version, or should the chat send people to the Jobs page?
2. Is "facts" and "checks" the language you want in front of new users, or can it be swapped for plainer words?
3. Is a larger default text size acceptable for this audience?

## How I reviewed
Ran the built app at http://localhost:5188 in my own tab: new conversation, the "Look at a job" button, pasted a made-up job posting, Today, Jobs, Profile and Settings. I read screenshots and the page text. I did not try uploading a file, did not use the Export/Delete buttons, and did not read the prototype, SYSTEM.md, specs or my-trial. Findings 6 and 9 about what a button does are partly my reading of the labels (assumption). The tiny text size is from screenshots at 800px wide; the real browser size may differ.
