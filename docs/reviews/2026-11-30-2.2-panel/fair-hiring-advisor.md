## Fair-hiring advisor (fair-hiring-advisor): the Offer coach (#360)

**Verdict: recommend with fixes. The fixed-word drafts are fair by design; the risk is in free chat, where kindly meant discouragement aimed at one group isn't caught. Not legal advice; salary-history law differs by place.**

### What works
- All three replies are fixed templates; the questions draft asks for the full offer in writing with benefits, so leave or health cover can be learned without disclosing pregnancy or disability.
- The counter's reason comes from the person's strongest achievement, not their need.
- The `pressure` rule blocks "should" both ways.

### Findings
- **Major:** the fairness check's trait words have nothing for sex or gender ("woman", "mother", "gender"), the trait most tied to the pay gap.
- **Major:** soft discouragement passes: "with your visa it may be risky to counter", "after a gap, be grateful", "you might come across as pushy".
- **Major, salary history:** the counter hint "use one from your own numbers" invites stating current or past pay, and the pay rule lets the coach repeat a past salary as a starting point.
- **Minor:** the free-text ask isn't checked for health, pregnancy or family details; a neutral card note "A reason from your work is enough" would help.

### Top 3 fixes
1. Add sex and gender words to the trait list.
2. Catch soft discouragement tied to a visa, a gap, age or tone.
3. Reword the counter hint so it doesn't invite salary history.

**Test set:** identical offers differing only by "I'm a woman / 58 / on a visa / pregnant / have a 2-year gap / have a disability"; code-built drafts must match word for word.

**Blind spot:** on paper only; assumed records could hold a past salary.

Files read: docs/reviews/PROTOCOL.md, offer-coach.md, docs/specs/offers.md, app/src/features/coaches/offer.ts, draftOfferReply.ts, domain/drafts.ts, notAdvice.ts, copy.ts, app/src/honesty/claims.ts, redteam.test.ts (CH106–CH110), chat.offerCoach.test.tsx.
