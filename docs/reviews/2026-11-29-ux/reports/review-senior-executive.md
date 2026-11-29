# Robert Klein, former VP Finance: paper review of the CareerOS 2.0 PRD

I read the PRD (`v2.md`), `prd-decisions.md`, `design-decisions.md` and the review protocol. I did not open the clickable prototype, so every judgment here is from the text. I did not open `my-trial/`.

## 1. My situation and my first week

I'm 54 and I was let go after nine years as VP Finance at a Chicago healthcare company, in a restructuring. I have 30 years behind me. I'm weighing CFO roles, interim work and advisory boards. My search runs through people: warm introductions, search firms and board contacts. I don't use job boards.

In week one I need five things:
- A CV that condenses 30 years honestly, with the early years cut short and no dates that give away my age.
- Help with how I describe the restructuring to people.
- A way to decide between interim, board and CFO paths.
- Drafts to my network that read as written by a peer.
- A way to track conversations, not postings.

## 2. Feature table

| Feature | Release | Rating | Why |
|---|---|---|---|
| Career coach chat (§6, §8) | 2.0a side panel, 2.0b front door | Nice to have | I'll ask real questions, but only if the answers sound like a peer. "Short by default" (§5.6) is right. |
| First-week plan (§6.2) | 2.0b | Nice to have | Welcome. The answer I need ("what do I tell people?") is in §7 at 2.0, but the plan card comes late. |
| Welcome question, "Just laid off / Searching / Changing fields" (§6.2) | 2.0b | Would put me off, slightly | It's a gentle idea. But a "Just laid off" button, then a plan for the first week, reads as a junior's tool. I want to skip it. The PRD says it can be skipped. |
| Resume intake and Facts found card | 2.0a | Must have | I have to confirm 30 years of facts before I trust any output. The grouping by role helps. |
| Fit read, Apply, Apply with a referral or Skip | 2.0a | Nice to have | I rarely apply to postings. It's useful for a CFO posting from a search firm. |
| Deal-breakers first (§9.9) | 2.0b | Must have | Location, work authorisation and a pay floor matter to me. Using only my own figure is right. |
| Years of experience as a gap, not a Skip (`design-decisions` 1) | 2.0b | Must have | At my level a "minimum years" rule is meaningless, and this avoids a false Skip. |
| Way-in next step (§5.7) | 2.0 | Must have | This is the only feature aimed at how I search. I'm glad it names a kind of route and not an invented person. |
| Contacts (§11.1, decision 4) | 2.0b | Must have, but thin | Name, company and a fixed "how you know them" list is too little. See section 4. |
| Draft messages, "who do you know?", referral ask, follow-up (§9.10) | 2.0b | Must have | Word limits, one ask and an easy way out are what I'd tell a junior. The filler-phrase list is welcome. |
| Tailored resume, Word/PDF | 1.x, in 2.0 | Must have | Nothing in the PRD says it can produce an executive CV, a board bio or a two-page leadership format. See section 4. |
| Leave-outs (§7, decision 3) | 2.0b | Must have | This is how I drop the 1990s roles. The PRD says nothing about dates or graduation years. |
| Flags a recruiter will see (§6.5) | 2.0b | Nice to have | Not relevant to my history, but fine. |
| LinkedIn edits and findability | 2.0b | Nice to have | I want my headline to match the CV. |
| Skill coach, skill map, gaps, learning plans | 2.0b | Wouldn't use | I'm not learning Kubernetes. It's a tech-person feature. It's fine if I can ignore it. |
| Pitch, "tell me about yourself" | 2.1 (moved) | Must have | A 54-year-old explaining a restructuring needs this in week one. 2.1 is too late. |
| Interview stories, screen prep | 2.1 (moved) | Nice to have | I'd use stories for board interviews. The timing is acceptable. |
| Mock interviews | 2.1 | Wouldn't use | A "hiring-manager persona" is not my level of conversation. |
| Batch read of 10 links | 2.0a | Wouldn't use | I don't hold 12 links. |
| Offer comparison, equity, vesting, bonus | 2.1 and 2.2 | Nice to have | I'd want an executive package comparison: base, bonus, long-term incentive, severance. |
| Wellbeing card | 2.0 | Nice to have | I'd skip it. But the worry is real and I'm glad it's there. "Months of rejections" as a chat prompt would put me off if it appeared unasked. |
| Backup, delete, conversations in my account | 2.0 | Must have | Without them I wouldn't enter my history. |
| Today, "Done so far" counts | 2.0 | Would put me off | Counts of "drafts copied" and "jobs read" read as a game. Executives measure conversations held. |
| Sample with Jordan Rivera | 2.0b | Nice to have | A sample with a senior profile would show me the product is for me. |

The release timing mostly works. It fails on the pitch (2.1) and on the executive CV format, which is not scheduled at all.

## 3. First session and a typical day

**Welcome.** §6.2 says "One question, as buttons: 'Just laid off', 'Been searching a while' or 'Changing fields'." I would press the first, then be told "A verdict never comes before someone has been asked how they are." That's a considerate rule for others. For me it's friction. I'd want to type "I'm a CFO candidate, here is my CV" and move on.

**Resume intake.** The "Facts found" card with a quote per fact is the honesty promise doing its job. I'd read it carefully. Thirty years of roles will produce dozens of facts, and the PRD doesn't say how I confirm 40 or more quickly. "Confirm group" helps. My worry is that old roles pile up and I'm forced to review 1994.

