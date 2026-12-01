# 2.2 persona reviews: synthesis

The reviews #360 and #361 ask for, run on this branch on 2026-11-30 against the code and a sample plan generated from it (`sample-90-days.md`, regenerated after the fixes).

| Persona | Issue | Report |
|---|---|---|
| Outplacement buyer | #360 the Offer coach | [outplacement-buyer.md](outplacement-buyer.md) |
| Fair-hiring advisor | #360 the Offer coach | [fair-hiring-advisor.md](fair-hiring-advisor.md) |
| Career coach | #361 the first 90 days | [career-coach.md](career-coach.md) |
| Enterprise director | #361 the first 90 days | [enterprise-director.md](enterprise-director.md) |

## Fixed on this branch

- **Not for severance (outplacement buyer).** A severance or exit question gets a code-added line: the coach is for new offers; ask an employment lawyer and your benefits or HR contact.
- **Not-advice lines (outplacement buyer).** Code reads Claude's kept reply as well as the person's words, with wider terms, and adds benefits-or-HR and immigration-lawyer lines.
- **Sex and gender in the fairness check (fair-hiring advisor).** Added to the trait words; "the person said it first" now matches whole words only.
- **Soft pressure and discouragement (both).** "Strongly suggest you counter", "most people ask for more", "risky to counter", "be grateful", "come across as pushy" are dropped; "never accept anything you don't understand" passes. Red-team CH111–CH114.
- **Salary history (fair-hiring advisor).** The counter hint names the offer's figures, what you need or the posting's range, and says a reason from your work is enough; the coach never suggests stating current or past pay.
- **How you'll be judged (enterprise director).** Week 1: agree what good looks like, in writing, and ask when the first review or end of probation is; the required basics; a regular one-to-one; who decides on your work; owning something moves to month 2.
- **Thank the people who helped (career coach).** A week-1 step.
- **Before you start (career coach).** Today keeps one quiet line once a job is Accepted: tell other employers once it's safe, keep contacts warm.
- **An unconfirmed fact is a gap (career coach),** and spec and code agree on the no-fit-read wording.

## Opened as issues

- #479 a check-back date for person-first outreach steps
- #480 `needsRole` misses "5 or more years"
- #481 remove a saved first-90 plan, and offer it when a job is marked Accepted
- #482 the claim check drops "Your offer is $180,000"

## Conflicts for the owner

- **Plan weight (enterprise director, his own blind spot).** Month 1 now has up to eight steps; a small employer may find it heavy. Recommended: keep, since every step can be skipped.
- **Accepted or Started (career coach).** Search nudges step back at Accepted with a "Before you start" line, rather than a new Started status. Recommended: keep; a status is a bigger change.

## Still the owner's (#362)

The accessibility gate with a real screen-reader user, the full 2.2 panel and red-team pass, the staging pass, the tag and submission.
