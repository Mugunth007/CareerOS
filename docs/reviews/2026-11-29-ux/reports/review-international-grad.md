# Li Wei (F-1/OPT data science grad): paper review of the CareerOS 2.0 PRD

Reviewed on paper only. I did not open `my-trial/` or the browser. I read PROTOCOL.md, v2.md, prd-decisions.md and design-decisions.md. I skimmed none of the prototype HTML, so I can say nothing about its flows.

## 1. My situation and week-one needs
I'm 24 and finished a master's in data science. I'm on F-1 OPT with a 90-day unemployment clock. I have two internships and some class projects, and I need an employer who will sponsor an H-1B.

In week one I need five things:
- A profile that makes my projects and internships count as evidence.
- A fast read on each job that says whether it sponsors.
- Honest "skip" advice, so I stop applying to everything.
- A visible count of days left and next steps.
- A plain explanation of how US hiring works for someone like me.

## 2. Feature table

| Feature (release) | Rating | Why / timing |
|---|---|---|
| Resume read, Facts found card, quotes (2.0a) | Must have | Turns my thin history into checked evidence. Timing OK. |
| Fit read with Apply, Apply with referral, Skip (2.0a, via 1.x) | Must have | This is the focus I need. |
| Deal-breakers first, work authorisation as #1 (9.9; 2.0b) | Must have | The single most important feature for me, but it is late. I need it in 2.0a. |
| "Question for you" card: "With sponsorship" (6.5) | Would put me off, as written | I'm not asking for sponsorship "with" anything. I need it later. See section 3. |
| Chat with Career coach (2.0b, Claude-written) | Nice to have | I'd use the guided engine now. Chat is gated on a spike. |
| Batch read of 10 links (2.0a) | Must have | I'm tempted to apply to everything, and this lets me triage 10 at once. |
| Gaps across jobs, learning plan (2.0b) | Nice to have | Useful, but learning must not replace applying while my clock runs. |
| Skill coach (2.0b) | Nice to have | Same reason. |
| First-week plan (2.0b) | Wouldn't use | It is aimed at laid-off people, not new grads. |
| Tailored resume, Word/PDF (2.0a) | Must have | I need it in week one. |
| LinkedIn edits, findability (2.0b) | Nice to have | Helpful, not urgent. |
| Draft "who do you know?" notes and contacts (2.0b) | Nice to have | I have almost no US network, so this helps less than a career-fair or alumni route. |
| Recruiter-screen prep, stories, pitch (moved to 2.1) | Nice to have | Screen prep would matter once I get calls. That is probably after my first 3 weeks. |
| Recruiter flags (short jobs, gaps) | Wouldn't use | My internships are short by nature. It could scare me if it flags them. |
| Wellbeing card (fixed lines, 5 countries) | Nice to have | I'm anxious, but I'd want something gentler than a crisis card. |
| "Done so far" on Today | Nice to have | A little calm helps. |
| Sample conversation (Jordan Rivera) | Nice to have | Lets me test with no data given. |
| Delete and backup, data stays in my Claude account | Must have | I'm sharing visa details. |
| Mock interviews (2.1) | Nice to have | I'd want them, but later. |
| Offers and negotiation (2.2) | Wouldn't use | Not yet. |

## 3. First session and typical day

**First run.** The welcome offers "Just laid off", "Been searching a while" or "Changing fields" (6.2). I'm none of these. I'm a new graduate on a visa clock. Section 3 says new graduates and international students "stay in Later", and section 14 only promises not to block them. I would feel the product wasn't written for me, and I'd skip the question.

**Sponsorship.**
- 9.8 says coaches won't interpret "visa rules" and will point to a professional. I'd accept that for legal advice. I would not accept it for "does this posting sponsor?"
- 9.9 does list "work authorisation and sponsorship" as deal-breaker #1.
- The Question card offers "Yes, No, With sponsorship", and says sponsorship "counts as a No if the posting says it doesn't sponsor". That is half right. My real question is "Will they file an H-1B for me?" and the posting often won't say.
- Owner decision 3 says my deal-breaker answers never go to Claude, and anything I type about a visa does. That is reassuring about the answers. But I'd be nervous about typing my status in chat. PRIVACY.md will matter to me.
- 9.7 and the "Does not" rules mean coaches never reason about nationality. I'd ask for the opposite, narrowly: sponsorship is a fit factor for me.

