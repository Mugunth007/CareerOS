# Career returner (Aisha, 41, chartered accountant, six-year gap): review of CareerOS 0.1.1

## Verdict
I would try it, because "nothing is invented" and "skip this one" are things I need: I am scared of overclaiming and scared of wasting my few confident hours. But nothing in the tool speaks to a six-year gap. The words "gap", "career break", "returnship" and "refresher" appear nowhere in copy, specs or prompts. So the gap is neither made worse nor made manageable. It is simply not seen, and "New to you" and "Skip this one" will land on my low confidence with no softening. I would come back once, and recommend it to a friend only with a warning.

## What works
- Nothing is invented, and I can see why. Every fact carries its quote ("Where this came from", profile.md). The resume cannot add filler to hide a gap: dates and headings come only from the profile (resume.md line 3). My 2020 end date will show as it is, and no one fabricates a "consulting" year.
- Calm opening line: "This takes about ten minutes. You can stop and come back." plus "Set up later" (firstrun.md, firstrun/copy.ts). Low-pressure for someone with little confidence.
- Skip advice is plain, with no score (fit.md). "Skip this one" with one sentence would save me from applying to roles that clearly need a recent CPA-firm ERP stack.
- Unconfirmed facts do not nag. There is one count at the top, not a tag on every line (resume/copy.ts `unconfirmedCount`).
- Delete and backup are in my hands (settings), and no server is involved. Good for someone who does not want her gap data floating around.

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Blocker (for me) | Gap handling | Nothing deals with a gap. No place to say "I was caring for children and a parent". No way to put that on the resume, LinkedIn or in the fit read. The honest thing for me to say is a confirmed fact, but there is no record kind for it. | Record kinds: person, position, education, credential, skill, link (profile/copy.ts FIELD_LABELS, profile.md). Grep for gap/career break/caregiv in app/src, specs, plugin: no hits. | Allow a "Career break" record, typed by hand, with dates and an optional one-line note, confirmed like any fact. Let the resume show it as a dated line only if I choose. |
| 2 | Major | Wording | "New to you" and "Skip this one" are shown "as plainly as the rest" by design. For someone whose confidence is low and whose newest job is 2020, a screen of "New to you" on every modern tool can read as a verdict on me, not on the job. "Deprioritize", "Opportunistic" and "Next step: Nothing to do" are cold. | fit.md "'New to you' is shown as plainly as the rest"; fit/copy.ts RESULT_LABELS, VERDICT_WORDS; targets/copy.ts TIER_HEADINGS ("4 · Deprioritize"); fit.md default "Nothing to do". Harsh wording would stop me. | Keep honesty, soften the frame. "New to you" next to a line such as "Most people returning learn this on the job or in a short course." only if true. Rename tier 4 and "Nothing to do" to something that is about the job: "Not for now". |
| 3 | Major | Gaps in fit | The gap list ("Work on these", max three) is never paired with a way to close them. For me the gaps are tools (current Excel/ERP, e.g. Xero, Power BI) and recency. The list tells me what is missing, not what to do. | fit.md "At most three gaps are listed under 'Work on these'". README "Not yet" has no learning feature. | For each gap, a "how people close this" line from Claude marked as a suggestion, not a fact about me. Link to refresher courses by type, no invented course names. |
| 4 | Major | Returnships | A returnship (for example a structured programme at a bank or Big Four) is the single most useful route for me and the tool has no concept of it. "Finding jobs for you" is on the Not-yet list, and the Add job screen expects me to already have postings. | README "Not yet"; targets/copy.ts INTRO "Add the jobs you are aiming for". | At least a first-run branch: "Returning after a break?" with a short note on programmes to look for, as search terms, not listings. |
| 5 | Major | Tier logic | A gate requirement that I lack forces "Skip" (fit.md). Many postings list "recent experience in the last 3 years" or "current CPA good standing" as a gate. I might be told to skip a job a recruiter would take me for, with no sense that the rule may be flexible, and no recognition that my CPA licence needs checking after six years. | fit.md "A must-have (gate) that is 'new' is a failed gate. It forces the verdict 'skip'." | When the failed gate is about recency or currency, say so: "This asks for recent experience. Referral or a returnship may be the way in." Remind me to check licence status (a question, not a claim). |
| 6 | Minor | Questions in first run | Step 1 asks what I want next and what I won't accept ("pay, location, hours"). Good, but nothing asks how much time I can give or whether I want part-time or flexible. Hours is hidden in a parenthesis. | firstrun/copy.ts LIMITS_LABEL | Offer "Flexible or part-time hours" as a visible example. |
| 7 | Minor | Resume shape | Summary is "one or two plain sentences that rest on achievements or positions", and bans phrases like "seasoned". A returner usually needs a summary that frames the break briefly. It can't, because a break is not a record. | writeResume.ts lines 24-30; resume.md | Depends on #1: if a break record exists, let the summary line rest on it. |
| 8 | Minor | LinkedIn | Edits cover headline and About. My LinkedIn probably still shows 2020 as "current" or a stale headline. No advice on how to show a break (LinkedIn has a career break entry). I'm told "applying these is coming" (linkedin/copy.ts FOOTNOTE). | linkedin/copy.ts, linkedin-edits.md | Add a note on adding a career break entry by hand, once #1 exists. |
| 9 | Minor | Audience | README and PROTOCOL speak to people "laid off or changing careers". A returner may not feel the tool is for her, and may not try it. | PROTOCOL.md "What CareerOS is"; README | Name returners on the site and README. Use a real "returning after a break" example in screenshots (current screenshots show Jordan Rivera, a PM, with no gap). |
| 10 | Idea | Today | Today screen is not reviewed in depth, but there is nothing for slow-start pace (one small thing a day). | docs/specs/today.md (not read in detail, assumption) | A gentle "one thing for today" for people building momentum. |

