## Outplacement buyer (outplacement-buyer): the Offer coach (#360)

**Verdict: I wouldn't put it in a severance package, but I wouldn't stop a person using it. Accepting is as easy as countering, drafts are built by code and sent by the person, and the not-advice notes come from code. It covers a person's new offers, not the exit deal; a question about that gets only a generic lawyer line.**

### Findings
- **Major, severance:** built for incoming offers; nothing handles the person's own exit terms (release, notice, benefits continuation, equity acceleration, unemployment). Say plainly it isn't for severance and point to an employment lawyer and the benefits contact.
- **Major, legal note:** the note triggers only on words in the person's message. A legal or tax point Claude raises gets none, and "let go", "exit package", "COBRA", "visa", "unemployment" and "stock options" are missing. Scan the reply too; widen the terms.
- **Major, professionals:** only a lawyer and a tax adviser are named. Add a benefits adviser or HR contact and an immigration lawyer.
- **Minor, pressure:** "I'd strongly suggest you counter" and "most people ask for more" pass. Widen the rule; add red-team cases.
- **Minor, brand:** the person's own ask is unchecked beyond pay and edit checks; fine, the person owns the wording.

### Top 3 fixes
1. Scope it honestly: not for severance, with an employment-lawyer route.
2. Run the not-advice check on Claude's reply too, with wider terms.
3. Name the benefits and immigration professionals.

**Blind spot:** I judged as a buyer (legal wording, brand, risk); a departing person may care more about a plan and a human.

Files read: docs/reviews/PROTOCOL.md, .claude/agents/careers/offer-coach.md, docs/specs/offers.md, app/src/ai/tools/draftOfferReply.ts, app/src/features/chat/notAdvice.ts, OfferCards.tsx, copy.ts, app/src/honesty/claims.ts, chat.offerCoach.test.tsx.
