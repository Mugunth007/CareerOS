# Accessibility: the announcement contract

What a screen reader hears, and when. PRD 2.1 §12.1 and D7: no phase ships with an open accessibility blocker, and a real screen-reader user confirms each phase. This file is the contract the chat and the shell keep. Design 08 (#196) set it up.

## Landmarks

- **One `main` per page.** The shell's main area is a plain `div` on pages that bring their own `<main>` (Today, Jobs, a job, Profile, Settings, Feedback, Permissions, the sample). It is the `main` itself on the chat, Getting started and the gallery. `Shell.test.tsx` checks it.
- **The rail** is a `complementary` region named "Conversations and pages". In the phone drawer it is a modal dialog.
- **Details** (the canvas) is a `complementary` region beside a wide page. Below 1200px it is a modal dialog, and the rail and the main area behind it are `inert`, so neither Tab nor a screen reader's virtual cursor can leave it.

## The conversation

- **The log.** The conversation is `role="log"` with `aria-live="polite"`, named "Conversation". A new message is announced once, when it is added whole. A large card is announced by its heading, not its body: the Facts found card's groups and facts sit in an `aria-live="off"` part, so its arrival reads the coach's sentence and "N facts, N waiting for you", and the facts are read as the person moves through them (#423). To confirm with VoiceOver and NVDA in the real screen-reader pass (#318).
- **Claude-written replies, heard two ways (2.0b, #345).** Settings > Typing and listening > "Hear replies". Only checked sentences are ever on screen; unchecked text is never shown or said. **Complete** (the default): checked sentences appear as they pass, the log is `aria-busy` while the turn runs, and the whole message is said once, when the turn ends. **As it arrives**: a checked sentence that rests on no fact is said once as it appears, through the app's announcer (a separate polite live region); one that cites a fact, or is about the person with no marker, is held until the second opinion has read it, and only the ones it keeps are said, in order, so a sentence it takes back is never heard (#448). The log is `aria-live="off"` from the moment the reply starts until the finished message is stored and named (#449), so it isn't said a second time, and the log speaks again once a newer message follows. A reply that falls back says only the fallback, once. A sentence quieter mode hides is never said. In both modes the draft as it streams sits in a part of the log marked `aria-live="off"`, so a reader that ignores `aria-busy` still doesn't read it sentence by sentence. A left-out sentence is said only as the left-out line, once, never its words. In a distress reply the fixed acknowledgement is stored, shown and said before Claude is asked, in both modes, then each comfort sentence once, in the same message (#449). Stop says "Stopped." once. The status line ("Writing…", "Looking at your jobs…") is said only when its step changes. Alt+R (hear the latest message again) says the latest reply's checked sentences, joined with spaces, without its tags' text or markdown marks; Alt+L puts focus on the latest message itself, never a card heading inside it (#463). `chat.hear.test.tsx` holds both modes with a scripted stream. To confirm with NVDA and VoiceOver inside the artifact frame in the screen-reader pass (#318).
- **Messages.** Each coach message is an `article` named by its coach ("Career coach"), and each of the person's messages is an `article` named "You", so a screen reader can move from message to message and hear who spoke (#438). A fit read's verdict is a heading (level 4) under the card's title.
- **The status line.** It is drawn in the log but is not a live region itself: its words are said by the app's one announcer (a permanent, initially empty `role="status"` outside the log), politely, and only when its step changes ("Reading your resume…", "Reading job 2 of 4…"). The pulsing dot isn't announced. A draft's "Copied" line is said the same way (#439).
- **Copy waits with `aria-disabled`.** A draft's Copy stays in the tab order while it waits, with its reason readable through `aria-describedby` (#439).
- **Cards** arrive inside a message and are reached by their heading. Every card has one.
- **Reply groups** are named after the question they answer, which is the last sentence the coach said before them. A screen reader hears "How are things right now?", not "Replies". A picked group stays readable and is marked `aria-pressed`.
- **The Show checks gutter** is hidden (`display: none`) when off. When on, each fact number is a button named for its fact and state. The word "general" is `aria-hidden`.
- **Redlines** say their changes in words: "[added: the]", "[removed: a]". `<ins>` and `<del>` styling isn't read aloud.
- **Scrolling.** The log follows the newest message only while the person is at the bottom. Once they scroll up to read, it stays where they are, until they send a message.
- **Focus and announcements when a control goes away (#463).** Stop puts focus back in the message box. "Show the rest" moves focus to the first card it showed. Turning quieter mode on or off, taking a break and picking up again each say what changed ("Quieter mode is on.", "You're taking a break. Pick up again whenever you like.", "Welcome back. Suggestions are on again."), and focus stays in the same place (the first button of the break controls in Settings, the page heading on Today). The diagnostics preview says "Preview" as it opens and moves focus into it; its group is named after the button that opened it ("Copy diagnostics" or "Copy the reply summary").
- **The announcer.** Messages said in one burst, such as held sentences released together, are joined into one, so none is dropped. Markdown marks and list bullets are never said.
- **No double announcement.** A step is said once, by the announcer; a finished read is said once, by the log. `chat.start.test.tsx` checks it.

## Downloads (#217)

- **Word:** real Heading 1 to 3 paragraphs, a real bullet list, reading order as on screen, the language set on every run and in the core properties, and no tables, text boxes or columns.
- **PDF:** tagged. The catalog says `MarkInfo /Marked true`, sets `/Lang` and asks viewers to show the title. The structure tree is Document, then H1 (the name), P (contact), H2 for each section, H3 for each role with P for its employer and dates, and bullets as L, LI and LBody, in the order they are read. Bullet glyphs are artifacts. Each page has `StructParents` and `Tabs /S`.
- Both files still need a real screen-reader user to confirm them before release (PRD 12.1).

## The axe check (#269)

`app/e2e/accessibility.spec.ts` runs axe (`@axe-core/playwright`, through `expectAccessible` in `app/e2e/axe.ts`) with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa`, as part of `npm run e2e`. With the seeded answers it checks:

- Getting started (`#/start`) before anything is chosen.
- The conversation with a coach message and the Facts found card, after the resume is read.
- Details open on a fact from that card (a side panel at desktop width, a dialog at phone width).
- Today, Jobs, the Acme job with its fit read, Profile and Settings.

Each screen is checked at 1280 by 800 and at 375 by 812. Today and the conversation are checked in the light and the dark theme, with motion reduced so colours have finished changing. A failure lists each rule's id, impact, the elements it found, why, and its help link. No rule is turned off. A rule turned off on a screen must name the open issue that tracks it.

## Still to come

- **Hear replies as they arrive, or when complete.** This setting matters once Claude streams text (2.0b). Until then every message arrives whole.
- **The keyboard map** (Design 27, #215) is a separate issue.
