# 2.0b panel: Denise Carter (store manager, no degree), Still working and looking

Paper review only; I ran nothing. I judged the words as someone who says "I'm not good with computers." I haven't repeated what the 2.0a panel already got fixed. I read `docs/specs/chat.md`, `features/chat/copy.ts` (lines 1-833 only; I didn't read the rest), the Settings chat copy, the store-manager example and the 2.0a synthesis. I did not read my own 2.0a report in full. I only skimmed its first lines.

## Verdict
I trust the idea: "checked against your facts" is what I'd want. But some words would stop me, and a cut-off or fallback reply leaves me guessing. I'd assume I did something wrong.

## Findings

**P0. "Code" is used as a name and means nothing to me.**
- The footer says "Claude read this, then code checked it" (`features/chat/copy.ts`, `BY_CLAUDE`). Other lines say "Sorted by code" (`BATCH_REASSURE`) and "code checked each keeps to your fact" (`SUGGESTED_NOTE`, `DRAFT_WORDED`).
- I'd think "code" meant a promo code or a secret code. The footer sits under every Claude reply.
- Fix: say "CareerOS checked it against your facts" everywhere a person reads it, and keep "code" off the screen.

**P0. The fallback doesn't say what happened or what to do.**
- It says "I couldn't answer that fully from your facts" (`FALLBACK`), then offers "Look at a job", "What skills do my jobs ask for?" and "Which three should I do this week?" (`NARROWER`).
- I asked about my own work, and I'm offered jobs. I'd feel I asked the wrong question. That's my blind spot: I'd blame myself and quietly stop.
- Fix: add a line such as "That one was my miss, not yours. Here are questions I can answer well." Offer a choice that matches what I asked, plus "Ask it a different way".

**P0. A reply cut short has no plain words.**
- The spec drops an unfinished last sentence, and a long message can end with Continue. The copy I read has only "Stopped." and "Claude didn't answer that."
- I wouldn't know whether a reply that stops mid-thought is finished or broken. I'd close the tab.
- Fix: add "This answer ended early. Press Continue to get the rest, or ask again." Make clear whether I pressed Stop or a limit did.
- I didn't find a line for the length-limit case. If one exists in the part of `copy.ts` I didn't read, it still needs to say this.

**P1. Left-out reasons (`RULE_WORDS`) use words I'd misread.**
- "It used a stock phrase" would make a retail person think of stock on shelves. Say "a canned line instead of what you did."
- "It said one of your facts was confirmed or checked" is unclear. Say "It said you'd approved a fact when you hadn't."
- "It gave a count or a total that your facts don't give" could fire on my "team of 22." I'd read it as the app calling my number wrong. Add "Your fact says 22."
- `leftOut(1)` says "I kept this to what your facts show." That doesn't say anything was removed. Say "I left out 1 sentence."

**P1. Left-out sentences are easy to miss.**
- The notice sits at the bottom. A "Show checks" button doesn't tell me what it shows.
- Fix: put "Part of this was left out. See why." where I read the reply. Rename the button "Why some words were left out."

**P1. Fact chips are never explained where they appear.**
- A small tag beside a sentence looks like a link or an ad. The first Claude reply needs one line: "The small tags show which of your facts a sentence rests on. Press one to see it."

**P1. A distress reply that falls back to the fixed text should stay quiet.**
- The spec says no left-out line or fallback shows there. Good. Make sure "Try again" and the "No answer" label (`RETRY_KIND`) never appear after someone says they're struggling.

**P2. Status and error words.**
- "Writing…" is fine.
- `usingTool` ("Looking at ${what}…") must show plain words like "your saved jobs", never a tool name.
- "Claude is busy. Your message is still in the box" is good. "Something went wrong with that answer" should add "It wasn't you."

**P2. Settings.**
- "Set replies" (`COACH_REPLIES`) sounds like something I set. Say "Ready-made replies: Claude isn't available here."
- "Copy the reply summary" reads like a tech tool. Say who it's for, for example "Send this to whoever helps you if something looks wrong", and keep it out of the main view.

**P2. Pitch and prep words.**
- The reader-check pitch uses "ARR", "churn" and "trial-to-active". That's Jordan's fixture, not mine. I'd check that a store manager's pitch uses my words: shrink, stock loss, scheduling, a team of 22.

## Store example
My facts are "Cut stock loss from 2.1% to 1.4% of sales" and "Hired and trained a team of 22." A reply that says "you managed a big team" or "saved thousands" should be dropped, and I'd like that. My own word "shrink" shouldn't be flagged as a name or term not in my facts. Please test that case.

## Would I trust it
Yes, more than plain chat, because it shows what it dropped. Not if the footer keeps saying "code."

## What's missing
- A first-reply line that explains tags and checks in plain words.
- "That was our miss, not yours" on every fallback and cut-off.
- A way to say "that's wrong" about a sentence that stayed.
