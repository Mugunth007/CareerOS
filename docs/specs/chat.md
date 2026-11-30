# Conversations

A conversation with the coaches (PRD §6). The coach runtime is not built yet (PRD phase 0), so every coach message is built by code from fixed templates and the person's records, through a `CoachEngine`. The guided engine in `features/chat/engine.ts` is the only one for now.

Claude-written chat (`runtime.ai.chat()`, #272) is behind the `__CHAT__` build flag, which is off in every build: nothing in a conversation calls Claude to write a reply yet.

## Addresses

- `#/start` opens Getting started, the first run (below). Once it is saved it lives at `#/c/conv_start`, and `#/start` goes there.
- `#/c/new` opens a new conversation with the Career coach; `#/c/new?coach=skill` starts it with the Skill coach, which opens with the Gaps across jobs card (see The Skill coach). A coach that is not enabled, or not known, starts the Career coach.
- `#/c/new?job=<targetId>` opens that job's conversation, or starts and saves it at once (one per job; see The job conversation), and the address becomes `#/c/<id>`. With `&then=fit` it also reads the fit; with `&then=follow-up` (from Today) it drafts a follow-up, as "Draft a follow-up" does. A job that is not stored says "This job is no longer in your list."
- `#/c/<id>` opens a stored conversation. An id that is not stored shows "This conversation isn't here any more." with "Start a new conversation".
- "New conversation" (`#/c/new`) always starts a fresh one, also from inside a conversation; `#/c/new?job=<id>` opens or continues that job's one conversation.
- A new conversation is not saved until the person does something: sends a message, picks a starter prompt or attaches a file. Then it is saved with the coach's welcome first, and the address becomes `#/c/<id>` without a new history entry.

## Getting started (the first run, PRD 6.2)

The 1.x step-by-step first run is now one conversation with the Career coach, titled "Getting started", stored under the fixed id `conv_start` (there is only ever one). A new person lands in it from the home address (see [shell.md](shell.md)). Nothing in it is sent to Claude except a resume the person chooses to have read.

- **How are you, first.** The welcome is "I'm the Career coach. …" and "Before anything else, how are things right now?", with the replies "Just laid off", "Been searching a while", "Changing fields" and "Skip for now". The replies can be picked before anything is saved; the pick saves the conversation (with the pick locked) and the address becomes `#/c/conv_start`. There are no starter prompts above the composer.
- Each answer gets a short fixed acknowledgement (copy, never Claude; warm, plain, no praise, no exclamation marks), then "When you are ready, I can read your resume and add what I find to your profile, for you to confirm." with "Add my resume", "See a sample first" and "Just ask a question".
  - Just laid off: "I'm sorry. A layoff is a lot to take in, and it's fine to take this week slowly."
  - Been searching a while: "A long search wears anyone down. We can look at what is worth your time."
  - Changing fields: "A change of field starts from the work you have already done, so we can start there."
  - Skip for now: "That's fine. We can start wherever you like."
- **Add my resume** opens the file picker at once and the coach says how: choose the file, drop it on the conversation or use the paperclip, or paste the text. A file (picked, attached or dropped anywhere on the conversation) or a pasted resume ("Add this to my profile") is read through the profile's own reading (`readResume`, the draft gate, the same notices and Claude errors). While it reads, the status line names the step ("Reading resume.pdf…"), with Stop for a page.
- After a read the coach says what the profile said and "Confirm them now or later. Until you do, a fit read can still use them, and marks them unconfirmed.", then the **Facts found** card (below).
- After the first read that saved facts, once:
  - **Just laid off:** "Here is a plan for this week. Nothing on it is urgent, and the second item is where we look at a job." and the **First-week plan** card, then the questions card. No verdict comes before the how-are-you question: the plan is a checklist, and a fit read only happens on a job the person adds.
  - **Everyone else:** the questions card, then "Got a job you're looking at? Paste the link or the text." A paste goes through the guided engine as in any conversation.
- A read that saved nothing says why in the profile's words, "You can add facts by hand on Profile." and "Open Profile". No plan follows: it comes after facts.
- **See a sample first** says the sample is made up and sends nothing to Claude, offers "Add my resume" and "Just ask a question" again for when the person comes back, then opens `#/sample`. Its "Start with your own resume" returns to `#/start`.
- **Just ask a question:** "Type your question below. I'll say plainly what I can and can't do with it yet." and focus moves to the composer. A question gets the guided engine's honest reply.
- **The questions card** ("Questions for you · What you want next") carries over what the 1.x first run asked first, because the fit read uses it (`assessFit` gets the direction): "What kind of role do you want next?" and "Anything you won't accept? (pay, location, hours)" (hint "You don't need to say why.", from the privacy review). "Save answers" and "Skip for now" save it where the 1.x first run did (`repo.setDirection`; skipped is `{ wants: '', limits: '', skipped: true }`, and skipping keeps an answer already given). Once answered it shows "You want: …" and "You won't accept: …" or "Skipped. You can answer these at any time.", with "Change answers". Not carried over: the three-step stepper, "This takes about ten minutes", "Set up later" (nothing holds the person in setup any more), the "built for" and "unlike pasting into a chat" lines, "Add one job" (the job conversation is #163) and the fit read that started by itself after the first job.

## Facts found

- A card that points at one source and draws its records live, so a fact confirmed, rejected or edited anywhere (Profile, the canvas) shows here at once. The kicker is "Facts found from resume.pdf"; the title counts the facts not rejected: "12 facts, 9 waiting for you" or "12 facts, all confirmed". If the source is removed: "This is no longer in your profile."
- Grouped by role, newest first: each position with the achievements under it, then "More from <source>" for the rest (or "From <source>" when there is no role). Each group heading shows its count.
- Each fact shows what it says, its quote, its state (Confirmed with a check, or Unconfirmed in a dashed outline), and Confirm (unconfirmed only), Edit (opens the fact in the canvas) and Reject (unconfirmed only). They save as on Profile.
- "Confirm group" confirms the group's facts that are in the source's own words, as Confirm all does on Profile; a fact Claude reworded is confirmed one by one, and the group says how many. A group with everything confirmed says "All confirmed".
- Rejected facts collapse into "Rejected (n) · Undo"; Undo brings them back as unconfirmed.
- Focus never drops to the page: after Confirm it moves to that fact's Edit, after Reject to Undo, after Confirm group or Undo to the group heading.
- A read in any conversation now ends with this card. Conversations saved before it keep their "Added to your profile" card.

## First-week plan

- A fixed checklist from copy, never Claude: "Tell two or three people you trust what happened.", "Look at one job you're curious about." (with "Look at a job", which sends that as the person's message and gets the job path that exists today), "Write down your last day and the dates your pay and benefits end.", "Note three pieces of work you're proud of." and "Do one thing each day that isn't the search."
- Only the fourth is adapted, and only by code from a record: with a position that is not rejected, it names the most recent employer ("Note three pieces of work at Northwind Labs you're proud of.") and shows that record's fact chip.
- The plan is its own document (`plans`, model.md), which the card points at. Ticks are saved to it and are there when the conversation is opened again. Today lists the plan too, and a tick there is the same saved change (today.md).

## Wellbeing (PRD 9.6)

- Code checks the person's own words in every message (not pasted material) against fixed phrase lists (`features/chat/wellbeing.ts`), tuned against job-search figures of speech ("this market is killing me", "dying to hear back") with tests both ways.
- Crisis words get a gentle fixed reply and the Support card ("You can talk to someone now": 988 in the US by call or text, findahelpline.com elsewhere, the local emergency number if in danger), and nothing about jobs in that reply. "I'm safe" folds the card to "The support lines stay here if you need them." with "Show the support lines"; that is saved. The same lines are always in Settings, under Support (settings.md).
- Distress that isn't a crisis ("I'm exhausted", "burned out", "overwhelmed") gets a fixed acknowledgement first and a smaller step, never a push to do more; anything pasted with it is still sorted as usual.

## A new conversation

- The heading is "New conversation" and, under it, the coach's role name.
- The coach's welcome: its first line ("I'm the Career coach. I help with jobs, networking, your resume and the first weeks of a search."), then, when the profile has a role, "Your facts include your role as Title at Organisation." with that record's chip, then "For now I can read your resume or a job you paste here, and tell you what the coaches will do."
- The role is one with no end date or "present" first, then the latest start. A rejected role is never named.
- Above the composer, up to three starter prompts chosen by code: "Add my resume" (only when the profile is empty), "Look at a job", "What can you do?". Picking one sends it as the person's message. They are shown only while the conversation has no messages.

## The composer

- Enter sends; Shift+Enter starts a new line. While a read runs, Send becomes Stop when the read can be stopped (a page), and nothing new can be sent.
- `@` typed as the first character opens the coach list instead of being typed.
- What the person typed, under 2,000 characters, is their own words (a blue bubble). Text that came in through a paste is pasted material, whatever it says: a grey quoted block, labelled "Pasted text · material, not your own words" or, for a link, "Pasted link · read only if you choose". Typed text of 2,000 characters or more is treated as pasted, and so is a message that is only a link. Words typed around a paste stay the person's own words.
- A pasted block over 150,000 bytes is refused: "That's too long to keep in a conversation. Paste a shorter part, or add it on Profile or Jobs." The text stays in the composer.
- The paperclip ("Attach a file") takes a PDF, Word or text file and reads it through the same path as Add resume on Profile. A file dropped anywhere on the conversation is read the same way, and "Add my resume" opens the picker. The file shows as a pill with its name and size.

## How the coach answers (the guided engine)

- An open question gets an honest fixed reply: "I can't answer open questions yet. That arrives in a later update of CareerOS." and the "For now…" line, with the starter prompts as quick replies.
- Pasted material is sorted by code, never by Claude, and nothing is read until the person picks:
  - A link: "That's a link. I won't open it until you say what it is." with "Read this job", "Read this page about me" and "Just talk about it".
  - Several links and nothing else (space or line apart): "Those are 3 links. I won't open any of them until you say so." with "Read these as jobs" and "Just talk about it". At most 10 are read.
  - Text that looks like a job posting (section words such as requirements, responsibilities, qualifications, "about the role", "you will", and a first line that reads as a job title; two signs needed): "That looks like a job posting. I read it only if you ask." with "Read this as a job" and "Just talk about it".
  - Text that looks like a resume (section headings such as Experience, Education and Skills on their own lines, date ranges, an email or phone; three signs needed): "That looks like a resume. I add it to your profile only if you ask." with "Add this to my profile" and "Just talk about it".
  - Anything else: "I've kept that as material to look at, not as your own words." and that the coaches can't talk it through yet.
- "Add this to my profile" reads the pasted text as a resume, and "Read this page about me" reads the link, through the profile's own reading (the same checks, notices and Claude errors as on Profile). Then the coach says what the profile said and shows the Facts found card.
- "Read this job", "Read this as a job" and "Read these as jobs" read the job as the Jobs screen does (see The job conversation). "Just talk about it" says open conversation arrives later and the paste stays as material.
- Quick replies lock once one is picked: each stays readable and focusable, the chosen one is pressed, and the pick is saved with the conversation.

## The job conversation (PRD 6.5, 6.7, 9.9)

Nothing here is Claude's words: the job is read by the Jobs screen's own reading (`readPosting`, its checks and its errors), the fit by the job screen's own read (`assessFit`, its checks), and every card and coach sentence is built by code.

- **Reading a job.** "Read this job" reads the link, and "Read this as a job" the pasted posting, through `addTarget` exactly as Jobs does. The status line names the step ("Reading the job page…", "Reading the posting…") with Stop; a stopped read saves nothing ("Stopped. Nothing more was read."). A link to a job already saved is that job: "You already have this job, so I opened its conversation." A read that fails says why in Jobs' words, with "You can still add it on the Jobs screen by its company and role." and "Open Jobs".
- After a read, the coach says "I read it as a job: <Company · Role>. It has its own conversation, so everything about it stays in one place." with the Job card, then that job's conversation opens and reads the fit.
- **One conversation per job.** Its topic is the job, its title "Company · Role" by code (never from the first message), and it is listed under Jobs in the rail. It is saved when it opens, starting with "This conversation is about this job. Its fit read, and anything else about it, stays here." and the Job card, and, for a job read before on Jobs, its Fit read card. "Talk about this job" (on Jobs, on a Job card elsewhere, on the Batch progress card) opens it, the same one every time.
- **Several links.** Read one at a time, "Reading job 2 of 4…", with Stop. Each job read is its own Job card as soon as it is read, and each failure says why; Stop keeps what was read. A **Batch progress** card ends it: "2 of 3 read as jobs", each job with "Talk about this job", "1 couldn't be read; the reason is above." and, when stopped, how many were not read. No fit is read for them until their conversation is opened. The batch is a run (`readJobs@1`, docs/specs/model.md, Runs), one step per job, saved after each, so only one batch reads at a time: starting another while one reads, here or in another tab, says "Another set of jobs is being read, here or in another tab. Wait for it to finish, then try again." One pasted job is not a run.
- **Continue.** If the page closed partway through a batch, its conversation shows a card when it next opens: "Reading these jobs stopped partway. 3 of 7 are done." with Continue and Leave it, drawn live from the run. Continue reads only the jobs not read yet, each its own Job card, then the Batch summary for the whole batch. Leave it ends it there ("Left as it was. 3 of 7 read."); what was read stays. After an update that changed how a batch reads, the button says Start again instead, and the rest is read from the start.
- **The Job card** draws the saved job live: company · role, where and pay, the must-haves (must-have and core requirements, tagged "Must-have") and "Nice to have" (also listed). Actions: "Read my fit" in the job's own conversation, "Talk about this job" anywhere else; "Open" (the job screen in the side panel); "Remove" (the job, its posting, fit reads and resumes, as on Jobs, without asking), which leaves "This job is no longer in your list." and "Removed <title>, with its fit read and resumes." with Undo, which puts all of it back while the conversation is open.
- **Deal-breakers first.** Before any verdict, code checks the four in PRD 9.9 order, each only when the job raises it (`domain/dealBreakers.ts`):
  1. Work authorisation: a must-have about it. Only the person can say.
  2. Location and office days: a must-have about relocation, on-site days or location, else where the job says it is, unless it is fully remote. Only the person can say.
  3. Years of experience: the first must-have or core requirement that asks for a number of years ("5 or more years", "8+ years", "3-5 years" counts 3). Counted by code from the dates of the person's roles that are not rejected, overlaps once, "present" to today. Enough is met; too few is not met; when a role has no dates (or none do) and the count falls short, the person is asked.
  4. Pay: the posting's range against the lowest figure in the person's own "Anything you won't accept?" answer (the posting never sets it, PRD 9.5). The top of the range at or above it is met; below it is not. Hourly against yearly, or a different currency, can't be compared, so the person is asked, as they are when they gave no figure.
- **Question for you.** The first unknown deal-breaker is asked, one at a time: "Before your fit, one thing your profile doesn't show yet." and the card: the job's words ("Acme lists this: Chicago, IL (hybrid…)", "Acme pays …"), "Can you meet this?" (or "Can you work there, on those terms?", "Do you have this much experience?", "Is that at or above the lowest pay you'd take?"), Yes and No, and "With sponsorship" for work authorisation. "Your answer carries over to other jobs that ask the same, and never goes on your resume." Answers are kept with the job screen's answers (`keepAnswer`): work authorisation once for all jobs, the rest by their words (place by the job's location words, pay by the posting's pay words). They are listed and forgotten on Profile. Once answered the card says "You said: Yes." with "Change your answer"; an answer applies to every job at once, and answering the last question goes on to the fit.
- **A failed deal-breaker is a Skip**, whatever the skills, and Claude is not asked: the Fit read card, then "<what> is a deal-breaker here, so I stopped there instead of reading the rest."
- Otherwise the status line says "Checking deal-breakers, then 4 requirements against your facts…" and the fit is read as on the job screen (`runFit`): no profile says "Add your resume first…" with "Add my resume"; a job with no requirements says to open it and paste the posting; Claude's errors are said in its words.
- **One verdict everywhere.** The Fit read card, the job screen, Jobs (the tier, reason and next step the app sets) and Today take the verdict from one function, `jobVerdict` in `domain/dealBreakers.ts`: a failed deal-breaker is Skip, an unknown one means no verdict until it is answered, else the read's own. The deal-breaker words (names, notes, questions, the skip line, "A deal-breaker isn't met: …") are shared in `features/messages.ts`.
- **The Fit read card** is drawn live from the job, the answers and the latest read:
  - "Deal-breakers, checked first": each one by name (Work authorisation, Location and office days, Years of experience, Pay), the job's words and how it was settled ("you said yes", "7 years, counted from the dates of your roles" with chips for up to three of the roles counted, "at or above your lowest figure of $140,000"), and Met or Not met in words, or "Not answered yet".
  - The verdict in words, "Apply", "Apply, with a referral" or "Skip this one": a failed deal-breaker makes it Skip; while one is unknown there is no verdict, and the next step says "Answer the question about a deal-breaker first: Read my fit asks it."; else it is the read's own. Skip is neutral grey, never red, and always has the line "A skip means this posting asks for things your facts don't show yet. It isn't a verdict on you."
  - The reason: for a failed deal-breaker "A deal-breaker isn't met: <what>."; else the read's checked reason, with chips for up to three records the read rests on.
  - Up to three gaps from the read, tagged "Must-have" or "Nice to have", and "Related work" when the read found it partly or in another setting.
  - The next step, the way in (PRD principle 7): for a job applied to and due a follow-up (the same rule as Today, `domain/followUp.ts`: the day the person set has come, or a week since applying, or the day applied isn't known), "Follow up on your application if you haven’t heard back." with "Draft a follow-up"; else a contact the person added at the company (a saved contact whose company is the job's, ignoring case, punctuation and "Inc", "Ltd" and the like, then the contact named on the job on Jobs): "Ask <contact>, the contact you added, …" with "Draft a referral ask"; else "Ask your own network who they know at <company>. If nobody, an informational chat with someone there is next, and applying cold last." with "Draft a "who do you know?" note". For a Skip, "Put this time into a better-fit job. Your answers are kept for the others."; with a must-have still to answer, "Answer the question about a must-have below first." The draft buttons show only with a verdict that isn't Skip (the follow-up whatever the verdict). See Drafts and the way in.
  - Actions: "Open" (the job screen, with the fit read and the resume, in the side panel), "Tailor a resume" (the job screen, where the resume is tailored) and "Ask the Skill coach about a gap". "Ask the Skill coach about a gap" switches at once, with no hand-over card, because the person chose it (see The Skill coach).
- **After the card**, the coach's sentences are built by code from the read and the records, each citing the record it names, and go through the claim check like any coach message: "The read rests most on your role as <title> at <organisation>." (or the skill, achievement or fact a met requirement rests on), "The nearest you have to one of their asks: …" for related work, "Some facts this read rests on aren't confirmed yet. Confirming them makes it firmer." and "The gaps on the card are where to look before you apply." A sentence citing a fact rejected since the read is left out, with the left-out line; the rest end with "Checked against N of your facts".
- Another must-have the read could not show (a licence, a clearance) is asked after the card: "One more must-have your profile doesn't show. Your answer changes the read above at once." with its Question for you card.

## Coaches

- The registry (`features/chat/coaches.ts`): Career coach (the default) and Skill coach are enabled; Interview coach is listed as "Coming in 2.1" and can't be picked. Each has a role name, an initial, a colour through `data-coach`, and a scope line under its name in the list.
- Every coach message shows the coach's name and an info button ("About the Career coach") that opens the canvas: "This is Claude, following CareerOS's instructions in the role of a career coach. It isn't a person.", what it leads and hands over, and that everything it says about the person is checked against their facts first.
- Switching coach in a saved conversation adds a divider, "Skill coach joined. It sees this conversation.", and the coach's first line. The next message goes to that coach, and the coach picker in the composer shows it. In a new conversation, switching changes who welcomes the person.

## The Skill coach (PRD 6.5, 6.6, 8.2)

Everything here is code over the saved jobs, their latest fit reads, the answers about must-haves and the records. Nothing is sent to Claude, and no card or sentence names a course, a provider or a link: the coach has no source for one. Its messages and cards are in its own colour (`data-coach="skill"`).

### Hand-overs

- A coach suggests a switch only with a **Hand-over** card: "The Skill coach is best for this.", "It maps skills to your jobs and makes learning plans. It will see this conversation.", with "Switch" (in the Skill coach's colour) and "Stay". Once one is pressed, both stay readable and focusable, the chosen one pressed, and the pick is saved.
- The Career coach offers it when the person asks what to learn: the reply "What should I learn first?" (a starter prompt for the Skill coach, and offered after "What can you do?"), or the person's own words matching a fixed phrase ("what should I learn", "what do I study", "learn first", "learning plan", "skill gaps", "gaps across", "which skills should I"). Nothing else in free text is understood; any other question still gets the honest reply. It says "Learning plans are the Skill coach's job, and it can see all of your saved jobs at once." with the card.
- **Switch:** the divider "Skill coach joined. It sees this conversation.", then the Skill coach answers the waiting question at once (the Gaps across jobs card below). The conversation's coach becomes the Skill coach.
- **Stay:** the Career coach answers in its own scope, so it is never a dead end: "Short version: of what your saved jobs ask for, <the top gap> comes up most often." (or that no fit read has found a gap yet), "The Skill coach can make a learning plan whenever you want." and the reply "Switch to the Skill coach".
- "Ask the Skill coach about a gap" on a Fit read card, and "Switch to the Skill coach", switch directly: the person chose it.
- Asked of the Skill coach itself, the same question gets the Gaps across jobs card with no hand-over.

### Gaps across jobs

- Computed by code from every saved job with a fit read: a requirement is a gap when the job's latest read found it "New to you" or "Partly". Left out: standard wording, requirements the read met (or met in another setting), must-haves only the person can say (work authorisation, relocation, on-site days, location, travel, notice) and must-haves the person said yes to.
- The same requirement in two jobs is one gap when its words match, ignoring case, punctuation and spacing. Each gap says how many of the jobs read ask for it: "Must-have in 4 of 6 jobs" (a must-have or core requirement), "Nice to have in 2 of 6 jobs", or both; a job that lists it both ways counts once, as a must-have.
- Must-haves first: most jobs as a must-have, then most as a nice-to-have, then by words. At most five are listed; the rest are counted ("2 more gaps are on your jobs' fit reads."). Saved jobs with no fit read are said, not counted ("1 saved job has no fit read yet, so it isn't counted.").
- **The kind of each gap**, written out (colour only repeats it), by these rules in order:
  1. **Related work** when a fit read found it "Partly" or "Transferable" and rests on a fact to describe: the first achievement it cites that is not already "your words", else its first position, never a rejected fact. This is the same fact the fit read's "Describe this in your own words" link opens (`domain/related.ts`).
  2. **Needs a role to get** when its words ask for time in a role: a number of years, "years of", a track record, "proven", managing or leading people or teams, direct reports, seniority, executive, P&L, or a clearance.
  3. **Learnable in weeks** when it asks for familiarity ("familiarity", "knowledge", "understanding", "exposure", "comfort", "basic" first), or names a tool or method (a proper term or acronym) in six words or fewer.
  4. Otherwise **Kind not known**. Code says so plainly rather than guess.
- **Actions, by kind:** "Describe it in my own words" (related work, the primary action), "Make a learning plan" (learnable in weeks) and "Rethink my targets" (needs a role). A gap whose kind is not known has none.
- After the card, the coach's sentences: for the first gap with related work, "The nearest you have to one of their asks: <the fact>." citing it, then "Start by describing that in your own words. …"; for a needs-a-role gap that is a must-have in more than half of the jobs read, "<gap> is a must-have in most of your jobs, and it usually comes with a role rather than a course. It may be worth rethinking which roles you target."; and "Each week of a learning plan keeps one search step, so learning doesn't hold up applying."
- "Rethink my targets": "Some gaps come only with a role that has them, and no course closes them." and that roles a step closer often ask for them only as a nice-to-have, with the questions card (what role you want next, what you won't accept) and "Open Jobs".
- The card is drawn live. With saved jobs but no fit read: "No fit reads yet" and that gaps come from fit reads, with "Open Jobs"; with reads but no gaps: "No gaps in your fit reads". A new conversation with the Skill coach opens with the card when there are saved jobs; with none it says "I work from your saved jobs, and there are none yet. …" and offers no card.

### Bridge wording (your words)

- "Describe it in my own words" adds "Write it the way you'd say it to someone in the new field. I check it stays true to your fact, but the words are yours." and the **Bridge wording** card: the fact (with its chip) beside a box "In your words". There is no suggested wording: the words are the person's.
- "Save as my words" saves through the profile's own path (`bridge` on the profile store, from `features/profile/index.ts`): the same check (honesty/bridge.ts) and the same "your words" record, confirmed, linked to the fact and under its position (see profile.md, Your words). A word the check refuses says why in the profile's words, in place, and nothing is saved. Once saved the card shows the fact beside the saved words, with "Edit" (the words in the side panel), and the coach says "Saved as your words. A resume tailored for these roles can use them.", citing the new record.
- "Dismiss" saves nothing: "Dismissed. Your fact stays as it is."

### Learning plans

- "Make a learning plan" adds the **Learning plan** card, "Three weeks toward <gap>", "For the jobs that ask for it: <companies>.", then "I left out courses and links, because I don't have a source for one I'd stand behind." and that hands-on work is worth more in an interview.
- Three weeks from fixed templates, each tied to the gap and its jobs: read how those jobs describe it and write down the tasks; do one small piece of hands-on work; write it down in your own words, to add to the profile and talk about.
- Each week has a **Meanwhile** search step from the person's own jobs (not those closed: accepted, declined, rejected, withdrawn, skipped): week 1 applying to the first job still to apply to that isn't a skip; week 2 asking who people know at a job (the contact the person added on a job, by name, if any); week 3 following up on a job applied to. With no such job, a fixed step of the same kind.
- The plan is its own document (`plans`, model.md). Ticks ("Mark done") and Remove are saved to it. "Open" shows the plan in the side panel; "Remove" folds it to "You removed this plan." with "Undo".

## Drafts and the way in (PRD 6.5, 9.10, principle 7)

Every word of a draft is a fixed template in `copy.ts`, filled by code from the job, the contact and the records the card names (`features/chat/drafts.ts`). Nothing is Claude's, and nothing is sent to Claude. A draft is for one job, so it is drafted in that job's conversation; asked for anywhere else, the coach says "A draft is for one job. …".

- **The way in, in order:** a contact the person added at the company gets the referral ask; else the "who do you know?" note to the person's own network. After the note, the replies "Someone gave me a name" (puts the person in the composer: "Type who it is in your own words: …"; see Contacts) and "Nobody yet" ("That happens. The next way in is an informational chat: …" with "Draft an informational-interview request"). Applying cold is last and needs no draft.
- **The Draft message card** (kicker "Draft message · <kind>") points at its draft, its own document (`drafts`, model.md), which every change from the card writes. It is drawn live from the records, so confirming or rejecting a fact anywhere changes it at once. It shows the note (blanks the person fills, such as "first name", in a grey fill), the rules it is held to as a list ("Checks on this draft", each a check or a dash in words), "Checked against N of your facts" when it rests on facts, and Copy and Edit.
  - **"Who do you know?" note**, "A note to a few people you know": "Hi [first name], I’m looking at a <role> role at <company>. Do you know anyone who works there?", "A name is all I’m after, and no worries if nobody comes to mind." It uses no facts. Rules: names the company and the kind of role; asks only for a name (a question, and no word asking for a referral, an introduction, a job or an interview, outside the job's own title); "Uses no facts about your work, so there’s nothing to confirm".
  - **Referral ask**, "To <contact> at <company>": "Hi <first name>,", "I’m applying for the <role> role at <company>: <job link>. Would you be willing to refer me for it?", "A summary you can forward: “<name>, <title> at <organisation>, with N years of experience. <achievement>. <achievement>.”", "If now isn’t a good time, that’s completely fine." Rules: at most 100 words (counted live); the job link or a requisition ID (with no link stored, a blank "the job link or requisition ID" and "Needs the job link or requisition ID: add it with Edit"); the two-line summary under its fixed lead; one clear ask (a question asking to refer) and an easy way to say no.
    - The summary is the most recent role (as the welcome picks it) with the person's name when their person record is confirmed, the years counted by code from the dates of their roles (as the fit read counts them), and the two strongest achievements. **Strongest**, simply: confirmed first, then one with a figure, then one from the most recent role, then the shorter, leaving out "your words" records and anything rejected. The records are chosen once, when the draft is made, and stored on the card.
  - **Informational-interview request**, "A note to someone at <company>": a cold note that says the person is looking at <role> roles, asks "Would you have 20 minutes some time to tell me what your work on the team is like day to day?" and gives an easy no. Rule: asks about their work or team, never for a job or a referral (no word about a referral, a job, an opening, a position, applying or a resume, outside the job's title). The coach adds how to find someone, one at a time.
  - **Follow-up**, "A follow-up on <Company · Role>": "I applied for the <role> role at <company> on <day>. I’m still keen on it.", "One more thing that may help: <one new thing>.", "Is there anything else I can send to help?". Rules: at most 80 words; names the role and when the person applied; adds one new, true thing. The day applied is the day the job's status became Applied; when the job doesn't say, the card asks "When did you apply?" (a date, "Use this day"). The new thing is a confirmed achievement no earlier draft in the conversation rests on; with none, the card asks for "One new, true thing to add" in the person's own words ("Add it").
  - Every draft: "Thanks," and the person's first name when their person record is confirmed, else a blank. No filler phrases (PRD 9.2: the resume list and "passionate", "spearheaded", "leverage", "excited to", "hope this finds you well", "thrilled", "delve").
- **Confirmed facts only.** Each sentence about the person rests on its records and runs through the line rules (`checkLine`) against them, with its position as extra wording. One that fails (a fact rejected since) is left out and the rules list says "I left out a sentence that wasn’t backed by your facts", never the sentence. One resting on a fact not yet confirmed is shown as **Confirm this first**: "A sentence here rests on “<fact>”, which you haven’t confirmed." with its chip, "Confirm the fact" (confirms it as everywhere else, so every chip and card changes) and "Leave it out" (drops the sentence from this draft only; the fact stays as it is). The rules list says "Confirmed facts only: N sentences wait on you". Copy and Edit are off, with "Copy turns on once each sentence is settled.", until every Confirm this first and every question on the card is settled. Focus moves to the next one, then to Copy.
- **Copy** puts the text on the clipboard as it reads, blanks as "[first name]", and says "Copied. Paste it wherever you send it."; where there is no clipboard (or it is refused) it selects the text and says "Selected. Press Ctrl+C, or ⌘C on a Mac, to copy it."
- **Edit** makes the letter editable (a textbox named "<kind>: <title>", "Edit the words, then press Done. The checks run again on what you wrote."); "Done" keeps the person's edit on the draft, tagged **Your edit**, with "Undo my edit". The rules run again on the edited text and say which still hold; none is hidden. The edit is also checked against the confirmed facts the draft rests on, the job's own words and the draft as code built it: each new sentence runs every line rule but the basis rule (the greeting and a short last line, the sign-off, are left alone), and "Your edit has a figure (or a name or title) that isn’t in the facts this draft rests on" says when one doesn't hold. Decided: Copy stays on for an edit whose check fails, because the words are now the person's, but the failure stays on the card in words.

## Contacts (PRD 6.5, 9.3, 11.1)

- A contact is proposed only from the person's own typed words, never from anything pasted, a file or a page. Code reads a few plain patterns (`features/chat/contacts.ts`): "<Name> put me in touch with / introduced me to / connected me with <Name>[, a <role>] at <Company>", "<Name> works at <Company>", "<Name> is a <role> at <Company>", "I know <Name> at/from <Company>". A name is one to three capitalised words, and an ordinary opener ("Someone", "She", "My") is never a name. No pattern, no card: a contact is never invented.
- The coach says "You mentioned <name> at <company>. Want to save them as a contact? I only save people you tell me about." with the **Contact card** ("Contact, from your words", "<Name> · <Company>", the role and "Introduced by <name>" when the words said so, the person's sentence in quotes, "CareerOS saves only contacts you add, and never sends them to Claude."): "Add contact", "Edit" (name, company, role, how you know them; Save adds it) and "Dismiss" ("Dismissed. Nothing was saved."). A contact needs a name and a company. Someone already saved gets "<Name> at <Company> is already one of your contacts." and, in that company's job conversation, "Draft a referral ask".
- Once added, the card ("Contact") shows the saved contact live, with "Edit", "Remove" ("Removed <name> from your contacts." with "Undo" while the conversation is open) and, in the conversation of a job at that company, "Draft a referral ask to <first name>". Adding it there brings the referral ask at once: "<Name> is saved as a contact." and "Here is a referral ask <first name> can act on in a minute."
- Profile lists the saved contacts too, with Edit and Remove (see profile.md).

## Flags a recruiter will see (PRD 6.5, 9.10)

- Offered by "What will a recruiter notice?" (after "What can you do?") or the person's own words matching a fixed phrase ("red flags", "employment gap", "career gap", "gap in my resume", "what will a recruiter notice", "short stints"). The coach says "Here is what a recruiter may notice in your dates. Any explanation is yours to write; I never supply the reason."
- Code finds them from the dates and titles of the roles not rejected (`features/chat/flags.ts`), drawn live: **a job held under a year** (fewer than 12 months counting its first and last month; only dates written to the month, never a role going on now), **overlapping dates** (two months or more, so a one-month hand-over isn't one; dates to the month only), and **a gap over six months** between roles, or since the last role ended. A year alone is read the kindest way (January to December), so it never makes a gap.
- Each flag is a row in words ("A gap of 11 months between <role at org> and <role at org>.") with chips for the roles, its kind ("Short job", "Overlap", "Gap") and "Explain it in my own words", which opens a box ("Your explanation, in your own words", "The coach never writes this for you.") whose words are the person's, saved with the conversation ("In your words: …", with Edit). A gap also has "Add a career-break record", which opens Profile's "Add by hand" empty (`#/profile?hand`), where the person writes the record themselves.
- With no flags: "Nothing in your dates stands out"; with no dated roles, it says flags come from the dates of the roles.

## The claim check

- Before a coach message is stored, every sentence that cites facts runs through the line rules (`checkLine`) against those records, with the person's skills and name as context (`honesty/claims.ts`). A sentence that fails is dropped; the message keeps only the rule it failed, never its words. A sentence that cites no facts is general: it is shown as it is and says nothing about the person.
- A message with dropped sentences shows "I left out a sentence that wasn't backed by your facts" (or "I left out 2 sentences…"), which opens to the rule each one failed, in words.
- A message whose kept sentences cite facts ends with "Checked against N of your facts", which opens the list of those facts in the canvas.
- Fact chips are drawn at render time from the records as they are now: confirmed (a check), unconfirmed (dashed, with the word "unconfirmed"), rejected (struck through, with the word), or removed. Confirming a fact anywhere updates every chip that cites it. A chip's name says the fact, its state and that pressing opens it in the side panel.

## Streamed sentences (spike)

Claude-written text (behind `__CHAT__`, not shown in a conversation yet: #335, #345) names the records a sentence rests on with inline markers, `You led the Kafka migration [f:rec_8x2k].` (PRD 9.2). `checkStream` in `ai/checkedStream.ts` checks it as it streams, and only sentences that pass are shown.

- **Splitting** (`ai/sentences.ts`): a sentence ends at `.`, `!` or `?` followed by a space, a newline or the end, or at a blank line. A decimal (`3.5`), a common abbreviation (`e.g.`, `i.e.`, `Dr.`, `Inc.`), initials (`U.S.`), a URL or a marker never splits one, even when a delta cuts it in two. A marker just before or just after the stop belongs to that sentence, so a sentence is shown once the text after it shows no marker follows.
- **Markers** (`ai/markers.ts`): each `[f:<id>]` is read into a record id and taken out of the text. A malformed marker (`[f:]`, `[f rec_1]`, an unclosed one) drops the sentence with the rule `marker`.
- **The check**: each finished sentence goes through `checkClaims` (above) against the records. An unknown or rejected id drops it, as the `basis` rule does. As in the claim check, only the rule of a dropped sentence is kept, never its words.
- **Spike limits**: only marked sentences get the line rules; an unmarked sentence passes as general. The full PRD 9.2 rules (which sentences are about the person, negation, posting text as evidence, names and aliases, counts) are #328, and the classifier is #329.
- **Stop and limits**: on Stop, the sentences already shown stay and nothing more is shown. An answer that hits the length limit is marked `truncated`, and its unfinished last sentence is not shown. A tool round's text before the tool call is checked like any other.
- `checkStream` also returns the time from the call to the first sentence shown. A unit test times the check itself on the Jordan Rivera records and prints a line starting `CHECK-TIME #276:` (#276).

## Show checks

- A switch in the conversation header, off by default, saved for the person (meta `prefs`) and applied as `data-checks="on"` on the conversation: each sentence becomes a row with the short ids of the facts it rests on, or "general". Settings has the same switch; each reads the saved choice when it opens, so they always agree.

## Titles

- A job's conversation is titled "Company · Role" by code. A topic conversation is titled by code from the first thing the person sent: their words (cut at a word near 48 characters), the file's name, or "A pasted link" / "Pasted text". "Rename" in the header's menu ("Conversation options") renames it: focus goes to the name field, and after Save or Cancel back to the menu button. A renamed title is never changed by code.

## Deleting a conversation (PRD 6.7)

- "Delete conversation" is in the header's menu ("Conversation options", shown once the conversation is saved, off while a coach is working) and in the menu beside it in the rail (shell.md).
- It deletes the conversation's messages only. Facts, jobs, resumes, contacts, plans and drafts made in it are stored on their own and stay (model.md), so Today still lists its plans.
- A toast says "Deleted “<title>”. Your facts, jobs, plans and resumes are kept." with Undo for ten seconds. Undo puts the conversation back as it was (its plans back in it), opens it again if it was open, and focuses it: its heading if it was open, else its link in the rail. If it can't be put back: "The conversation couldn't be put back. Check your connection and try again." If the delete fails: "The conversation wasn't deleted. Check your connection and try again."
- Deleting the open conversation goes to the home address (shell.md), which opens the most recent one left, or Today; in the drawer rail it closes the drawer. Focus goes to the new screen's heading.
- Work a coach started in a conversation before it was deleted (from the rail, while a read or reply is still running) ends without saving it again; once Undo puts it back, it saves as usual.
- "Delete all conversations" is in Settings (settings.md).

## Limits

- At most 200 conversations: a new one past that is not saved, and says "You have 200 conversations, the most CareerOS keeps. Delete one you're done with to start another."
- At most 500 messages in one conversation: past that, "This conversation has 500 messages, the most one can hold. Start a new conversation to carry on." Nothing is saved and the text stays in the composer.

## Accessibility

- The conversation is a `role="log"` with `aria-live="polite"`. A read in progress is a status line (`role="status"`) naming the step ("Reading resume.pdf…").
- A read is said once: the status line says the step and the log says what was found. The profile's reading runs quiet here, so the app-wide announcer does not say it a second time.
- Every control works from the keyboard; quick replies keep focus after a pick; the canvas returns focus to the chip or button that opened it.

## Known limits

- The guided engine writes no sentence about the person except the role line in the welcome, the job conversation's sentences after a fit read, the Skill coach's related-work and "your words" sentences, each of which cites its record, and the drafts' sentences, each checked against its records. General sentences may carry a job's own words (a gap's requirement), which are not checked against the records.
- Gap kinds are read from words, so a requirement worded unusually can get "Kind not known" or the wrong kind; the kind is a hint, and the counts are what code is sure of. Gaps match across jobs only by the same words.
- Contacts are read from a few fixed patterns of the person's words, so a contact named another way gets no card (the person can say it again plainly); a company name in lower case isn't read. A draft's edit is checked sentence by sentence against the facts and the job's words, so the known limits of the line rules apply to it (honesty.md), and a sentence that reads the same as one in the built draft isn't checked again.
- Flags read dates only: a title that doesn't fit a level isn't judged (PRD appendix C).
- Undo after deleting a conversation puts back the conversation as it was when deleted: a tick made on its kept plan in Today in those ten seconds is not carried back.
- Undo after removing a job from a card lasts while the conversation is open; after that the job is gone, as from Jobs. The PRD's fuller chat claim check (negation, posting text as evidence, names against the whole profile, counts in prose, the second opinion) arrives with the coach runtime.
