# ICU nurse moving to clinical informatics (Grace, phone after 12h shifts): review of CareerOS 0.1.4 (2.0 "Coaching room", phone width)

## Verdict
A 10-minute one-handed session mostly works. The text is big, the composer is a thumb-friendly size, and the drawer puts nav at the bottom. But navigation and every close or back control sit at the top of the screen, the Jobs and Profile pages are long forms before any content, and a pasted job gets a dead-end reply. I would open it again tomorrow. I would not yet send it to a coworker as the thing to use between shifts.

## What works
- The chat screen (#/c/new, 375 wide) is calm. Body text is about 16px with generous leading, bubbles are readable, and the composer and send button sit at the bottom in the thumb zone. The send button is about 44px.
- The drawer puts Today, Profile, Jobs, Feedback and Settings at the bottom, near the thumb. Rows are tall, and picking a page closes it.
- Settings is the best phone page I saw. It has one card per topic, a big segmented Theme control, and a plain "Delete all conversations" button (the one place I felt in control).
- The coach info sheet (the (i) icon) opens as a full-screen sheet with big text and an X. That matches shell.md ("a full sheet on a phone").
- The chips (Add my resume / Look at a job) are full-width friendly. Tapping "Look at a job" gave a clear next step: "Paste the job's link or the posting text here."

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Reach | Every way to get around or out is at the top: the hamburger (top-left, about 20px glyph), the canvas X (top-right), "Show checks" and the "..." menu in the header. One-handed, I would have to shift my grip every time. | Screenshots of #/c/new and the (i) sheet. The hamburger is at the top-left with no bottom bar. | Add a bottom tab bar (Chat, Jobs, Today, Profile), or a bottom-anchored close button on the sheet. Make the hamburger at least 44x44. |
| 2 | Major | Chat dead end | I pasted a job posting (a fictional informatics analyst role) and the chat replied "I can't answer open questions yet... later update". The pasted text was not recognised as a job. The reply even came in a conversation that already said "Paste the job's link or the posting text here". | Screenshot after tapping send. The same reply showed under a Staff Backend Engineer paste in the shared list. This is the guided stub, but on a phone it reads as broken. | Make "Look at a job" accept the next paste as a posting. If the AI is not wired, say that once ("Paste works on the Jobs page"), with a button to go there. |
| 3 | Major | Jobs page | Before anything useful, the page has a heading, a 4-line intro, a link field, a 3-line note, a disabled button, a paste box, another note, another disabled button, and a line telling me to paste into a conversation. The empty state ("No jobs yet") is pushed below the fold. | #/targets screenshot at 375x812. | Put one paste box first. Fold the link field and the "only works in the Claude desktop app" note behind a "Have a link?" toggle. Show the jobs list or empty state first. |
| 4 | Major | Profile page | Profile opens on a long Sources form with resume paste, link, and page text, with a 3-line helper under each. For a tired reader this is a wall. I never saw my licences or certifications, because they would be far below. | #/profile screenshot. The first screen holds only Sources. | Lead with "Add a resume file" and nothing else. Collapse the paste and link sections. Show confirmed facts (RN licence, BSN, certs) above the forms once they exist. |
| 5 | Minor | Chat chrome | "Show checks" is a toggle with a label that takes the right half of the header, on every conversation. It is an expert control, and the title wraps or truncates against it ("Staff Backend E..."). When a conversation has been started, a "..." menu squeezes in as well. | #/c/new header, and the header after the first message (title truncated). | Move "Show checks" into the "..." menu on phones. It already lives in Settings. |
| 6 | Minor | Drawer | Topic names are cut ("Staff Backend Engine..."). The "..." row action is a small 3-dot target next to the title. The drawer is about 85% wide and the scrim edge is a small tap target to close. | Drawer screenshot. Names are truncated and the dots are about 16px wide. | Give the "..." at least 44px of hit area, and allow two-line titles. |
| 7 | Minor | Composer | The chips stay stacked above the composer. On the first screen they are in two rows and take about 90px of height, so with the keyboard open there is little room left for the conversation. The dashed outline reads as "disabled" to me. | #/c/new screenshot. | Show the chips only before the keyboard opens. Use a solid outline. |
| 8 | Minor | Composer | The coach picker pill ("Career coach v") sits in the composer beside the attach icon. The attach icon is a bare paperclip with no label. When I am tired I would hit the picker by accident (it is the widest control). | Composer in screenshots. | Keep attach and send as the two obvious controls. Move the picker to the header, or make it smaller. |
| 9 | Minor | Stability | The viewport and route jumped under me three times (to /gallery, to /jobs, and to 1440x900). Other reviewers were sharing the browser, so I cannot say if this is the app. I did note that a half-typed message in the composer vanished when the page reloaded. | Tab context changes. Assumption: this is the shared browser, not a bug. | Keep the draft text in the composer through route changes and reloads. |
| 10 | Idea | Dark mode | I could not confirm dark mode at phone width. The dark colour scheme emulation did not change the app (it stayed light, with Theme = System). I did not check the dark screenshots in site/img. | Screenshot after setting colorScheme dark. | I need to test the Dark theme by setting it in Settings (the segmented control is easy to tap). Not done. |

## Missing for someone like me
1. A place that says "your RN licence, BSN and certification" up front, as facts I confirm in one tap each. Profile starts with forms instead.
2. The Epic super-user and training work shown as evidence for tech roles. I did not get far enough to see a fit read, because the job paste in chat went nowhere.
3. A one-tap "continue where I left off" on Today. Today is only an empty "Add a job" card on a new install, and I could not judge it with data.
4. Bottom-of-screen navigation (see finding 1).

## Questions for the owner
1. Is the hamburger-plus-drawer meant to stay the only phone navigation, or is a bottom bar in scope?
2. Should the chat accept a pasted job in the "Look at a job" flow in this release, or only on the Jobs page?
3. Is "Show checks" meant to be visible on phone chat headers at all?

## How I reviewed
I opened http://localhost:5188 in my own tab at 375x812 (a few moments at 320x700 and 1440x900 when the shared browser reset the size). I used the chat screen, the "Look at a job" chip and a pasted posting, the drawer, Jobs (#/targets), Profile, Settings, and the coach info sheet. I read docs/reviews/PROTOCOL.md and docs/specs/shell.md (the lines on the canvas and the drawer). I did not read docs/design/SYSTEM.md in full, the prototype, or my-trial/. Not seen: dark theme at phone width, a profile with facts, a fit read, a tailored resume, a job in the list, and the Today page with data, since I used no seed. The reply to the pasted job is the guided stub (no real Claude in dev), so I reviewed that on paper only. I reset the viewport to desktop at the end.
