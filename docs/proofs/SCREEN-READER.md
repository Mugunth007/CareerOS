# Screen reader in the artifact frame

This checks that a screen reader works when CareerOS runs inside Claude (#277). The contract is `docs/specs/accessibility.md`. Each step says what you should hear. The words come from the app's code, so they are what the app says today.

Record results in `docs/proofs/RESULTS.md`, in the table "Screen reader in the frame". Open an issue labelled `accessibility` for each failure, and link it from the table.

## Runs

Do the whole list once for each pair. That is six runs.

| Surface | Screen reader |
|---|---|
| A chat in the Claude desktop app | VoiceOver (macOS) and NVDA (Windows) |
| The installed window (CareerOS installed as an app) | VoiceOver and NVDA |
| claude.ai in a web browser | VoiceOver with Safari or Chrome, and NVDA with Chrome |

If a run can't be done, write "not run" and why in its column.

## For each step, write one of these

- **ok**: heard as written, once.
- **twice**: heard more than once.
- **not heard**: nothing was said, or something else was said. Write what you heard.
- **keys taken**: a key did nothing in the app because Claude's page or the browser used it. Write which key.

Words a coach says about you (how many facts, the job title, the verdict) depend on what Claude reads. They may differ from the examples below. That's fine. What matters is that you hear them, and hear them once.

## Before you start

1. Get the Jordan Rivera resume: `app/fixtures/jordan/resume.pdf`. It is a made-up person.
2. Get the job text: `app/fixtures/postings/acme-senior-pm.txt`. Open it and copy all of it.
3. Open CareerOS on the surface you are testing. `docs/proofs/SECOND-ACCOUNT.md` says how to add the plugin and type `open CareerOS`.
4. Start from nothing. If CareerOS already has your data, open Settings and choose Delete everything first. You should land on Getting started.
5. Note the width. Below 1200 pixels, Details opens as a dialog over the page. At 1200 or wider, it opens as a side panel. A chat in the desktop app is often narrower than that.

Keys: VoiceOver moves by heading with VO+Command+H (VO is Control+Option). NVDA moves by heading with H, in browse mode. The app's own keys use Alt, which is Option on a Mac.

## Steps

### 1. Getting started opens

- Heading level 1: "Getting started". Below it: "Career coach".
- A region named "Conversation" (VoiceOver may say "log").
- One message, an article named "Career coach". It says: "I'm the Career coach. Unlike a general chat, CareerOS shows where each fact came from, checks what it says against them, says plainly when to skip, and keeps your jobs and plans in one place. What you choose here stays in your Claude account. Before anything else, how are things right now?"
- A group of buttons named "Before anything else, how are things right now?". The buttons include "Laid off or made redundant", "Something else" and "It's been hard".
- Nothing should be spoken by itself when the page opens. You read it.
- Also note: the rail is a region named "Conversations and pages".

### 2. Answer the first two questions

- Press "Something else".
- You hear, once: "That's fine. We can start wherever you like. Where are you searching? I ask once. It sets what I say about work permits, pay and support."
- Press "United States".
- You hear, once: "For now I can read only postings in English. Leave out patient details, ID numbers and anything you'd not share with an employer. When you are ready, I can read your resume and add what I find to your profile, for you to confirm."
- A group of buttons follows: "Add my resume", "See a sample first", "Just ask a question".
- A button you pressed stays on the page and is marked pressed.

### 3. Upload the resume

- Press "Add my resume". The file picker opens.
- You may hear, once: "Choose your resume file, drop it here or use the paperclip below. You can also paste its text. I'll add what I find to your profile, and you confirm each fact yourself."
- Choose `resume.pdf`.
- Your message shows as the file's name and size. You may hear it.
- Record if the file picker didn't open, or if focus was lost when it closed.

### 4. Hear the read start, once

- You hear, once: "Reading resume.pdf…". This is the status line. (The spec's example says "Reading your resume…". The code says the file name. See #381.)
- If the read takes more than 8 seconds you may also hear, once: "This can take a minute."
- Record "twice" if "Reading resume.pdf…" is said again, for example at the end.

### 5. Hear the read finish, once

- A new message from "Career coach". It starts: "Added 14 facts from resume.pdf. Look at each one and confirm it." The number will vary. It may add a line on facts left out. It ends: "Confirm them now or later. Until you do, a fit read can still use them, and marks them as needing your OK."
- Then the Facts found card. The screen reader may read the whole card aloud. Write down if it does, and roughly how long it took.
- Then two more messages: "Two questions you can answer now, later or not at all. A fit read uses your answers." with a card "What you want next", and "Got a job you're looking at? Paste the link or the text."
- Each of these should be heard once.
- Record "twice" if a second voice also says "Claude has read it. Check the new facts below." That is the app's shared announcer, and it must not speak here.

### 6. Move by heading to the Facts found card

- Move by heading until you reach the card.
- Heading level 3: "14 facts, 14 waiting for you" (numbers vary). Just before it is the line "Facts found from resume.pdf".
- Inside, each group has a level 4 heading, such as a job title.
- Each fact reads: its words, then the resume's words in quotes, then "Needs your OK", then buttons "Confirm" (named "Confirm" and the fact), "Edit" (named "Edit" the fact "in Details") and "Reject".
- Also try the app's keys. Press Alt+C: focus goes to the heading of the latest card, "What you want next". Press Alt+P: focus goes back one card, to "14 facts, 14 waiting for you". Record "keys taken" if nothing happens.

### 7. Confirm one fact

- Press one fact's Confirm button.
- You hear, once: "Confirmed" and the fact's name, then "You can change this later on Profile." An "Undo" button comes with it.
- Focus moves to that fact's Edit button: "Edit" the fact "in Details".
- The fact now says "Confirmed". The card heading changes to one fewer waiting. You may hear that change. Record it if you do.

### 8. Open Details and close it

- Press the same Edit button.
- Focus moves to a level 2 heading: "Fact".
- Below 1200 pixels: you are in a dialog named "Fact". Tab stays inside it. Your screen reader's reading keys can't reach the conversation behind it.
- At 1200 or wider: it is a region named "Fact" beside the conversation.
- Press Escape, or press the "Close Details" button.
- Focus comes back to the Edit button you pressed. Record "not heard" if focus lands somewhere else, such as the top of the page.

### 9. Paste a job

- Press Alt+M, or move to the text box. You hear: "Message", a text box, and the hint "Enter to send · Shift+Enter for a new line".
- Paste the job text and press Enter.
- Your message shows as "Pasted text · material, not your own words" and the text. The screen reader may read it out.
- A new message from "Career coach": "That looks like a job posting. I read it only if you ask." A group of buttons named the same: "Read this as a job", "Just talk about it".
- Press "Read this as a job".

### 10. Hear the job read start, once

- You hear, once: "Reading the posting…". (For a link it says "Reading the job page…". For several jobs at once it says "Reading job 2 of 4…" and so on.) A "Stop" button is next to it.
- Then, once: "I read it as a job: Acme · Senior Product Manager, Payments. It has its own conversation, so everything about it stays in one place." and a Job card.
- The job's own conversation opens. Focus moves to its level 1 heading, the job's title: "Acme · Senior Product Manager, Payments".

### 11. Answer the job's questions

- The conversation starts with: "This conversation is about this job. Its fit read, and anything else about it, stays here." and the Job card.
- You hear, once: "Looking at your deal-breakers…".
- Then: "Before your fit read, a question or two only you can answer." and a card with the level 3 heading "What Acme asks first". It is a group named the same.
- Each answer button is named for its question, for example "No: Will you need them to sponsor you?" or "Yes: Acme pays $150,000 - $180,000 plus bonus". Answer every question.

### 12. Reach the fit read card

- After the last answer you hear, once each: "Looking at your deal-breakers…", then "Looking at your deal-breakers, then reading 9 requirements against your facts…" (the number varies).
- Move by heading to the card. Just before it is the line "Fit read". Its level 3 heading is the job's title, "Acme · Senior Product Manager, Payments". (The Job card higher up has the same heading. The fit read is the later one.)
- Inside: level 4 headings such as "Deal-breakers, checked first" and "Sponsorship". Then the verdict: "Apply", "Apply, with a referral" or "Skip this one". Then why, any gaps and the next step.
- Buttons: "Open the fit read for" the job "in Details", and, unless it is a Skip, "Tailor a resume for" the job.

## When you are done

1. Fill in your column in `docs/proofs/RESULTS.md`.
2. Open an `accessibility` issue for each step that isn't "ok". Say the surface, the screen reader and browser, the step, and what you heard. Link it from the table.
3. Open Settings and choose Delete everything, so the next run starts from Getting started.
