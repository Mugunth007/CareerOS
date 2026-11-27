# Screen-reader user (Samuel Osei, NVDA and VoiceOver, keyboard only): review of CareerOS 0.1.1

## Verdict
I could finish most of the journey alone and I would try it again tomorrow. The bones are better than any job site I have used: skip link, h1 focus on every route change, labelled drawer with a focus trap, real lists and ordered stepper, and the words behind every fact. But the file I would send to an employer, the PDF, is untagged with no language, and several moments where Claude is working or something moved are silent or unreliable for me. I would recommend it to a friend once those are fixed.

## What works
1. New screen starts at its heading. Shell.tsx polls for the h1, sets tabIndex -1 and focuses it. A skip link moves focus to the h1 too (Shell.tsx).
2. Drawer: role=dialog, aria-modal, aria-labelledby, Escape, Tab trap, focus returns to the opener (ui/Drawer.tsx).
3. Resume lines have names that say what they act on: "Move up: Led the..." (LineEditor.tsx:176-201). An unconfirmed line carries sr-only text "Rests on a fact you haven't confirmed." (LineEditor.tsx:165), so the yellow bar is not the only signal.
4. Stepper is an ol with aria-current="step" and "(done)" text. Hints are tied with aria-describedby (Field.tsx). Errors use role=alert (DownloadDrawer, LineEditor).
5. Verdict is in words (Apply / Apply, with a referral / Skip this one, fit/copy.ts), never a score. Easy to read in speech. Restore/delete progress lock stops me leaving Settings mid-write (Shell.tsx).

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | PDF resume | The PDF is built with pdf-lib: text, but no structure tree, no tagged headings or bullet list, and no document language. Title is set, language is not. Spec says "the same structure as text" which is true of the Word file only. A PDF reader or an employer's accessibility check will read it as flat text. The standard-Times-only limit also blocks any name with accents (NO_PDF_NAME). | export/resumePdf.ts:44 (setTitle only); spec resume.md "PDF" | Say plainly in the download dialog that Word is the accessible file and the PDF is not tagged. Longer term, tag the PDF or make Word the default button. Add a test for language and title. |
| 2 | Major | Word resume | Word has real Heading 1/2/3 styles and a real bullet list, good. But no document language is set, so NVDA/Narrator may read it in the wrong voice or spell-check wrongly (I read en-GB). Name is H1? The heading() ids exist but I could not confirm the name uses Heading1 from the code I read. | export/resumeDocx.ts:42-60 | Set language (en-GB/en-US) on the document and run a check that the name is Heading 1, sections Heading 2, positions Heading 3. |
| 3 | Major | Claude progress | "Writing...", "Reading..." are a role=status span that is only mounted when busy. Many screen readers do not announce a live region that appears already holding text. I press "Write resume", hear nothing, and then wait an unknown time (spec says Claude can take a minute). The button is also disabled, so focus may be lost from it. No "done" announcement; the result just appears below. | ResumePanel.tsx:101,122; FitPanel.tsx:106; TargetScreen.tsx:90,116; AddTarget.tsx:69 | Keep one always-mounted polite region per panel and write into it: "Writing your resume...", then "Resume written. 9 lines, 2 need confirming." Use aria-disabled instead of disabled for the button, or move focus to the result heading on finish. |
| 4 | Major | Resume editing | Move up/down and Remove lose focus: the line's button re-renders in a new place or vanishes, and the move is not announced. Known in issue 12. For a 20-line resume this means re-finding my place from the top each time. | issue #12 ("Focus is lost after Move or Remove; Move isn't announced"); LineEditor.tsx:185-201 | After Move, keep focus on the same button and announce "Moved up, line 3 of 8". After Remove, focus the next line or the section heading and announce it. |
| 5 | Major | Settings progress | Restore/delete progress is one role=status paragraph whose text changes for every record ("Restoring... 40 of 212"). NVDA will chatter on every update or drop most of them. | SettingsScreen.tsx:176; settings/copy.ts:24 | Announce at the start, every 25% and on finish; keep the visible number but put aria-live=off on it, with a separate quiet live region. |
| 6 | Minor | Toast | Toasts vanish after a fixed 4 seconds. If I am mid-sentence in speech, I miss it. "Copied" in LinkedIn edits is also not reliably announced (copy button name changes via aria-label, which most readers do not re-read). | ui/Toast.tsx:28; EditsPanel.tsx:157; issue #12 | Longer or no auto-dismiss for anything I must act on; keep the status region mounted (it is) and use it for "Copied". |
| 7 | Minor | Menu | Menu trigger does not open on ArrowDown; Tab inside the menu closes it without moving on; MenuLabel has no role. Role=menu on app menus is usually wrong for NVDA users because it forces focus mode. | ui/Menu.tsx:42-48; issue #12 | Add ArrowDown/Enter open. Consider a disclosure button with a plain list instead of role=menu. |
| 8 | Minor | Focus outline | h1 focus outline is removed, so a low-vision friend or a sighted helper cannot see where focus went. | issue #12 | Show a quiet outline on h1:focus-visible. |
| 9 | Minor | Entry rows | Entry with expandable body uses a button with aria-expanded wrapping the title, tags and meta. Name will read as one long run ("Senior analyst, Acme, Apply, Applied, ..."). For the jobs list I want the verdict and status clearly separated. | ui/Entry.tsx:70-78 | Give the button a short aria-label or put the verdict into a visually hidden "Verdict:" prefix. Keep the link-plus-chevron pattern (Entry.tsx:50-65) for jobs. |
| 10 | Minor | Hover-only controls | Edit/Move/Remove show on pointer hover or focus-within. Good for me, but it means a screen-reader virtual cursor (browse mode) may still find them. Assumption: they are hidden with opacity, not display:none. I did not run it. | resume.md "Editing"; resume.css not read | Confirm they are reachable in browse mode and not display:none. |
| 11 | Idea | Reading the source | "Words it came from" is inside a ul aria-label "This line rests on". Good, but there is no way to jump from a fact to its source text, or hear the quote in one pass. | LineEditor.tsx:36 | Put the quote first in the record's accessible name. |

