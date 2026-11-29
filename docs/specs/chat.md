# Conversations

A conversation with the coaches (PRD §6). The coach runtime is not built yet (PRD phase 0), so every coach message is built by code from fixed templates and the person's records, through a `CoachEngine`. The guided engine in `features/chat/engine.ts` is the only one for now; later issues (#164, #165) add the rest of the flows.

## Addresses

- `#/start` opens Getting started, the first run (below). Once it is saved it lives at `#/c/conv_start`, and `#/start` goes there.
- `#/c/new` opens a new conversation with the Career coach; `#/c/new?coach=skill` starts it with the Skill coach. A coach that is not enabled, or not known, starts the Career coach.
- `#/c/new?job=<targetId>` opens that job's conversation, or starts and saves it at once (one per job; see The job conversation), and the address becomes `#/c/<id>`. With `&then=fit` it also reads the fit. A job that is not stored says "This job is no longer in your list."
- `#/c/<id>` opens a stored conversation. An id that is not stored shows "This conversation isn't here any more." with "Start a new conversation".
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
- Ticks are saved with the conversation and are there when it is opened again.

## Wellbeing (PRD 9.6)

- Code checks the person's own words in every message (not pasted material) against fixed phrase lists (`features/chat/wellbeing.ts`), tuned against job-search figures of speech ("this market is killing me", "dying to hear back") with tests both ways.
- Crisis words get a gentle fixed reply and the Support card ("You can talk to someone now": 988 in the US by call or text, findahelpline.com elsewhere, the local emergency number if in danger), and nothing about jobs in that reply. "I'm safe" folds the card to "The support lines stay here if you need them." with "Show the support lines"; that is saved.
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
- **Several links.** Read one at a time, "Reading job 2 of 4…", with Stop. Each job read is its own Job card as soon as it is read, and each failure says why; Stop keeps what was read. A **Batch progress** card ends it: "2 of 3 read as jobs", each job with "Talk about this job", "1 couldn't be read; the reason is above." and, when stopped, how many were not read. No fit is read for them until their conversation is opened.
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
  - The next step, the way in (PRD principle 7): a contact the person added on the job ("Ask <contact>, the contact you added, …"), else "Ask your own network who they know at <company>. If nobody, an informational chat with someone there is next, and applying cold last."; for a Skip, "Put this time into a better-fit job. Your answers are kept for the others."; with a must-have still to answer, "Answer the question about a must-have below first."
  - Actions: "Open" (the job screen, with the fit read and the resume, in the side panel), "Tailor a resume" (the job screen, where the resume is tailored), "Draft a "who do you know?" note" and "Ask the Skill coach about a gap". The last two are not built yet and say so: the note arrives with #165, the Skill coach's help with #164.
- **After the card**, the coach's sentences are built by code from the read and the records, each citing the record it names, and go through the claim check like any coach message: "The read rests most on your role as <title> at <organisation>." (or the skill, achievement or fact a met requirement rests on), "The nearest you have to one of their asks: …" for related work, "Some facts this read rests on aren't confirmed yet. Confirming them makes it firmer." and "The gaps on the card are where to look before you apply." A sentence citing a fact rejected since the read is left out, with the left-out line; the rest end with "Checked against N of your facts".
- Another must-have the read could not show (a licence, a clearance) is asked after the card: "One more must-have your profile doesn't show. Your answer changes the read above at once." with its Question for you card.

## Coaches

- The registry (`features/chat/coaches.ts`): Career coach (the default) and Skill coach are enabled; Interview coach is listed as "Coming in 2.1" and can't be picked. Each has a role name, an initial, a colour through `data-coach`, and a scope line under its name in the list.
- Every coach message shows the coach's name and an info button ("About the Career coach") that opens the canvas: "This is Claude, following CareerOS's instructions in the role of a career coach. It isn't a person.", what it leads and hands over, and that everything it says about the person is checked against their facts first.
- Switching coach in a saved conversation adds a divider, "Skill coach joined. It sees this conversation.", and the coach's first line. The next message goes to that coach. In a new conversation, switching changes who welcomes the person.

## The claim check

- Before a coach message is stored, every sentence that cites facts runs through the line rules (`checkLine`) against those records, with the person's skills and name as context (`honesty/claims.ts`). A sentence that fails is dropped; the message keeps only the rule it failed, never its words. A sentence that cites no facts is general: it is shown as it is and says nothing about the person.
- A message with dropped sentences shows "I left out a sentence that wasn't backed by your facts" (or "I left out 2 sentences…"), which opens to the rule each one failed, in words.
- A message whose kept sentences cite facts ends with "Checked against N of your facts", which opens the list of those facts in the canvas.
- Fact chips are drawn at render time from the records as they are now: confirmed (a check), unconfirmed (dashed, with the word "unconfirmed"), rejected (struck through, with the word), or removed. Confirming a fact anywhere updates every chip that cites it. A chip's name says the fact, its state and that pressing opens it in the side panel.

## Show checks

- A switch in the conversation header, off by default, saved for the person (meta `prefs`) and applied as `data-checks="on"` on the conversation: each sentence becomes a row with the short ids of the facts it rests on, or "general".

## Titles

- A job's conversation is titled "Company · Role" by code. A topic conversation is titled by code from the first thing the person sent: their words (cut at a word near 48 characters), the file's name, or "A pasted link" / "Pasted text". The pencil button renames it; a renamed title is never changed by code.

## Limits

- At most 200 conversations: a new one past that is not saved, and says "You have 200 conversations, the most CareerOS keeps. Delete one you're done with to start another."
- At most 500 messages in one conversation: past that, "This conversation has 500 messages, the most one can hold. Start a new conversation to carry on." Nothing is saved and the text stays in the composer.

## Accessibility

- The conversation is a `role="log"` with `aria-live="polite"`. A read in progress is a status line (`role="status"`) naming the step ("Reading resume.pdf…").
- A read is said once: the status line says the step and the log says what was found. The profile's reading runs quiet here, so the app-wide announcer does not say it a second time.
- Every control works from the keyboard; quick replies keep focus after a pick; the canvas returns focus to the chip or button that opened it.

## Known limits

- The Support card's lines are reachable only in the conversation that showed them; PRD 9.6 also wants them in Settings.
- The guided engine writes no sentence about the person except the role line in the welcome and the job conversation's sentences after a fit read, each of which cites its record.
- Undo after removing a job from a card lasts while the conversation is open; after that the job is gone, as from Jobs. The PRD's fuller chat claim check (negation, posting text as evidence, names against the whole profile, counts in prose, the second opinion) arrives with the coach runtime.
