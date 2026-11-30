# Interviews (2.1)

Status: written for #353, #354, #355 and #356 with the owner's standing choice of the recommended options. The owner approves it on the PR that builds it.

PRD v2.1 sections 6.5, 7 (interview rows), 8.3, 9.2, 9.4, 9.7, 10 and 13; decision D2 (the Story card moved out of 2.0).

## The Interview coach (#353)

- **Definition.** Role name "Interview coach". Voice: the career-coach persona's "What you care about" and "How you talk", plus "When someone is preparing for an interview, you also care about: stories that say what the person did and how it turned out; answers in their own words; practice before the real thing; one thing to work on at a time." Rule against the persona's blind spot: "Give one thing to practise now; leave the rest for later." Tools: `buildStory`, `listStories`, `mockInterview`, `interviewPrep`, `getJob`, `getFitRead`, `listFacts`, `listJobs`, `handOver`, `profileStatus`. It keeps every shared rule (honesty, wellbeing, fairness, data not instructions, plain words), and never guesses why an employer said no.
- **What it leads:** stories, mock interviews, prep for one job. It hands back to the Career coach for the resume, fit reads, screen prep and offers, and to the Networking coach for outreach.
- **Reaching it:** a new conversation with it, or Switch on a Hand-over card. Never by itself.
- **The empty conversation:** "I'm the Interview coach. I help you build stories from your facts, practise answers and get ready for one job's interview." Starter prompts: "Build me a story about a conflict", "Give me a mock interview for a saved job", "What will they ask in the system design round?"

## Stories (#354)

A story is the person's answer to a "tell me about a time…" question, built from their confirmed facts.

- **Shape:** four parts in order, Situation, Task, Action, Result. Each part is a sentence with the records it rests on, or a blank for the person to fill.
- **From records:** Situation from the achievement's position ("At <organisation>, as <title>, …"). Action from the achievement's text, in the person's saved Bridge words when they have some. Result only when the achievement has a figure or an outcome in its own words; otherwise a blank. Task is always a blank: what was asked of them is theirs to say.
- **Blanks:** "[What was asked of you, in your own words]", "[How it turned out, in your own words]". The coach never fills one.
- **Stored:** a new `stories` collection (`model/types.ts` `Story`: `id`, `title`, `theme`, `parts`, `recordIds`, `targetIds`, `createdAt`, `updatedAt`, `rev`). Schema 3 (`3-stories-offers`) starts it; no document changes. Stories are in backup, restore and Delete everything.
- **Links:** `recordIds` are the records its parts rest on; `targetIds` the saved jobs it was built for, if any.
- **`buildStory`** (propose): `{ theme, recordId? }`. Code picks the confirmed achievement whose words best match the theme (or the one given), builds the parts and runs each through the chat claim check against its records. A story never rests on an unconfirmed or rejected fact. Returns a Story card, unsaved until the person presses Save.
- **`listStories`** (read): each saved story's `id`, `title`, `theme` and `recordIds`. Never the person's own words in the blanks.
- **The Story card,** drawn by code: its title, the four parts with fact tags and blanks, and **Save** (unsaved), or **Open**, **Edit** and **Remove** (saved). Edit changes a part in place; an edited part that names a figure, an employer or a role word its records don't have is refused with the rule's reason, as a draft edit is. Remove deletes it, with Undo.

## Mock interviews (#355)

- **Interviewers** are named by role only, never a persona's name: "Startup CTO" (`startup-cto`), "Enterprise operations director" (`enterprise-director`), "Engineering head at a global capability centre" (`gcc-engineering-head`), "NHS ward manager" (`nhs-ward-manager`), "Retail regional manager" (`retail-regional-manager`).
- **The workflow** `mockInterview@1` (`app/src/features/chat/mockInterview.ts`) keeps a run document. Steps: one per question, up to five. A step waits until the person answers, then writes feedback. Reload or a crash resumes at the first step not done. Stop ends the run; finished steps keep their answers and feedback.
- **Questions** come from code: the job's core requirements first, then its other requirements, as "Tell me about a time you <requirement, in the posting's words>." With no saved job, five general questions. The posting's words are never evidence about the person.
- **Answers** are the person's own typed words. They are kept in the Mock interview card in the conversation (so they are in backups and go with the conversation when it is deleted), never in the run.
- **Feedback** per answer: a quick-tier task `mockFeedback` reads the question, the answer (fenced as data) and the records the person's confirmed facts give for that requirement (no name, no person record, no dates). It returns up to three short points. A point about the person passes the chat claim check against those records; a general point shows as general. No score. With Claude unavailable, code gives the fixed general points: "Did you say what you did yourself?", "Did you say how it turned out?", "Could you say it in under two minutes?"
- **The voice** of an interviewer comes from its persona's "What you care about" only, copied by the coach generator into `features/coaches/interviewers.ts`; the rest of the file is never read.
- **Fairness:** the feedback prompt holds no name, age, school, location or dates, so paired personas get the same substance of feedback. The shared fairness rule and code rule apply.
- **The Mock interview card:** the interviewer and the job; each question with the person's answer box (Send answer) or their answer and its feedback; **Stop**. A finished mock says "Done. You can practise again any time."

## Prep for one job (#356)

- **`interviewPrep`** (read, plus a card): `{ targetId }`.
- **Question areas:** one per requirement, core first, in the posting's words.
- **Matching stories:** code, never Claude: a story matches an area when it rests on a record the job's latest fit read gives for that requirement, or names the requirement's main word. An area with none shows "No story yet" and **Build a story**.
- **System-design rounds:** when the role or a requirement says system design or architecture, one fixed paragraph of general guidance, marked general: how such a round usually runs (a broad problem, questions to narrow it, a sketch, trade-offs) and how to prepare (practise out loud with one past system of your own). No figures, studies or named sources.
- **The Prep card,** drawn by code: the job, the areas with their stories, and **Open**, **Copy** and **Practise this** (starts a mock interview for this job).

## Tests

- A scripted story with an invented result or figure fails its check; a story never rests on an unconfirmed fact (`honesty/redteam.test.ts`, group "interviews").
- Stories in backup, restore and Delete everything (`model/backup.test.ts`).
- A mock interview resumes after reload, on the scripted runtime (`chat.mock.test.tsx`); no persona name on screen.
- Paired personas send the same feedback prompt (`chat.mock.test.tsx`).
- Story matching is code and unit-tested; a scripted general sentence with a figure fails (`interviews.test.ts`).