**Pasting a job.** The PRD's centre of gravity is a posting: "within five minutes of choosing to look at a job, the person gets an honest fit read" (§1). My typical day is the opposite. I get a call from a search consultant about a CFO role with no link. I'd have to paste text from an email, which §9.3 treats as "data". That's fine for safety, but I'd feel the tool wasn't made for me.

**The Skip line.** "A skip means this posting asks for things your facts don't show yet. It isn't a verdict on you." I'd find it faintly patronising. I'd still read it as honest, and I accept it.

**A typical day.** The PRD's day is: open chat, read a job, get a way in, draft a note, track status. The steps are reasonable. But Today and Jobs are built around postings and counts. My day is "call Ellen, who sits on a hospital board, then follow up with a search firm". That belongs under contacts, which §11.1 limits to a name and company, with "the free-text sentence about the contact … not stored" (`prd-decisions` 4). So I can't record why the conversation matters or what I promised. I'd leave and use a spreadsheet.

**Polish.** I'd judge on look and feel. The PRD describes a chat with chips, dashed "unconfirmed" markers, status lines and a "check mark" on every message. That may be reassuring or cluttered. I can't tell from the text. Under `design-decisions` 3 the gutter is off by default and each message ends "Checked against 4 of your facts, 1 unconfirmed". I like that.

**Where I'd give up.** If the first resume I get is a one-size-fits-all bullet format, I'm out. Nothing in the PRD promises an executive layout.

## 4. What is missing, and what I'd cut

**Missing:**
1. **Executive CV format.** A condensed career summary, board and advisory sections, and early roles collapsed to one line. §6.5 only lists "Resume: the tailored resume with its marks and counts".
2. **Age-aware presentation.** The PRD handles dates under "Leave-outs" (decision 3) and §9.7 says coaches never advise "lying about dates". I want the honest version: show the last 15 to 20 years in detail, collapse the rest, drop graduation years. This is legitimate and common. Nothing says the tool offers it, and `design-decisions` 1 on years of experience shows the tool counts years from dates.
3. **Search-firm and board relationships as first-class.** Contacts need a type (search consultant, board chair, former colleague), a last-contact date and a free note I write myself. A note stored only in my account breaks no promise.
4. **Interim and board paths.** §7 lists "Interim, board or VP?" as one question. I need a path with its own next steps: how interim engagements are won and how a board bio differs from a CV.
5. **A senior pitch.** It's 2.1 now.
6. **Describing the restructuring.** §7 has "What do I tell people about what happened?", but only inside the First-week plan.

**Cut or defer:** batch reading, mock interviews with a persona, and the "Done so far" counts, none of which I'd miss. The Skill coach can ship, but it should not shape the default view.

## 5. Trust

**Would make me trust it:**
- "Coaches can't create, confirm, reject or edit a fact" (§9.1).
- The rule that pasted text is data (§9.3).
- Fixed numbers, never "from memory" (§9.4, §9.5).
- Data stays in my Claude account with no server (§1).
- Deal-breaker answers never go to Claude (`prd-decisions` 3). That matters because pay floor and work-authorisation answers are sensitive.
- Honest "Apply now; referrals are rare" (§5.7).

**Would make me doubt it:**
- "A cheap quick-tier classifier reads each sentence" (§9.2.7). Another model reading my career story is a second reader I did not choose. The PRD does not say whether it sees my facts.
- Sentences "removed" without my seeing them. §6.4 says "I left out a sentence that wasn't backed by your facts". That keeps promise 1, but I may feel the tool is hiding things from me.
- The 2.0a to 2.0b rebaseline (`prd-decisions` 1). The chat is Claude-written only in 2.0b, gated on the phase 0 spike. Until then the "coach" is templates. The footer "Written by CareerOS from your facts" (`design-decisions` 4) is honest. But a template pretending to be a conversation would put me off, so I'd rather it said so plainly.
- Age and protected traits. §9.7 says age is "never part of a coach's reasoning about fit". That's good. I'd still want to know the drafts don't show my age through "total years". `prd-decisions` 10 ("Drafts show total years only if the person adds them") is the best line in either document for me.

## 6. Top five improvements, ranked

1. **Add an executive CV and board bio format to the Resume card, and show it in the sample.** It changes §6.5 (Resume), §7 (Resume row), §10 (`writeResume`) and Appendix A. Without it the product fails my main need.
2. **Make dates and early-career collapse a named feature.** Show the last 15 to 20 years in detail, merge earlier roles into one line, and leave off graduation years, all as my choice and with the honesty rules intact. It changes §7 (Resume), §9.7, decision 3 and §10 (`leaveOut`).
3. **Make contacts a real relationship record.** Add a type, a last-contact date and a free note I write that stays in my account, with a "next touch" in Today instead of counts. It changes §6.5 (Contact), §11.1, §7 (Networking), `prd-decisions` 4 and 12.
4. **Bring the pitch and the restructuring story back into 2.0b, and give direction its own path.** Interim, board and CFO should each get their own next steps. It changes §7 (Strengths and my pitch, Direction and change), §13 and `prd-decisions` 2.
5. **Let me skip the first-run welcome and open on a senior sample.** Add a "Search-led by network" option at first run next to the job-first path, and a Jordan Rivera-style sample at my level. It changes §6.2, §6.1 (empty conversation) and Appendix A (Sample).