## Missing for someone like me
1. A place to state the break honestly (dates, reason in my words), confirmed like any fact.
2. Advice on how to present the break on resume and LinkedIn, with no invented activity.
3. Returnship programmes: what they are, how to search for them.
4. Refresher-course suggestions tied to my specific gaps (tools, standards), without made-up course names.
5. Licence/credential currency check (CPA/CA status after six years), phrased as a reminder.
6. Softer framing of "New to you" and "Skip" for low confidence, while staying truthful.
7. An example in the screenshots and README of someone in my position, so I know it is for me.
8. A "how long will this take / pace yourself" option; ten minutes is fine but I may do it in 20-minute pieces between school runs.

## Questions for the owner
1. Is "returning after a break" in scope as a first-class audience? If yes, a career-break record kind is the single change that matters most.
2. May the tool suggest generic routes (returnships, refresher courses) when no job posting is present, given that "finding jobs for you" is out of scope? I would say yes, as guidance, not listings.
3. Should gate failures about recency soften the "Skip" verdict, or does the honesty promise require it to stay firm?

## Did the tool make the gap feel manageable or worse?
Neither, honestly: it is blind to it. It does not hide or shame the gap, and the no-invention rule protects me. But a screen full of "New to you" and a hard "Skip this one" would feel worse to me than doing nothing, and there is nothing to offset that.

## Did any wording feel judgmental?
Not intentionally. The tone is plain and mostly kind ("You can stop and come back", "Nothing is used until you confirm it"). The cold spots for me: "New to you", "4 · Deprioritize", "Skip this one", "Nothing to do", "Opportunistic". On a good day I'd read them as honest. On a low-confidence day they could make me close the tab. Would I come back tomorrow? Probably once, if the profile step felt gentle. Would I tell a friend? Yes, with "it won't lie for you, but it doesn't know about career breaks yet".

## How I reviewed
Paper review only, as instructed: the app was not started and no browser, build or tests were run. I read PROTOCOL.md, README.md ("Not yet"), docs/specs (firstrun, profile, fit, targets, resume), the copy.ts files for firstrun, profile, fit, targets, resume and linkedin, the writeResume prompt, the open issue list (#3 to #14, #45) and site/screenshot-targets.png. I did not open linkedin-edits.md, settings.md, the other screenshots or the Today screen in detail, so findings about LinkedIn, backup/delete and Today rest partly on copy strings and are marked as assumptions where so. Searches for gap/returnship/career break/refresher/caregiver found nothing in the product. I walked the journey on paper: first run, profile, a job, jobs list, resume, LinkedIn, backup/delete.

## Features to build
| # | Feature | Why (the problem it solves, with evidence) | Who it is for | Priority (Now / Next / Later) | Rough effort (S / M / L) | Fits the three promises? |
|---|---|---|---|---|---|---|
| 1 | Career break record (typed by hand, dated, my words, confirmed like any fact), shown on resume and LinkedIn edits only if chosen | No record kind exists for a break; grep finds no hits for gap/break; resume dates come only from records (resume.md) | Returners: caregivers, illness, relocation | Now | M | Yes: sourced to "Typed by you", confirmed by the person |
| 2 | Gentler wording pass on verdicts and tiers (not scores, not hiding gaps) | "New to you", "4 · Deprioritize", "Nothing to do" read cold at low confidence (fit/copy.ts, targets/copy.ts) | Anyone with low confidence | Now | S | Yes: wording only; keeps "Skip" |
| 3 | "Returning after a break?" first-run branch, with a short returnship explainer and search terms | First run asks only what role I want (firstrun.md); returnships appear nowhere | Returners | Next | S | Yes: static guidance, no server |
| 4 | Gap-closing hints under "Work on these" (how this is usually learned, refresher type, no invented names) | Gaps are listed but give no path (fit.md); no learning feature in README | Returners, career changers | Next | M | Yes if marked as suggestion, not as a fact about the person |
| 5 | Recency-aware gate note and licence-currency reminder | A failed gate forces Skip (fit.md); CPA status after six years is unchecked | Regulated professions returning | Next | S | Yes: a prompt/question, not an invented fact |
| 6 | Returner example in site screenshots and README | Screenshots show Jordan Rivera with no break; copy says "laid off or changing careers" | Prospective returners | Next | S | Yes |
| 7 | Reject undo (already planned) | Low-confidence users misclick; part of issue #8 | Everyone | Next | S | Yes. Already in issue #8 |
| 8 | Mock interview (already planned) | Explaining the gap out loud is my top dread; "Not yet" list | Returners and career changers | Later, but a "tell me about the gap" prompt first | L | Yes. Issue #7 |
| 9 | LinkedIn write-back (already planned) | Fewer manual copy steps for a tired user (linkedin/copy.ts FOOTNOTE) | Everyone | Later | L | Needs care. Issue #6 |
| 10 | Pace mode: "one small thing today" on the Today screen | 20-minute pieces between school runs; "stop and come back" is only a line of text | Part-time job seekers, caregivers | Later | M | Yes |
