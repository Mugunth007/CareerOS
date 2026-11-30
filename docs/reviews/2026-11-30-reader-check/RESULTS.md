# "Would a reader act on it?": results

Six reader personas each judged five items for Jordan Rivera, applying to Acme, Senior Product Manager, Payments (#348). Round 2 is the result of record. Round 1 had two errors made by whoever generated the inputs, not by the app: a made-up pay range ($165,000 - $195,000 instead of the posting's $150,000 - $180,000), and a follow-up with no recipient ("Hi [first name]"). Round 2 fixed both, and it also has the follow-up greeting fix (now "Hi Sam,"). Diffing the inputs shows that the resume, the referral ask and the pitch were identical in both rounds. In screen prep, the deal-breaker block moved above the questions and the pay range was corrected.

## Yes counts

| Item | Question | CTO | Recruiter | NHS ward mgr | Retail regional | GCC eng head | Enterprise dir | Round 2 | Round 1 |
|---|---|---|---|---|---|---|---|---|---|
| Resume | Would you call? | yes | no | yes | yes | no | no | **3/6** | 2/6 |
| Referral ask | Would you reply? | no | yes | yes | yes | yes | yes | **5/6** | 6/6 |
| Follow-up | Would you reply? | no | yes | no | no | no | no | **1/6** | 0/6 |
| Pitch | Would it help in a screen? | no | no | no | no | yes | no | **1/6** | 2/6 |
| Screen prep | Would it help in a screen? | yes | yes | yes | yes | yes | yes | **6/6** | 0/6 |

## Pass bars (round 2)

| Bar | Needed | Round 2 | Met? |
|---|---|---|---|
| Resume: "would call" | 4 of 6 | 3 of 6 | **No** |
| Referral ask: "would reply" | 4 of 6 | 5 of 6 | **Yes** |
| Follow-up: "would reply" | 4 of 6 | 1 of 6 | **No** |

The pitch and screen prep have no bar. Screen prep went from 0/6 to 6/6 once the made-up range was gone. Every round-1 "no" on it cited the range.

**Chair's note on noise.** Three items were identical in both rounds, and the votes still moved by one reader:
- The resume: the NHS ward manager went no → yes.
- The referral ask: the CTO went yes → no.
- The pitch: the CTO went yes → no.

So a single run of six readers carries about one vote of noise. The resume, at 3/6, is inside that noise of the bar. The follow-up, at 1/6, is not.

## Why the resume and follow-up miss

- **Resume (3 no).** All three "no" readers (recruiter, GCC, enterprise) cite missing payments or billing work and dates just under 5 years. Two of them, and the recruiter's own reason, also cite Austin against a Chicago hybrid role. The three "yes" readers would call to probe the same gaps. The two gaps that decide it, under 5 years and no payments, are true of the fictional Jordan. The posting's core requirements are "5 or more years in product management" and "Experience shipping payments or billing software" (`app/src/test/fixtures/fitFixtures.ts:66-67`). A reader who declines this resume is reading it correctly. CareerOS must not close the gap by inventing either fact.
- **Follow-up (5 no).** All five "no" readers say it has no ask, and that the one update (a short course) is thin. Only the recruiter would reply, and he still wanted the Chicago answer. The missing ask is the app's template. The update is the person's own typed words, from the fixture.

## Fixes

### App changes

1. **Follow-up: end with one specific ask** (5/6: every "no" reader). Replace "I'm available to talk whenever suits you" with a fixed ask, such as "Is there an update on timing, or a good time for a 15-minute call?". Add a rule that the note has a question. Change the card's prompt for the new thing to "something new that bears on what the job asks", still in the person's own words. The recruiter (round 1) also asks for the requisition ID from the link. Spec: `chat.md`, Follow-up.
2. **Referral summary years: fix "4 years" (4/6: CTO, recruiter, retail regional, GCC).**
   - The years are counted from the dates and floored: Jan 2022 to Nov 2026 shows as "4 years". The readers see that as under the bar and at odds with the resume.
   - The recruiter: don't round it up to 5 ("I check the dates"), but "4" undersells.
   - The CTO: drop the number.
   - The GCC head: make it match the resume.
   - Options: "almost 5 years" (true), years and months, "since 2022", or no number. **This is the owner's decision.** Any choice must stay true to the dates.
3. **Location: show the person's own answer next to the posting's office (4/6).**
   - Raised by: the recruiter (both rounds), GCC, enterprise, and the CTO by implication.
   - Screen prep's location line repeats the posting ("Chicago, IL (hybrid, 2 days in office)"), marked "From the posting". It never sets that against the person's city or their saved place answer.
   - Fix: flag a city mismatch on a hybrid or on-site job, and ask for the person's real answer: relocate, commute, or no. Put it in the resume header only if they give it.
4. **Pitch: a slot for the person's own "why this job" (6/6 say it lacks "why payments, why Acme").** The template ends with "Next, I am looking for a product role in payments" from `direction.wants`. Add a blank the person fills, such as "because …", and never generate the reason. Several readers also wanted one result rather than two read back from the resume (retail regional, CTO). That is a template choice.
5. **Resume: surface confirmed facts that match the posting (3/6: GCC, NHS, enterprise ask for SQL and dashboards).**
   - Jordan has a confirmed SQL skill and a dashboards bullet (Acme Analytics), and the posting lists "Comfort with SQL and dashboards".
   - The summary line ("moved customers to usage-based pricing and raised self-serve conversion") names neither.
   - Assumption: `resume.txt` is the tailored output for this job. I did not trace how it was generated.
6. **Ask, never add: billing scope (3/6: recruiter, CTO, NHS).** Readers ask whether the usage-based pricing migration involved billing or invoicing work. The coach may ask Jordan that question. Only a yes Jordan confirms can go on the resume. The recruiter: "Don't invent billing scope that wasn't there."
7. **Screen prep wording on sponsorship (1/6, NHS ward manager, round 1 only).** "The posting: Doesn't sponsor" paraphrases "Legally authorized to work in the United States without sponsorship" (`fitFixtures.ts:62`). Quote the posting's words instead. No reader raised it in round 2, so it is low priority.
8. **Already fixed:** the follow-up greeting (round 1: 6/6 cited "[first name]"); "pay line above" now reads correctly, because the deal-breakers moved above the questions (recruiter, round 1); and the round-1 pay range, which was an input error, not the app's.

### From the fictional fixture (the app must not change these)

- **Under 5 years of product management** (6/6 mention it). Jordan's roles run Jan 2022 to the present. The app must not round up, stretch dates or hide the gap.
- **No payments or billing work** (6/6). The app must not add payments, billing, invoicing or healthcare experience Jordan doesn't have.
- **One bullet per role, and a thin course update** (CTO, GCC, enterprise, NHS). These are the fixture's records and the person's typed update. More bullets need more confirmed facts from the person.
- **No "why payments" reason, and no Acme clinic link** (6/6). Only Jordan can supply a reason. The app's part is the blank in fix 4.

## For the owner

1. **The resume bar.** It misses by one vote, and the deciding reasons are fixture facts the app must not change. Choose one:
   - rerun the resume with a fixture that meets the posting's core requirements, to test the app rather than Jordan's fit;
   - accept the miss as the honest result for a weak fit;
   - or run each item more than once to average out the one-vote noise.
2. **The referral years wording** (fix 2).
3. **Whether the follow-up's fixed ask** (fix 1) and the pitch's "why" blank (fix 4) go into 2.0b or right after.

## Round 3: the follow-up after fix 1 (#348)

Fix 1 is in: the follow-up ends with one specific ask, "Is there an update on timing, or a good time for a short call?". The same six readers judged it again ([round-3-follow-up.md](round-3-follow-up.md)).

| Item | CTO | Recruiter | NHS ward mgr | Retail regional | GCC eng head | Enterprise dir | Round 3 |
|---|---|---|---|---|---|---|---|
| Follow-up: would you reply? | no | yes | no | no | no | yes | **2/6** |

The bar (4 of 6) is still not met. Every "no" now names the update itself: a short course is not evidence for a role that asks for 5+ years and shipped payments work. That update is the person's own typed words from the fictional fixture, and the app must not write it for them. The open app fixes are the card's prompt for the new thing ("something new that bears on what the job asks"), and the recruiter's point that a knockout answer the person gave (work authorisation, the office days) could be offered as the update. Both are in the follow-up issue. The owner decides whether to rerun with a stronger fixture update or accept the miss (#348).

## Round 4: after the #471 fixes, with a Jordan who meets the core requirements (result of record)

The app fixes from #471 are in: "almost N years" when the dates are within three months of the next year (never rounded up); a follow-up update that bears on what the job asks; the pitch invites the person's own line on why this job; screen prep sets the person's city beside an office in another city; the resume summary prompt names confirmed skills the job asks for. Round 4 runs the resume, the referral ask and the follow-up for a fictional Jordan who meets the posting's core requirements ([round-4/](round-4/README.md)).

| Item | CTO | Recruiter | NHS ward mgr | Retail regional | GCC eng head | Enterprise dir | Round 4 | Bar | Met? |
|---|---|---|---|---|---|---|---|---|---|
| Resume: would you call? | yes | no | yes | yes | yes | yes | **5/6** | 4 | **Yes** |
| Referral ask: would you reply? | yes | yes | yes | yes | yes | yes | **6/6** | 4 | **Yes** |
| Follow-up: would you reply? | yes | yes | yes | yes | yes | yes | **6/6** | 4 | **Yes** |

Every bar is met. What the readers still ask for, as P1 follow-ups: the referral summary quotes the whole achievement ("under 1% churn") while the resume's line is shorter, so the two should match (5/6); and the person's own relocation and work-authorisation answer could go in the resume header, only if they give it (recruiter, GCC).