**Skip.** Section 5 principle 5 and decision 3 say every Skip carries "A skip means this posting asks for things your facts don't show yet. It isn't a verdict on you." That line is wrong for my main Skip reason, "won't sponsor". That skip is about the employer, not my facts. Used there it reads as hollow. Worse, a skip still feels like a door closing, and I'd probably apply anyway. The line does help for ordinary gaps.

**Years of experience.** The design decision makes years "a gap, not an automatic Skip". That's good for me. I have about 1 year of internships, and a hard Skip on "3+ years" would shut out nearly everything.

**Typical day.** Chat is how I come in. The Jobs table is what I'd use daily (owner decision 12). The "way in" principle (7) says "ask your network who they know at Acme". I have no network. A career-fair contact, alumni or the university career office would be my route. I'd get stuck there. Section 6.5's "meanwhile search step each week" in learning plans helps against stalling.

**Clock.** I find no mention of a day count or the 90-day OPT limit anywhere. Today shows done-so-far counts, not a deadline. This makes me anxious. I'd give up on it as my main tracker.

## 4. Missing, and what I'd cut

Missing:
- Sponsorship read per job. Not the visa advice, just what the posting says: "sponsors", "doesn't sponsor", "silent".
- A 90-day OPT clock with the deadline. I'd say STEM OPT extension and E-Verify belong here too. These come from my own facts, entered by me.
- Plain explanation of US hiring for newcomers, and of how a thin profile can still count. Class projects as evidence need their own card type.
- "How many jobs should I apply to this week?" The question is in 7 for "Search strategy", but the answer isn't defined. I need it, because I'll otherwise apply to everything.
- A "Skip" variant that names the real reason (employer won't sponsor) separate from the skills-gap wording.
- Alumni and career-office routes as a way in.

Cut or delay: First-week plan for me, recruiter flags (hide for internships), and Offer and Interview coaches. I'd delay all of those without regret.

## 5. Trust

I would trust:
- Nothing confirmed until I say so.
- Quoted facts.
- Checked sentences, with the "Checked against N facts" line (design decision 3).
- Data stays in my Claude account. No server.
- Fixed, non-Claude wording for crisis lines.
- Footers saying who wrote a message (design decision 4).

I would distrust:
- "This is Claude" ambiguity before the coach runtime ships. The footer fixes it.
- Anything I type about my visa going to Claude (decision 3). It needs a plain warning at the moment I type it.
- A coach that sounds sure about sponsorship. A wrong "sponsors" is worse to me than no answer.
- "Delete my data" has to be easy and tested.

## 6. Top 5 improvements, ranked

1. **Sponsorship signal on every job (section 9.9, 6.5).** Show "Sponsors / Doesn't / Posting is silent" as the first line of the fit read, with the exact quote from the posting. Change the Question card to "Do you need sponsorship? Yes, No" and treat a stated "no sponsorship" as Skip. Move it into 2.0a.
2. **A Skip reason that names the cause (principle 5, section 16 decision 3).** Use the fixed gap line only for skill-gap skips. For no-sponsor skips, say "This employer says it won't sponsor. That isn't about you."
3. **Welcome for new graduates and visa holders (6.2, section 3).** Add a fourth button, "Just graduated, on a visa", with a short setup: OPT start date, a day count, and a plain explanation of the hiring steps. Hold it to my entering the dates myself, so there's no invented immigration advice (9.8 stays).
4. **A weekly focus number (7, Search strategy; Today).** Give a fixed, code-written "apply to these 5, skip these" shortlist from my read jobs, with tiers and no score. This is the focus I came for, and it should arrive with the batch read in 2.0a.
5. **Projects and coursework as evidence (6.5 Facts found).** Group them as "Projects" and "Internships" with their quotes, and let the fit read cite them. Add a card line such as "Your project X backs this requirement". Pair it with alumni and career-office routes in the way-in order (principle 7).

I'd come back tomorrow only if the sponsorship read and the clock are there. I'd tell a friend on OPT once they are, and not before.
