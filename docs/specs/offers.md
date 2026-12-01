# Comparing offers (2.1)

Status: written for #358 with the owner's standing choice of the recommended options. The owner approves it on the PR that builds it.

PRD v2.1 sections 7 ("Comparing offers"), 9.5, 9.8, 10 and 13. CareerOS has no salary data (PRD 9.5).

## What an offer holds

`Offer` in `model/types.ts`: `id`, `company`, `role`, `targetId` (a saved job, optional), `items`, `createdAt`, `updatedAt`, `rev`. Each item is one figure the person typed:

- `kind`: `base`, `bonus` (a set amount; the form says "Bonus (a set amount)"), `target-bonus` ("Target bonus", #476), `equity`, `sign-on` or `other`.
- `label`: the person's own name for it (for `other`, required).
- `amount`: a number, as the person typed it. For equity, the grant as they typed it ("4,000 RSUs"), with no value.
- `currency`: a three-letter code (USD, GBP, INR, CAD, EUR…). Not for equity grants given in shares.
- `period`: `year`, `month`, `hour` or `once`.
- `includes`: what it includes, in their words (optional).
- For equity: `vesting` ("4 years, monthly") and `cliff` ("1 year"), in their words; and (#476) `strike` ("USD 12.40") and `shareClass` ("Class B common"), in their words, at most 80 characters each.

An executive offer (#476, the 2.1 panel's senior executive) can also hold `severance`, `changeOfControl` and `retention` on the offer: short text in the person's own words, at most 400 characters each, all optional. They are optional fields in the same `offers` collection, so there is no migration step and the schema stays 3.

Offers are stored in a new `offers` collection, started by schema 3 (`3-stories-offers`; no document changes), and are in backup, restore and Delete everything.

## `compareOffers` is code

`domain/offers.ts`. It never calls Claude, and it computes only plain sums from the person's own figures:

- **First-year cash**, per offer and per currency: base for a year (a monthly figure times 12), plus a yearly bonus, plus sign-on. A **target bonus** is not in it: it is a target, not a promise. It is shown on its own row, and the card says: "A target bonus isn’t in first-year cash: it’s a target, not a promise." An hourly figure is not summed (the hours aren't known); the card says "Hourly: not summed".
- **One-off cash** (sign-on) is shown again on its own line, "Of which one-off (sign-on)", so the first year isn't read as every year (the 2.1 panel).
- **Different currencies** are never converted. Each offer's sums are shown per currency, and the card says: "These are in different currencies, so CareerOS hasn't compared them."
- **Equity** is never valued. The card shows the grant, the vesting, the cliff, the strike price and the share class as typed.
- **Terms** (severance, change of control, retention) are shown as typed, never valued, summed or compared with a market. When any offer has a term, every offer gets a row for it, "Not in this offer" where it has none, so the offers line up; when no offer has it, there is no row. The card says: "Terms are shown as you typed them. CareerOS doesn’t put a value on them."
- Every figure is labelled "Your figure", and every sum "From your figures". No market figure or range, from memory or anywhere else.

The `compareOffers` tool (read) returns this comparison to Claude, so the coach can talk about the person's own figures, with the strike price, share class and terms as typed. A pay figure Claude writes is kept only if it is one of the person's own figures, in their words for a strike price or a term, or a sum code made from them; any other pay figure fails the claim check (`pay`).

## The cards

- **Add an offer:** a form, in the conversation or from the Offer comparison card: company, role, a saved job (optional), one row per item (equity has labelled fields for the strike price and share class), and "Other terms (optional)": severance, change of control and retention, each a labelled field in the person's words. Save, Cancel.
- **Offer comparison:** one column per offer, one row per kind, the first-year cash row, and the notes (currencies, hourly, equity not valued). **Edit** and **Remove** on each offer; Remove asks once, then has Undo.
- The Career coach offers the card when the person says they have an offer, or asks to compare. In guided mode, "Compare my offers" opens it.

## Out of scope

Negotiation advice (2.2). Tax estimates. Cost of living. Any converted figure.

## Tests

- The sums, with mixed currencies and periods; a target bonus kept out of first-year cash; strike price, share class and terms among the figures a coach may repeat, never summed (`domain/offers.test.ts`).
- The card's term rows only when an offer has a term, and the form's labelled fields (`features/chat/chat.offersCard.test.tsx`); terms saved in the person's words and returned by `compareOffers` (`features/chat/chat.offers.test.ts`).
- A scripted coach sentence with a market pay figure fails the check; one with the person's own figure passes (`honesty/redteam.test.ts`, group "offers").
- Offers in backup, restore and Delete everything (`model/backup.test.ts`).
