# Timing the 2.0a time targets

PRD v2.1 section 1 sets two time targets, measured on a free plan and checked at each exit gate. Discovery 6.7 adds three more. This page is the script the owner (or a helper) follows to time them on the release candidate (#317). Write each result in [RESULTS.md](RESULTS.md#20a-time-targets).

| Target | Limit | From | To |
|---|---|---|---|
| Resume to Facts found | under 2 minutes | choosing the resume file | the Facts found card is on screen |
| One job to its fit read | under 30 seconds | pressing "Read this as a job" | the fit read's verdict is on screen, not counting the time spent answering its questions |
| App ready | under 2 s, mid-range phone, bundle already cached | the page starting to load | the welcome buttons (or Jobs) can be pressed |
| A button | under 100 ms | the press | the screen changes |
| A batch of 10 jobs | progress within 5 s | pressing "Read all (up to 10)" | the first progress line shows |

## What CI checks
`app/e2e/timing.spec.ts` runs the first two paths with the local runtime, where Claude answers at once, and fails if the app's own code adds more than 2 s to either. It prints a `CODE-TIME #317` line with both times. On a Mac on 2026-11-30 it was about 0.2 s each. A real run's time is Claude's time plus about this much.

## Before you start
- A free Claude account. Write down the plan, the Claude desktop app's version, the browser and the date.
- The release candidate plugin, built on the release PR (#322) and uploaded under Customize > Plugins > Add > Upload plugin.
- The fixture files from the repository: `app/fixtures/jordan/resume.pdf` and `app/fixtures/postings/acme-senior-pm.txt`. They are a fictional person and a fictional job.
- A stopwatch, or a screen recording you can step through.
- Use only fictional data.

Run everything in two places: a chat in the Claude desktop app, and claude.ai on the web.

## 1. Resume to Facts found (three runs, each under 2 minutes)
1. Open CareerOS. In Settings, press "Delete everything", so each run starts new.
2. In Getting started, press "Something else", then "United States".
3. Press "Add my resume". Start the timer as you choose `resume.pdf` in the file picker.
4. Stop the timer when the Facts found card is on screen.
5. Do it three times.

## 2. One job to its fit read (three runs, each under 30 seconds)
1. Go on from run 1, with the resume read.
2. Paste the whole text of `acme-senior-pm.txt` into the message box and press Enter.
3. Start the timer as you press "Read this as a job". Stop it when "What Acme asks first" shows, and write that time down.
4. Answer the questions: No to sponsorship, then Yes to the others. Start the timer again as you press the last answer.
5. Stop it when the verdict ("Apply", "Apply, with a referral" or "Skip this one") is on screen.
6. The run's time is the two parts added together. Remove the job from Jobs before the next run, or the app says you already have it. Do it three times.

## 3. App ready on a mid-range phone (under 2 s)
1. On a mid-range phone (for example, a phone that cost about USD 250 to 350 new, two or three years old), open the artifact on claude.ai in the phone's browser once, so the bundle is cached.
2. Close the tab, open it again, and time from the tap that opens it to the moment you can press a welcome button or open Jobs.
3. Do it three times. Write down the phone's model.

## 4. A button (under 100 ms)
This is hard to time by hand. Watch a screen recording at 60 frames a second: from the frame where the press shows to the frame where the screen changes should be 6 frames or fewer. Check "Open Profile", a welcome button and a tab in Jobs.

## 5. A batch of 10 (progress within 5 s)
1. Find ten public job posting links on a careers site that shows postings without signing in. Paste all ten into the message box, one per line, and press Enter.
2. Start the timer as you press "Read all (up to 10)". Stop it when the first progress line shows.
3. Let the batch finish and write down how many were read. Where a surface can't open links, the app says "Paste the text instead"; write that down and time this step in the desktop app chat.

## Writing it down
In [RESULTS.md](RESULTS.md#20a-time-targets), fill in each row with every run's time, the date, the plan, the surface and the plugin version. A target that is missed gets its own open issue, linked from its row (#317). Don't make the app faster under #317; that is #314.

## 2.0b: the spike numbers on the finished chat (#349)
The 2.0b exit gate (PRD v2.1 section 13) asks that the phase 0 numbers ([PHASE-0.md](PHASE-0.md), [RESULTS.md](RESULTS.md#phase-0-measurements-276)) still hold now that the chat is finished. Do this on each surface where chat is on (the desktop-app chat and the web), first on a free plan, then on a paid one. CI already counts calls and bytes for scripted conversations (the chat loop's budget test, #327); this is the same on real Claude.

Before you start: open Settings, Diagnostics, and press "Clear diagnostics", so the summary counts only this session.

### A. Ten chat turns
1. Load the sample profile, or Jordan Rivera's fixtures, and open a conversation about one job.
2. Ask the ten questions below, one at a time, waiting for each reply to finish. They are the ordinary questions of the chat eval (`app/src/test/eval/chat/conversations.ts`): "what should I lead with for this job", "where am I strongest for this role", "what is the gap I should prepare to talk about", "what are my strongest achievements", "how should I describe my most recent role to a recruiter", "which of my skills should I lead with", "what should I focus on this week in my search", and the first three again in a second job's conversation.
3. For each, start a stopwatch as you press Enter, and stop it when the first sentence of the reply appears. Write down the ten times. The target (#469, docs/specs/chat.md) is a median of 4 seconds or less and no more than 8 seconds at p95 (the ninth-slowest of ten).
4. Open Settings, Diagnostics. Under "Coach replies written by Claude", read the two lines, then press "Copy the reply summary" and "Copy". The summary is numbers only: replies, calls to Claude per reply (usually and at most), bytes sent and seconds per reply. The target is a median of 3 calls or fewer. Paste it into RESULTS.md.

### B. A day's use
In one day, on the free plan: read a resume, read 10 jobs (one batch of 10 is fine), and send 5 chat turns. Write down whether any step said a usage limit was reached, and at which step.

### C. The section 1 time targets
Do sections 1 and 2 above again on the 2.0b build: resume to Facts found under 2 minutes, one job to its fit read under 30 seconds.

### Writing it down
Fill in the "2.0b: spike numbers still hold" table in [RESULTS.md](RESULTS.md#20b-spike-numbers-still-hold-349), next to the phase 0 numbers. Any number worse than phase 0 gets its own issue, linked from its row, and the owner either accepts it in writing on #349 or it blocks the release #351. Don't optimise under #349; budgets are the owner's call (blueprint R3).

