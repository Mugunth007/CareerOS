# Screen reader paper pass, 2.0b dev build: Samuel Osei

Paper review only. I read the code, specs and tests and did not run the app, so every "I would hear" is inferred from the markup. I work from the tree, not pixels, so layout, colour and motion are outside this pass. The test spies `announce()`. They do not read the DOM live region, so they cannot show what NVDA or VoiceOver say.

## Verdict
The contract is well designed, but in "as it arrives" mode three of its promises are broken by the order of events in the code. A withdrawn sentence is spoken before it is withdrawn. The fallback replacement is never said. The finished message is probably said a second time. I would not turn on "as it arrives" until these are fixed. "Complete" mode is closer, but its quietness depends on `aria-busy`, and NVDA is unreliable with that attribute.

## Findings

**1. Blocker. A withdrawn sentence has already been said (#329, #345).**
- `app/src/ai/chat.ts:280-303`: the second opinion runs after the stream ends, then calls `onRetract`.
- `app/src/features/chat/chatStore.ts:1016-1018`: `heard()` announces each sentence the moment it passes the code check.
- The spec says "unchecked text is never shown or said" (`docs/specs/accessibility.md:14`).
- I would hear the sentence in full, never hear that it was taken back, and then hear only "N left out" from `afterHeard` (`chatStore.ts:1031`). That count merges the "says more" drops with the code-check drops, so I cannot tell which of the spoken sentences is gone.
- Fix: in as-it-arrives mode, hold the announcement of any sentence that cites facts until `secondLook` returns, then say the survivors in order. Sentences with no facts need no hold. If that is too slow, say a fixed "I took back the last N sentences" line, and mark it as a tradeoff.
- `chat.hear.test.tsx` has no retract case. Add one.

**2. P0. A fallback is silent.**
- `needsFallback` (`ai/chat.ts:98-103`) is decided after streaming, so the sentences have already been said.
- `fallback.ts:18-28` stores "I couldn't answer that fully…" with `quiet: true` and the narrower-question replies.
- `chatStore.ts:1029-1031` sets `silent` on that message and skips the left-out line because `block.quiet` is set.
- I would hear three or four sentences and then nothing. The replacement and its buttons are never announced.
- Fix: when `storedBlocks` falls back, announce FALLBACK once and do not set `silent`. The quick-reply group is named from the last sentence, so it reads correctly.

**3. P0. The finished message is likely said twice (#345).**
- `chatStore.ts:995` clears `live` before `coachSays` (`:1010`) adds the stored message. `afterHeard` sets `silent` only after that (`:1011`, `:1029`).
- `ChatScreen.tsx:494` switches the log to `aria-live="off"` after the message has already entered a polite log.
- The test (`chat.hear.test.tsx:80`) waits for "off" eventually, so it cannot see this window.
- Fix: set a "pending silent" flag when the stream starts and keep the log off until the message lands. Only a real run settles this.

**4. P0. "Complete" mode leans on `aria-busy` (`ChatScreen.tsx:496`, `:529-540`).**
- The live draft is an `article` inside the polite log. NVDA has historically ignored `aria-busy`, so I may hear each sentence as it is appended and then the whole message again.
- Fix: wrap the live article in `aria-live="off"`, the way the Facts found card is handled. The log then needs no `aria-busy`.

**5. P1. Alt+R reads the wrong text (`ChatScreen.tsx:231-232`).**
- It announces `textContent` of `.ui-msg-content`. That includes the aria-hidden "general" word, fact numbers and chip names, the "Checked against…" button and the left-out line.
- Sentences are joined with CSS spaces, so there is no real space between them.
- The spec says Alt+R reads the checked text (`accessibility.md:14`).
- Fix: build the text from `block.items[].text`.
- Also, during a stream Alt+R and Alt+L pick up the transient `live` article. That article is removed when the turn ends, which drops focus.

**6. P1. Other spoken text collides or leaks.**
- The announcer holds one message at a time (`Announcer.tsx:5-21`). "Writing…" fires from `StatusLine.tsx:35` right after the distress acknowledgement (`chatStore.ts:897-902`), and could cut it off. A burst of sentences could overwrite each other too.
- Quieter mode hides counting sentences at render (`MessageView.tsx:82`), but `heard()` still speaks them in as-it-arrives mode. I would hear a sentence the screen never shows.
- Fix: queue announcements, and apply the quiet filter in `heard()`.

**7. P1. Distress, in "complete" mode.**
- `comfortWithClaude` plays the fixed acknowledgement only after Claude returns (`chatStore.ts:934`).
- Someone who has just said they feel hopeless hears "Writing…" and then silence. The spec says the acknowledgement comes first.
- Fix: store and say the acknowledgement at once in both modes, then append the comfort sentences.
- The crisis reply is fixed text with the Wellbeing card kept in quiet mode and on a break (`pace.test.tsx:143`). That is good.

**8. P1. Stop.**
- The Stop button in the composer reuses the Send button's DOM node, so focus holds (`Composer.tsx:119-125`).
- The Stop button in the status line unmounts when the step clears (`ChatScreen.tsx:541`), so focus drops to the page body.
- Fix: return focus to the composer after Stop (`focusSoon`). The Stop button in the status line sits in the log, ahead of the composer in Tab order.
- "Stopped." is guarded to once (`chatStore.ts:2004`) and is tested.
- There is no keyboard shortcut for Stop. Escape would be natural (P2).

**9. P1. Fact chips and "Show checks".**
- With checks on, each fact appears twice per sentence, once as a chip and once as a gutter number (`MessageView.tsx:94-103`). Both read "Fact: X. Needs your OK. Open it in Details." (`copy.ts:413`).
- Chips are not hidden when checks are off, so the long name is heard after every cited sentence.
- Fix: make the chip name short and put the full text in `aria-describedby`.
- `aria-hidden` is on "general" only, which is right.

**10. P1. Quieter mode and "Take a break".**
- The header menu items flip their labels (`ChatScreen.tsx:470-473`) with no announcement.
- "Show the rest" (`MessageView.tsx:304`) unmounts when pressed, so focus is lost.
- Fix: announce the new state, and move focus to the first revealed card.

**11. P2. The keyboard map.**
- Alt+N and Alt+P on the last or first card re-focus silently (`ChatScreen.tsx:227-228`).
- Alt+L focuses the card heading rather than the message article (`:216`).
- The listener is on `window`, so it only works with focus inside the artifact frame.
- Mac: I assume Option+letter is fine because `e.code` is used, and VoiceOver's Ctrl+Option is ignored by design.
- NVDA browse mode may swallow Alt combinations.

**12. P2.** `announce(c.text)` sends raw text, so `**bold**` and list markers would be read (`chatStore.ts:1018`, versus `richText` on screen).

## Only a real run can settle
- Findings 3 and 4: whether NVDA and VoiceOver honour `aria-busy`, and whether switching `aria-live` to off after an addition stops the speech.
- Whether the single announcer drops bursts (finding 6).
- What Alt+L focus on an `article` reads.
- Whether Alt shortcuts survive NVDA browse mode and the artifact iframe.
- Whether the sentence and chip order sounds natural when the chips are interleaved.

Files reviewed (all under `/Users/kumar/Claude Workspace/CareerOS/`): `app/src/features/chat/ChatScreen.tsx`, `app/src/features/chat/MessageView.tsx`, `app/src/features/chat/chatStore.ts`, `app/src/features/chat/fallback.ts`, `app/src/features/chat/Chip.tsx`, `app/src/ai/chat.ts`, `app/src/ui/Announcer.tsx`, `app/src/ui/StatusLine.tsx`, `app/src/ui/Checks.tsx`, `app/src/ui/Checks.css`, `app/src/ui/Composer.tsx`, `docs/specs/accessibility.md`.
