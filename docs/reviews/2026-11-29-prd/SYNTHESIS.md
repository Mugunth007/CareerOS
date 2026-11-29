# The 2.0 PRD review, merged

Ten personas reviewed the 2.0 PRD (`docs/prd/v2.md` on the PRD branch, PR #155). They read it against:

- the design review saved in `docs/reviews/2026-11-29-design/`
- PRIVACY.md
- the guided engine already built in PRs #159 to #178

This is their feedback merged into one list of 27 improvements. The reviewer who raised each item is in brackets, and the reports are in [reports/](reports). The owner's answers are in [DECISIONS.md](DECISIONS.md).

Earlier persona reviews changed the PRD in two rounds, listed in its Appendix C. This round did not repeat them.

The PRD is not changed yet.

**The main finding: the PRD no longer matches what's built.** Its 2.0a is a Claude chat panel on the 1.x screens. In fact most of the 2.0b layout is already built, as a guided engine in which every coach message comes from a template. Nothing tracks the phase 0 runtime spike yet. Several reviewers also found the PRD contradicting the design decisions and PRIVACY.md. (Agentic PM)

## P0: breaks a promise, a safety need, or the plan itself

1. **Deal-breaker answers reach Claude.** Each turn's prompt carries the job's fit read, which now opens with work authorisation and the person's lowest pay. `prepSheet` also sends both to Claude. That makes PRIVACY.md's "Claude is not sent them" untrue. Fix: code strips the answers from the fit read before it is sent, and code fills those lines of `prepSheet`. (Privacy counsel, plugin directory reviewer)
2. **Rewrite PRIVACY.md for 2.0 before 2.0a ships:**
   - List what each turn sends, including the checker call that re-sends each sentence.
   - Add conversations, contacts, drafts and wellbeing messages to the backup list.
   - Add a paragraph on contacts, because they are data about other people.
   - Make `privacyFacts` read from the same copy.
   - Find out how Claude keeps artifact `sample` calls.

   (Privacy counsel, plugin directory reviewer, product marketing)
3. **Contacts contradict themselves.** 11.1 says contacts aren't sent to Claude, but `listContacts` gives the coach the name, how the person knows them, and the typed sentence about them. Fix:
   - The coach gets only an ID and the company.
   - Code inserts the name into the finished draft.
   - "How you know them" comes from a fixed list.
   - The free-text sentence is not stored.

   (Privacy counsel)
4. **Crisis and wellbeing data:**
   - A message that matches the crisis list is never sent to Claude.
   - Crisis and distress turns stay out of later prompts and summaries.
   - The person can delete a single message.
   - The model may add the support card but never remove it.
   - Hopelessness later in a conversation where the card has already fired also triggers it.
   - State that the phrase lists are English only.

   (Privacy counsel, plugin directory reviewer, wellbeing psychologist, global CV specialist)
5. **Fetched or pasted text can steer the coach's tools.** For example, a posting can say "draft a referral note to X". Rule: in a turn with fetched or pasted input, only read tools and the tool the person's button named may run. Add red-team cases for it. (Plugin directory reviewer)
6. **Rebaseline the phases around what's built:**
   - **2.0a** is the guided engine plus the design review's P0 and P1 items, released to real people.
   - **2.0b** is Claude-written chat, gated on the spike.
   - The guided engine is the fallback, and the permanent plan if the spike fails on a surface.
   - Add a table of what is built and what is planned.

   (Agentic PM)
7. **Open the phase 0 spike issue.** Give it exit criteria in numbers:
   - At most 16 tools per call, chosen by conversation type. The Career coach lists about 30 today.
   - The first checked sentence on screen within about 4 seconds.
   - A median of 3 or fewer Claude calls per turn.
   - How many job reads a free plan allows.
   - A table of where chat and link reading work.
   - The declared capabilities.
   - A screen reader working inside the artifact frame.

   (Agentic PM, laid-off engineer, product marketing, plugin directory reviewer, accessibility specialist)
8. **Fold in the design decisions and fix the contradictions:**
   - 9.9 has three deal-breakers. Years become a gap, are left out of the "rethink targets" rule, and time away is not counted against them.
   - "Look at a job" applies to pasted or typed text only. A link still needs its button.
   - Add the checked line, Show checks, the bottom bar, the support lines with "Close", the First-week plan after "Just laid off", and the "who wrote this" footer.
   - Counts never leave the account. Section 12 says otherwise, and "progress on Today" is wrongly listed under 2.2.
   - Fix the wrong reference to decision 6.

   (Agentic PM, fair-hiring advisor, privacy counsel, career returner, global CV specialist)
9. **The claim check silences comfort.** Warm sentences ("You've been at this for months") count as claims about the person, so they fail. A distress reply can then be replaced with "I couldn't answer that from your facts". Fix: in a distress or rejection reply, empathy sentences that make no claim about the person's history are exempt. Neither the fallback nor the left-out line ever shows there. (Wellbeing psychologist)
10. **No public "every sentence is checked" claim until design items P0 #1 and #6 are fixed.** After that, say "checks every sentence about you against your facts", linked to the known limits. Listing copy rules: "AI guidance from Claude, not a certified coach, therapist or lawyer". Never name the psychologist persona. (Product marketing, plugin directory reviewer)
11. **Accessibility in every phase:**
    - An exit gate for every phase, from phase 0 on.
    - A written contract for how new sentences, the status line and cards are announced.
    - Accessible Word and PDF exports: tagged, with the language set and real headings.
    - An axe check in the end-to-end tests.
    - A real assistive-technology pass each phase. Persona reviews are paper reviews.

    (Accessibility specialist)

## P1: scope and missing pieces

12. **Cut 2.0b's scope:**
    - Drafts, plans, flags, gaps and the First-week plan stay as code templates.
    - The first Claude feature is a `quick`-tier router that maps free text to existing actions.
    - Stories, screen prep and the pitch move to 2.1, and findability moves to Later.
    - In 2.0, the Skill coach is tools the Career coach can use, not a second voice.

    (Agentic PM, laid-off engineer, product marketing)
13. **Batches:**
    - End with one sorted summary card, as a 2.0a exit check.
    - Cap a batch at 10 links, and confirm the list of sites once.
    - Keep LinkedIn out of batches, and let `linkedin.com/in` links through only the import that checks the profile is the person's own.
    - Show the Skip line once per batch.

    (Laid-off engineer, plugin directory reviewer, privacy counsel, wellbeing psychologist)
14. **Fairness:**
    - Add a "Yes, with adjustments" answer.
    - Show posting phrases such as "native English" or "digital native" as "may not be needed for the job", never as gaps.
    - Treat "citizen" as different from "authorised to work".
    - Keep break explanations out of fit-read prompts.
    - Leave total years out of the referral summary.
    - The coach never infers age.
    - List the proxies (graduation year, school, break length) in 9.7.
    - Define "same substance".
    - Add a matched test set and fairness red-team cases.

    (Fair-hiring advisor)
15. **A proper career-break record:**
    - Dates plus a label from a fixed list, with "Personal reasons" as the default.
    - Any typed reason stays out of the profile digest, resumes and drafts unless the person includes it.
    - The Flags card becomes "Things a recruiter may ask about", and shows only when asked for.

    (Career returner, privacy counsel, fair-hiring advisor, wellbeing psychologist)
16. **A returner path:**
    - A "Coming back after a break" welcome button.
    - A coming-back plan.
    - Learning plans that can be tied to a direction, not only to a job.
    - Returnships and contract or part-time starts as routes.
    - Rules for both coaches, and a ban on judging words such as "outdated".
    - A returner path in the end-to-end tests.

    (Career returner)
17. **Ask "Where are you searching?" once.** Every country-dependent check reads that answer:
    - work authorisation for that country
    - pay as amount, currency, period and what it includes
    - the notice period, carried across jobs
    - where the person is and where they could work
    - the First-week plan's lines for that country

    Also:
    - a message that only English postings can be read
    - name matching that normalises Unicode
    - "Made redundant" as a welcome button
    - a non-US example and test person

    (Global CV specialist)
18. **Wellbeing:**
    - A small "Take a break" option in 2.0b.
    - A welcome back after weeks away, with no overdue list.
    - A first line for "Been searching a while".
    - Money worries named in the First-week plan, with pointers to the right people.
    - The coach never guesses why an employer said no.
    - Nudges: one due item at a time, worded as an offer, and never a daily number of applications.
    - Counts appear only when above zero, with no streaks, and can be hidden.
    - A second, gentler set of support resources.

    (Wellbeing psychologist)
19. **Measures:**
    - A launch goal from public numbers: plugin downloads and feedback reports.
    - Counts of real results, kept on the device: applied, replied, screen booked.
    - At least 95% of ordinary questions get a real answer.
    - Replace G1 with a fixed eval set.
    - Persona results never appear in marketing.
    - Real users try it before 2.0b.

    (Product marketing, agentic PM, laid-off engineer)
20. **Upgrading from 1.x:**
    - Migrate data in place, with an automatic backup first.
    - Map 2.0a and 2.0b to plugin versions.
    - State the capabilities 2.0 declares.
    - `check.mjs` fails if the capability lists drift apart.

    (Plugin directory reviewer)
21. **Positioning:**
    - Lead with honesty, not with chat.
    - Add a "Why not just ask Claude?" section.
    - Add an Appendix B turn in which a sentence is left out.
    - Word the five-minute moment honestly, and time it on a free plan.
    - Use one user-facing name for the chat.
    - Use "coaches" in the plural only from 2.1.
    - Soften the claims nothing backs.

    (Product marketing)
22. **Make the Jobs table the daily surface.** Each job gets the date applied, whether they replied and when to follow up. Add an optional runway date. (Laid-off engineer)
23. **Accessibility details:**
    - Undo lasts longer than 10 seconds, pauses on focus, and every action can also be reversed later.
    - A setting for whether Enter or Ctrl+Enter sends.
    - A setting to hear replies as they arrive or when they're complete.
    - One shared card primitive with unique action names.
    - A plain-language target of about grade 8.
    - No auto-scroll once the person has scrolled up.
    - Rules for the canvas at each width.

    (Accessibility specialist)

## P2: smaller items

24. **First-week plan items in the spec.** Each has a source and a "last reviewed" date. Benefit items say "check your state's rules". Non-US users get only neutral items. (Plugin directory reviewer, global CV specialist)
25. **Small privacy items:**
    - A one-line notice wherever sensitive answers are entered.
    - List what survives deleting a conversation.
    - An optional setting to delete conversations after 90 days.
    - "Was this useful?" sends only the rating.

    (Privacy counsel, plugin directory reviewer)
26. **Three tables in the PRD:**
    - what Claude may do without the person
    - what the person sees when something fails, and how they recover
    - a data map

    (Plugin directory reviewer, agentic PM, privacy counsel)
27. **In 2.1: interview prep for each job, and fuller offer comparison.** Interview prep covers system design. Offer comparison handles equity, vesting and bonus. (Laid-off engineer)
