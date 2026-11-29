# Conversations

A conversation with the coaches (PRD §6). The coach runtime is not built yet (PRD phase 0), so every coach message is built by code from fixed templates and the person's records, through a `CoachEngine`. The guided engine in `features/chat/engine.ts` is the only one for now; later issues (#162 to #165) add the real flows.

## Addresses
- `#/c/new` opens a new conversation with the Career coach; `#/c/new?coach=skill` starts it with the Skill coach. A coach that is not enabled, or not known, starts the Career coach.
- `#/c/<id>` opens a stored conversation. An id that is not stored shows "This conversation isn't here any more." with "Start a new conversation".
- A new conversation is not saved until the person does something: sends a message, picks a starter prompt or attaches a file. Then it is saved with the coach's welcome first, and the address becomes `#/c/<id>` without a new history entry.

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
- The paperclip ("Attach a file") takes a PDF, Word or text file and reads it through the same path as Add resume on Profile. The file shows as a pill with its name and size.

## How the coach answers (the guided engine)
- An open question gets an honest fixed reply: "I can't answer open questions yet. That arrives in a later update of CareerOS." and the "For now…" line, with the starter prompts as quick replies.
- Pasted material is sorted by code, never by Claude, and nothing is read until the person picks:
  - A link: "That's a link. I won't open it until you say what it is." with "Read this job", "Read this page about me" and "Just talk about it".
  - Text that looks like a job posting (section words such as requirements, responsibilities, qualifications, "about the role", "you will", and a first line that reads as a job title; two signs needed): "That looks like a job posting. I read it only if you ask." with "Read this as a job" and "Just talk about it".
  - Text that looks like a resume (section headings such as Experience, Education and Skills on their own lines, date ranges, an email or phone; three signs needed): "That looks like a resume. I add it to your profile only if you ask." with "Add this to my profile" and "Just talk about it".
  - Anything else: "I've kept that as material to look at, not as your own words." and that the coaches can't talk it through yet.
- "Add this to my profile" reads the pasted text as a resume, and "Read this page about me" reads the link, through the profile's own reading (the same checks, notices and Claude errors as on Profile). Then the coach says what the profile said and shows an "Added to your profile" card: the source's name, how many facts are from it (counted by code from the records now), "Nothing is confirmed until you confirm it.", and "Review in Profile". If the source is later removed the card says "This is no longer in your profile."
- "Read this job" and "Read this as a job" say reading a job here arrives in the next update, with "Open Jobs". "Just talk about it" says open conversation arrives later and the paste stays as material.
- Quick replies lock once one is picked: each stays readable and focusable, the chosen one is pressed, and the pick is saved with the conversation.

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
- A topic conversation is titled by code from the first thing the person sent: their words (cut at a word near 48 characters), the file's name, or "A pasted link" / "Pasted text". The pencil button renames it; a renamed title is never changed by code.

## Limits
- At most 200 conversations: a new one past that is not saved, and says "You have 200 conversations, the most CareerOS keeps. Delete one you're done with to start another."
- At most 500 messages in one conversation: past that, "This conversation has 500 messages, the most one can hold. Start a new conversation to carry on." Nothing is saved and the text stays in the composer.

## Accessibility
- The conversation is a `role="log"` with `aria-live="polite"`. A read in progress is a status line (`role="status"`) naming the step ("Reading resume.pdf…").
- Every control works from the keyboard; quick replies keep focus after a pick; the canvas returns focus to the chip or button that opened it.

## Known limits
- The guided engine writes no sentence about the person except the role line in the welcome, which cites its record. The PRD's fuller chat claim check (negation, posting text as evidence, names against the whole profile, counts in prose, the second opinion) arrives with the coach runtime.
