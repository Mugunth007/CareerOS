# Samuel Osei (blind data analyst, NVDA and VoiceOver, keyboard only): review of CareerOS 0.1.4 (2.0a dev build)

## Verdict
I could finish the "Something else" route, the fit read, the draft and Settings alone, and I would try it again. The cards announce themselves by heading, and every button I met names its target. I found no Blocker on paper. I found four Majors, and two of them concern evidence and speaker identity, which matter to a tool whose promise is "the words it came from". The Word and PDF export code is built the right way. I have not heard either file, so I do not call them accessible yet.

## What works
- **Buttons name their target.** Fact rows read "Confirm Roadmapping", "Edit Roadmapping in Details" and "Reject Roadmapping" (72). Groups have a "Confirm group: <role>" button. I never have to guess which "Confirm" I am on.
- **Reply groups carry the question.** "Where are you searching? ..." is the group name, the chosen answer is `[pressed]`, and the rest are `[disabled]` (71). I can check my own answers later.
- **Job questions name both the question and the answer.** "Yes: Are you authorised to work in Canada?" (73), then "You said: Yes." and "Change your answer: ..." afterwards (74). I can undo a mistake without a mouse.
- **The Jobs table is a real table** (03). It has a caption, eight column headers, and a row header holding the job link. The filter group says "All [pressed]", "Apply (0)" and so on. A "Next step" cell reads in full. This is how a data person wants a table.
- **Support lines are plain text in a list** with a heading (93, Settings). The Settings page has one h1, h2 sections, an honest note ("both work the same" for replies) and a delete box that names exactly what it removes.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Conversation log | My own messages have no speaker. "Honestly I feel hopeless..." and "Draft a 'who do you know?' note" come out as bare text, while coach messages are `article "Career coach"`. In browse mode I cannot tell who spoke, and I cannot jump to my own messages by article. | 92, 93, 75: `- text: I don't want to be alive anymore` sits between two articles | Make user messages an `article` named "You", or add visually hidden "You said:". |
| 2 | Major | Facts found, "words it came from" | The source quote is plain text in the same list item as the fact and the "Needs your OK" badge. Nothing separates label, quote and state. The Product Manager, Growth quote is about 700 characters. It includes the Monetization role's bullets and the Acme dates, so the quote does not match the fact. I would hear a whole resume paragraph for each "Confirm". The quote is the evidence I am meant to check. | 72, "Product Manager, Growth at Northwind Labs" and "Associate Product Manager at Acme Analytics" items | Mark the quote with a visible and spoken "From your resume:" label, and trim it to the sentence the fact came from. Also a fidelity bug for the honesty promise. |
| 3 | Major | Facts found | 19 facts give 19 x 3 or 4 controls, about 70 tab stops. There is a "Confirm group" button, but no "Confirm all" or "skip to next card". My only shortcut is group by group. The group heading is h3 and the sub-groups h4, which helps. The "Jordan Rivera" fact is a contact line (email and phone) offered for confirmation like a skill. | 72 | Keep groups, and say the count after each Confirm. Offer the card's skip. Move the contact line out of the list of facts. |
| 4 | Major | Fit read | The verdict "Apply, with a referral" is a bare paragraph, not a heading. It arrives after three "Met" lines and the sponsorship region. By heading navigation I land on the job title, then "Deal-breakers", then "Sponsorship", and miss the answer. The tool's most important output has no landmark. | 74 and 75: `paragraph: Apply, with a referral` below two h4 regions | Make the verdict a heading (h4) right under the card title. |
| 5 | Minor | Heading levels | The page h1 jumps to card h3, then h4. No h2 exists in the conversation. Jobs has an h2 "Each job, to change its status, dates and tier" followed straight by another h2 "3 · Opportunistic", so the first reads as an empty section. The shortlist, the table and the list all repeat the same job link three times. | 72, 03 | Use h2 for cards, or document the levels. Fold the stray h2 into the list. |
| 6 | Minor | Draft | The draft reads "Hi first name," and "Thanks, your name" as ordinary words. Nothing tells me these are blanks to fill. I could copy and send it as it is. The "Copy" status is a `role="status"` paragraph that appears once (DraftCards.tsx, around line 451), which is good. Copy is held back until "each sentence is settled", and I cannot tell by sound which sentence is waiting. | 75, `copy.ts` line 734 | Say "fill in: first name" in the card, and name the unsettled sentence. |
| 7 | Minor | Distress card | The group name is cut off with a real ellipsis: `group "That sounds hard... If it…"`. I hear the sentence cut off. The button "Show the support lines" is fine. | 92 | Give the group a short name, "Support". |
| 8 | Minor | Settings | Every section is a region and also a group with the same name, so I would expect "Appearance region, Appearance group". "Backup file" sits as a third button after "Export backup" and "Restore backup", and I cannot tell what it does. "Delete everything" is disabled until I type DELETE, so I cannot tab to it and must learn that from the text. | 05 | Drop the double wrapper, and hide or relabel the file input ("Choose backup file"). |
| 9 | Minor | Where am I | The captured rail links show no current-page state. The code sets `aria-current="page"` (`ui/Rail.tsx` line 78), so I assume it works, but I could not confirm it from the captures. `document.title` is never set anywhere I searched, only `<title>CareerOS</title>` in `index.html`. Every tab title would read "CareerOS". | 03, 05; grep | Put the page or job in the title. Verify `aria-current` with a real reader. |
| 10 | Minor | Evidence buttons | The visible label is truncated ("Led the migration to usage-based pricin…"), but the name is full. The name has a doubled stop: "accounts.. Needs your OK". Disabled reply buttons stay in browse order. | 74 | Strip the doubled full stop. |
| 11 | Idea | Job questions | My route is Canada, and the Acme job is in the US. The first question, "Will you need them to sponsor you?", appears above the one about Canada. The order is odd but the wording is plain. | 73 | Ask the permit question first. |

