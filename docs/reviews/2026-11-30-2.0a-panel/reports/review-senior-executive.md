# Executive search candidate (Robert Klein): review of CareerOS 0.1.4 (2.0a dev build)

## Verdict
I would not use this yet, and I would not send a peer to it. The care in the tone is real and the honesty promises are credible. But the way-in drafts and the first-week plan are written for someone earlier in their career. A search for CFO, interim and board roles runs through people, not postings, and nothing I saw is built for that. Judged on paper, a search consultant would see the "who do you know?" note as a junior template.

## What works
- **The distress and crisis handling is dignified.** The "It's been hard" route opens with "I'm sorry it's been hard. We can keep today small: one step, or none at all" (91). A hopeless message gets a short, non-clinical reply and one button, "Show the support lines" (92). A clearly crisis message gets a fixed reply and a card with 988, Samaritans, Lifeline and Tele-MANAS (93). Emergency services come first and nothing is sold to me. I would not feel managed.
- **The deal-breakers come before any verdict.** The Acme job asks me three plain questions (authorisation, location and office days, pay), with the posting's own words quoted (23). The answers "never go on your resume". "Yes, with adjustments" lets me avoid explaining myself (23). This is how I screen a role.
- **The fit read gives a plain verdict with evidence.** "Apply, with a referral. You have the product background, but nothing shows payments software" (24) is the kind of candour I expect. Each claim links to a fact and to its confirmation status. "Some facts this read rests on aren't confirmed yet" is honest.
- **The draft is honest about what it uses.** It lists its own checks ("Uses no facts about your work, so there's nothing to confirm"), and it has no filler phrases (25, chat.md "Drafts and the way in").
- **A skip is never a verdict on me.** The spec has "It isn't a verdict on you" on every Skip (chat.md, Fit read card). This matters to someone worried about age.

## Findings

| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Network-led search | The way in is built for one ask: "Do you know anyone who works there?" That is a junior's note. A VP Finance asks a named person for a conversation with a board member, a PE sponsor or a search partner. The only follow-ups are "Someone gave me a name" and "Nobody yet". Nothing covers search firms, boards or interim work. | 25; chat.md "The way in, in order" | Add a peer-level, named-person note. Add a "Retained search consultant" path that does not need a posting. Check #357 (Networking coach) first and raise its priority for senior users. |
| 2 | Major | Fit for the level | The whole journey runs from a posting. The first-week plan's second item is "Look at one job you're curious about". A CFO or interim search starts with relationships and often has no posting. I would feel the tool was built for someone applying through portals. | 01; "Not yet" list (no job finding) | Let the plan lead with "Tell two or three people" and make a job optional. Say plainly that this is a posting tool and where a networking search fits. This is an owner question (Q1). |
| 3 | Major | Age signals | The referral ask prints "with N years of experience", counted by code from my dates. For me that is 30 years, which tells a reader my age. The spec gives no way to cap, round or omit it. The facts list also keeps raw dates ("June 2020 - December 2021", "2018" degrees), and I saw no control for trimming old roles. | chat.md referral-ask summary; 02 | Let me switch the years line off or cap it ("20+ years"). I could not tell whether the resume has a date or old-role limiter, because I only saw the plan and facts screens. Treat that as unverified (assumption). |
| 4 | Minor | Tone | "This week, gently", "Do one thing each day that isn't the search" and "Tell two or three people you trust what happened" are kind but a little instructive. A seasoned executive reads them as being handled. The unemployment-insurance line suits a mid-level person, not a former VP with severance. | 01 | Offer a quieter, shorter plan for people who say they are senior. Do not assume money is the worry. |
| 5 | Minor | Tone | Every coach message, including "I'm sorry" and the crisis reply, carries the footer "Written by CareerOS from your facts". On the crisis reply it reads as cold, and it is not literally true there. | 92, 93 | Drop the footer on distress and crisis messages. |
| 6 | Minor | Honesty and polish | On the facts screen, the "Product Manager, Growth" quote is a whole block of the resume, and the "Associate PM" quote swallows a neighbouring role. A search consultant checking my evidence would see sloppy sourcing. These are fixtures, and I assume Claude's real reads are cleaner. | 02 | Check that the quote shown for each fact is only the words that support it. |
| 7 | Minor | Plan fit | The distress route says "Leave out patient details, ID numbers…" and shows the Add resume buttons straight away. The wording suits my sector. But after "hopeless", the buttons are disabled and not re-offered, so the person has no stated way back. | 92, 93 | After the support card, say how to resume ("Whenever you're ready, say so"). |
| 8 | Idea | Polish (my blind spot) | The screens are plain accessibility trees to me here. I know I would judge the app by its look, and a premium feel matters to me. I could not judge visual polish from text captures. | Walkthrough pack | Judge this from the PNGs, not from me. |

## Missing for someone like me
1. Search-firm and board paths: notes to a retained recruiter, a request to a director, and an interim pitch.
2. A way to suppress age signals: the years count, old dates and graduation years.
3. A way to condense 30 years honestly, for example "earlier career" as a single line.
4. A posting-free start, so the search can begin from my target roles and my network.
5. Executive and board formats for the resume. I could not check this from my routes.

## Questions for the owner
1. Is a networking-led, posting-light senior search in scope, or is CareerOS a job-posting tool that happens to include networking? The answer decides how much of findings 1 and 2 to treat as gaps.
2. Should "N years of experience" in the referral ask be something the person controls? The honesty rule (counted from dates) and the age concern pull in different directions.
3. Is a fixed footer on distress messages intended, given that the whole reply is fixed text?

## How I reviewed
I read PROTOCOL.md and the walkthrough pack for routes 01, 02, 91 to 93 and the Acme files 23 to 25, and I checked open issues. I did not run the app or open the browser. I did not open the PNGs, so every visual judgement is unverified. I judged what Claude would write from the fixtures and the spec (chat.md, "Drafts and the way in" and "Deal-breakers first"), not from live answers. I did not read `app/src/ai/tasks/` or the copy files separately; I relied on the captured text. I have not seen the resume output, so I cannot say what a search consultant would say about it. I ran only read-only commands, and I did not read `my-trial/`.

Files:
- docs/reviews/PROTOCOL.md
- docs/reviews/2026-11-30-2.0a-panel/walkthrough/
- docs/specs/chat.md
