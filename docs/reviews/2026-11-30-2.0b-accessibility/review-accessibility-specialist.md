# Accessibility paper pass, 2.0b dev build: Kiran Shah

Paper review of #350. I read the code, the spec and the tests. I did not run the app. Rating is by user impact, not by how many criteria a finding touches. That is my usual blind spot, so I have kept the list short.

## Verdict
The announcement design is sound. It uses one announcer, a quiet log in "as it arrives" mode, a status line that is not live, and a "Stopped." line said once. I found no blocker I can prove from paper. I found two P0s, though. A withdrawn sentence is never taken back for a listener, and the "no double read" guarantee depends on an ordering I can't confirm. Neither is covered by a test. Both need the real screen-reader pass (#318) before 2.0b ships.

## Findings

**P0-1. A sentence heard and then withdrawn is never retracted aloud.** `/Users/kumar/Claude Workspace/CareerOS/app/src/features/chat/chatStore.ts:989` and `:1016-1019`, with `/Users/kumar/Claude Workspace/CareerOS/app/src/ai/chat.ts:303`.
- In "as it arrives" mode, `heard()` calls `announce(c.text)` before the second opinion runs.
- `onRetract` only removes the sentence from `live`, which sighted users see. It says nothing.
- `afterHeard()` (`:1031`) does say the left-out line, but only if the stored block has `leftOut`. It does not say which sentence was withdrawn.
- A listener keeps a claim the check rejected, with no cue. Sighted users watch it vanish. That breaks the "nothing unchecked is said" promise for exactly the people who chose to hear replies live.
- The retract path is not in `chat.hear.test.tsx` (tests at lines 47, 58, 68, 91, 102).
- Fix: in `onRetract`, announce a fixed line such as "I took back my last sentence." Add a test with a scripted retraction. Say in the hint text that sentences can be withdrawn after a check.
- The distress path (`:919-923`) passes no `onRetract` at all. A withdrawn comfort sentence would stay visible in `live` until the turn ends.

**P0-2. The "said once" guarantee may fail on the live path, and tests can't catch it.** `chatStore.ts:1010-1011`, `:939-940`, and `ChatScreen.tsx:494`.
- `coachSays(...)` appends the message first. `silent` is set afterwards, in `afterHeard()`.
- If `append` renders the message before it awaits storage (assumption: I did not read `append`), the log is still `aria-live="polite"` when the message lands. A screen reader would read the whole reply a second time, after every sentence was already said.
- jsdom has no live regions, so `chat.hear.test.tsx` can only check the `silent` value, not what is spoken.
- Fix: set `silent` to the new message's id in the same state update that adds the message. Or make `append` take the id. Confirm with NVDA and VoiceOver.

**P1-1. Focus is lost when Stop disappears.** `ChatScreen.tsx:582` and `/Users/kumar/Claude Workspace/CareerOS/app/src/ui/Composer.tsx:119`, plus `StatusLine` at `:542`.
- Stop takes the Send button's place while `busy`. When the turn ends the button is removed. If it had focus, focus drops to the page body.
- Keyboard and screen-reader users have to tab back to the composer.
- Fix: on turn end, or after Stop, move focus to the composer if focus was on Stop. Alt+M already exists for reaching the composer.

**P1-2. "Read the last message again" will probably include chip text.** `ChatScreen.tsx:231-232`.
- It reads `.ui-msg-content` `textContent`. Fact numbers are buttons named "1, [fact], confirmed", and chips carry state words.
- Assumption: `textContent` includes them. The spec says Alt+R reads "the finished checked text".
- Fix: build the text from the sentence spans only, or clone the node and drop the gutter and chips. Add a test.

**P1-3. Alt+L jumps into a card instead of the message.** `ChatScreen.tsx:216`.
- `go()` focuses the first `h2, h3, h4` inside the message. For a message with a card, "latest message" lands on the card's heading, so the person misses the coach's sentence.
- Fix: for L, focus the article itself. Keep heading focus for the card keys.

**P1-4. Alt+N and Alt+P ignore position unless focus is already inside a card.** `ChatScreen.tsx:223-228`.
- With focus in the composer, Alt+N goes to the first card in the log, not the next one after where the person was. Alt+P goes to the last.
- This is probably fine, but it is not what the keyboard map says. Worth stating in the spec.
- Alt+letter can collide with the browser, the OS and screen-reader keys. I can't judge that from paper (see below).

**P1-5. Break and quiet controls remove the focused button.** `SettingsScreen.tsx:571-586` and `/Users/kumar/Claude Workspace/CareerOS/app/src/features/today/TodayScreen.tsx:303-311`.
- After "Take a break", the three buttons are replaced by "Pick up again". After "Pick up again", they swap back. Focus is lost both times, and nothing is announced.
- Today also drops its whole page into the break view, and the person gets no cue that anything changed.
- Fix: move focus to the new button or the status line. Announce "On a break until…" and "Back."

**P1-6. The diagnostics preview opens silently, and the summary shares the diagnostics name.** `SettingsScreen.tsx:773-791`.
- "Copy the reply summary" and "Copy diagnostics" both open the same group, labelled `COPY_DIAGNOSTICS`. The preview appears below the buttons with no focus move and no announcement.
- Cancel removes the focused button.
- Fix: name the group for the content it holds. Focus the preview heading or the textarea on open. Return focus to the invoking button on Cancel and on Copy.

**P2-1. `aria-busy` support varies.** `ChatScreen.tsx:496`.
- JAWS and NVDA are inconsistent about whether a busy log holds back its updates. In "Complete" mode the live reply is also drawn inside the log (`:529`).
- If a reader ignores `aria-busy`, each streamed sentence is spoken in a mode that promises one reading at the end.
- Fix option: draw the live reply in a container with `aria-hidden` or `aria-live="off"` until it is finished.

**P2-2. The "Coach replies written by Claude" lines have a plain label.** `SettingsScreen.tsx:762-771`.
- It is a `<p>` over a `<ul>`. Use a heading or `aria-labelledby` so it can be reached like the other groups.

**P2-3. RoutesCard looks sound.** `Cards.tsx:515-537`.
- Four routes in a list, a native `<details>`, and the visible text first in the accessible name for voice control.
- The route name is `<strong>`, not a heading. That is fine for a list.
- Reflow and contrast are untested from paper.

## Looks right
- The status line is not live, and `StatusLine.tsx:36` announces it only when its words change.
- The log's `aria-live` is switched per message. The `Segmented` "Hear" control has a label.
- Stop says "Stopped." once (`chatStore.ts:2004`). The `quiet` fallback hides the left-out line, and the narrower question buttons are real buttons.
- The "Show checks" gutter and chips are real buttons with state in the name.

## What I could not judge from paper
- Actual NVDA, JAWS and VoiceOver speech, including double reads, `aria-busy`, and whether the announcer sentence can be interrupted.
- Whether Alt+letter keys collide with browser, OS or screen-reader commands inside the artifact frame.
- Focus rings, contrast and 24px targets on the new controls (Stop, the Hear control, the break buttons).
- Reflow at 320px for the Routes card and the diagnostics textarea.
- Reduced-motion behaviour of the streaming text and the status dot.
- `append`'s timing, which decides P0-2.
- Whether the diagnostics lines read well aloud.

Ranking note: P0-1 and P0-2 affect the people who chose spoken replies. Please fix them before anything else.