The fixture people are a US product manager, not an analyst. I could not test an analyst's resume wording, so I tested structure only.

## Would a finished message be announced once?
- **On paper, yes.** The log is `role="log"` `aria-live="polite"` (`docs/specs/accessibility.md` line 13). `ChatScreen.tsx` line 482 sets it up. The spec says a finished read goes through the status line and the log, never the shared announcer too, and `chat.start.test.tsx` checks it. The status line announces only when its step changes.
- **A risk to check with a real reader.** The `R` key re-reads the last message through `announce()` (ChatScreen line 231). That is a deliberate repeat, so it is fine. But the page ends with two empty `status` elements plus the toast host, which is a `role="status"` live region. A copy toast and the card's own "Copied" status could say the same thing twice. I could not tell without running it.
- **Reading order:** the Facts found card, then role suggestions, then "What you want next" (two textboxes, with "Save answers" disabled until I type), then the job prompt. That is a sensible order, and "Not now" gives me a way out.

## Downloaded files (judged from `app/src/export/resumeDocx.ts` and `resumePdf.ts`, not opened)
- **Word:** Heading 1 for the name, Heading 2 for sections, Heading 3 for each role, with employer and dates as separate paragraphs. Experience lines are a real bullet list (`LevelFormat.BULLET`). The language is on the default run and in `dc:language`. There are no tables, text boxes, columns or images. Order follows the page. I expect this to read correctly in NVDA. Two things to check: Heading 3 for a job title is my preference, but the contact line is a plain paragraph with no label, and the title is only in the core properties.
- **PDF:** tagged with `MarkInfo /Marked true`, `/Lang`, `StructTreeRoot` with H1, H2, H3 and L, LI, LBody, bullet glyphs as artifacts, `Tabs /S` and a title. This is better than most job-site PDFs I get. Risks: standard Times fonts only, so names or text outside the font's characters return `unsupported-characters` (the drawer handles `!r.ok`, `DownloadDrawer.tsx` line 78, though I did not read what it says). Tag correctness needs a real check in Acrobat or NVDA.
- **Both files are paper-only.** The spec itself says they still need a real screen-reader user (`accessibility.md`, "Downloads").

## Missing for someone like me
1. Speaker labels on my own messages (Finding 1).
2. A heading for the verdict (Finding 4).
3. A "From your resume:" label, and tighter quotes (Finding 2).
4. A keyboard map (the spec lists it as "still to come", #215). I found the `L C N P M R` keys in `ChatScreen.tsx` but nothing in the captures tells me they exist, apart from the "Show keyboard shortcuts" button in Settings.
5. Page titles that change.
6. An analyst-shaped sample. A mismatch in the sample route is not a blocker.

## Questions for the owner
1. Is a real NVDA or VoiceOver pass on the Word and PDF files, as the spec demands, scheduled before 2.0a ships?
2. Should the verdict be a heading, even though it adds one more stop in the card?
3. Should contact details such as email and phone appear as "facts needing your OK", or be held back as profile fields?

## How I reviewed
- Read `docs/reviews/PROTOCOL.md` in full, then the walkthrough captures 71 to 75, 91 to 93, 03 and 05, and the 72 facts card (about 70 controls).
- Read `docs/specs/accessibility.md`, `app/src/export/resumeDocx.ts` and `resumePdf.ts`, `ui/Announcer.tsx`, and parts of `ChatScreen.tsx`, `DraftCards.tsx` and `DownloadDrawer.tsx`.
- Did not read `my-trial/`. Did not run the app, the browser or a screen reader.
- **Blind spot:** I read trees, not pixels, so contrast, focus rings, the 375px layout and screenshot content are unjudged. The 96 phone capture and the PNGs I did not open.
- **On paper only:** announcement timing, focus after Copy and Close, focus after route change, `aria-current`, and both downloaded files. Everything here is a reading of captures and code.