## Missing for someone like me
1. A resume file I can trust to pass an accessibility check: tagged PDF, language set, heading structure confirmed.
2. A clear "done" announcement after every Claude step, and a count I can hear ("3 of 5 steps").
3. Focus kept in place after Move, Remove, Confirm and Copy.
4. A text-only way to review the whole resume in reading order before downloading, with the unconfirmed lines listed once.
5. A page of keyboard shortcuts and how each screen is built ("headings, then list of jobs").
6. Proof of what I believe: PRIVACY.md and the three promises read well, but nothing I can verify without sighted help (no accessibility statement, no stated test with NVDA/VoiceOver). I believe the honesty promise more than the privacy one because the spec shows checks.

## Questions for the owner
1. Is the PDF meant to be an accessible deliverable? If not, say so in the app and make Word the primary download.
2. Will you commit to a real NVDA and VoiceOver test before the directory submission (issue 5)?
3. Should the app set document language from the person's locale or ask once?

## How I reviewed
Paper review only, as agreed for this run: I did not start the app, use the built-in browser, or run npm test, e2e or build, so I could not hear anything and I did not read the accessibility tree from a running page. I read README, PROTOCOL, specs (firstrun, resume, settings, design-system), copy.ts for fit and settings, the ui/ components (Drawer, Menu, Toast, Banner, Stepper, Field, Check, Entry, Switch), Shell.tsx, role/aria usage across features, the Word and PDF export code, and open issue 12. Anything about how speech actually sounds (announcement timing, NVDA mode switches, VoiceOver rotor) is an assumption from the markup. I did not read screenshots or the owner's trial folder.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority (Now / Next / Later) | Rough effort (S / M / L) | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Document language, structure check and an honest accessibility note on Word/PDF downloads | PDF is flat text with no language (resumePdf.ts:44); Word has no language (resumeDocx.ts:53) | Screen-reader users, employers' ATS, everyone | Now | S | Yes |
| 2 | Always-mounted live region with start and done messages for every Claude step | Status spans mount only when busy (ResumePanel.tsx:101, FitPanel.tsx:106) | Screen-reader users, anyone with slow Claude | Now | S | Yes |
| 3 | Keep and announce focus after Move, Remove, Confirm, Copy | Open in issue 12 | Keyboard and screen-reader users | Now | S | Yes (issue 12) |
| 4 | Tagged PDF output (or Word-first download) | pdf-lib has no tagging; standard Times only blocks accented names | Screen-reader users, non-ASCII names | Next | L | Yes |
| 5 | Read-through view: whole resume in reading order with unconfirmed lines listed first | Count only ("N lines rest on facts you haven't confirmed") without a list; checking 20 lines by Tab is slow | Screen-reader users, careful checkers | Next | M | Yes |
| 6 | Calmer progress announcements for restore and delete | One status line updates per record (SettingsScreen.tsx:176) | Screen-reader users | Next | S | Yes |
| 7 | Reject undo | Postponed in issue 8; misfires are costly by keyboard | Everyone | Next | M | Yes (issue 8) |
| 8 | Keyboard help page and an accessibility statement with the tests done | No stated NVDA/VoiceOver testing; trust gap | Blind and low-vision users | Next | S | Yes |
| 9 | Mock interview with spoken-friendly text flow | Not yet (issue 7); a senior-analyst move needs practice, but only if it is keyboard-first and non-scoring | Career movers | Later | L | Yes if no score (issue 7) |
| 10 | LinkedIn write-back | Copying edits by hand into LinkedIn is the least accessible step (issue 6) | Everyone | Later | L | Needs thought on the read-only and terms promise (issue 6) |
