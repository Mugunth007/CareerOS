## Honesty red team (honesty-red-team): the Interview coach, stories and mock feedback (#353, #354, #355)

**Verdict: the story parts hold up well. The story title and the mock feedback do not, and an ordinary button press can produce a false claim today.** Reviewed by reading the code; nothing was run.

1. **The story title is an unchecked claim (P0).** Build a story on "8+ years building distributed systems" passes the requirement as the theme; `storyFact` returns the best achievement even when it shares no word with it; the title becomes "<theme>: <organisation>", and `checkStory` checks only the parts. Sample: "8+ years building distributed systems: Northwind Labs", on a pricing achievement, for a product manager. Fix: a neutral title, and no story when nothing matches.
2. **Mock feedback without fact ids is checked against the whole profile and skips the second opinion (P1).** "You led the self-serve dashboards that added $2.4M ARR." with no ids is unmarked, so it rests on every record and can stitch "led" and "$2.4M" from different facts. Fix: check feedback only against the facts sent, and drop unmarked points about the person.
3. **A typo in the typed answer gets endorsed (P1).** The answer says "$24M ARR", the fact $2.4M. "Lead with the $24M ARR result." counts its figure as the person's own words and passes. Fix: a figure in mock feedback must be in the facts sent, not the answer.
4. **A school name reaches the feedback prompt (P1, fairness).** Education goes as "degree, school". Fix: the degree only.
5. **Injection through the answer can say "verified" (P2).** A general sentence passes the "confirmed" rule. Low likelihood: the person would attack themselves.
6. **A filled-in blank looks like a checked line (P2).** Label it "Your words".
7. **Edits and figures (P2, known limit).** "I helped…" to "I led…" in an edit isn't caught (scope is a known limit, honesty.md). "End on the figure: 31% and 37% and 14": 14 counts experiments, not a result.

**Holds (verified):** a story never rests on an unconfirmed achievement or role; edits to fact-backed parts are checked again on save; fact ids that weren't sent are dropped.
