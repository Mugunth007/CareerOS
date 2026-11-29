# Denise Carter (job seeker): paper review of the CareerOS 2.0 PRD

Paper review only. I read the PROTOCOL, the PRD (v2.md), both decision notes, and skimmed the prototype's button labels. I did not run the prototype, and I did not open `my-trial/`. Anything I infer is marked as an assumption.

## 1. My situation and my first week

I'm 47. I've run a big-box store in Ohio for 15 years, with no degree. I want a corporate operations or training job. I'm not good with computers. I use Facebook and email.

In week one I need five things:
- Someone to turn "I ran a $12M store with 80 people" into words a corporate recruiter respects.
- A plain answer on which jobs are worth my time.
- Help saying what I did without a degree on my resume.
- A way into a company besides applying cold.
- To never feel stupid.

## 2. Feature table

| Feature | Rating | Release | Why |
|---|---|---|---|
| Chat with a Career coach (6.2, 6.3) | Must have | 2.0b | I would rather ask than hunt through screens. Timing is a worry, see below. |
| Welcome question "Just laid off / Been searching / Changing fields" (6.2) | Must have | 2.0b | It sounds kind. I'm "changing fields", but I'm not laid off, and nobody asks about that. |
| Add resume, Facts found card, Confirm/Reject (6.5) | Must have | 2.0a | This is how my store gets credit. "Facts found" and "Reject" are fine words. |
| Fit read: Apply / Skip with reason (9.9) | Must have | 2.0a | An honest "skip this one" saves me weeks. |
| Deal-breakers first and the "Question for you" card | Nice to have | 2.0b | Useful. "With sponsorship" is a word I'd not know. |
| Bridge wording card (translate old words to new) | Must have | 2.0b | This is my whole problem: "shrink" and "labor model" versus corporate words. I need it in week one, not later. |
| Tailored resume, Word/PDF (6.5) | Must have | 2.0a (assumed, since it is the 1.x task) | It's the thing I actually send. |
| Gaps across jobs / three gap kinds (6.5) | Nice to have | 2.0b | "Needs a role to get" is honest. "Related work" is my best-case gap, and it's shown first. Good. |
| Skill coach and learning plans | Nice to have | 2.0b | Handy, but a second coach adds a Switch decision. |
| Flags a recruiter will see | Wouldn't use | 2.0b | Not my problem. I've had one employer. |
| Draft "who do you know?" note | Must have | 2.0b | I know many people but have no idea how to ask. |
| Contacts (6.5, 11.1) | Nice to have | 2.0b | Typing in people feels like homework. |
| Recruiter-screen prep | Must have | Now 2.1 | I'd have to wait. This is the call I'm most afraid of. |
| Interview stories ("I, not we") | Must have | Now 2.1 | Retail managers have great stories, and I'd want them soon. |
| Mock interviews | Nice to have | 2.1 | Later is fine. |
| LinkedIn edits and findability | Nice to have | 2.0b | I use Facebook, not LinkedIn much. |
| Batch read of 10 links | Wouldn't use | 2.0a | I'll look at one job at a time. |
| Wellbeing card | Nice to have | 2.0 | Kind, but "I'm safe" on a card scares me a bit. |
| Canvas and three-area layout (6.1) | Would put me off | 2.0b | Three panels is a lot. I'd not know what the right one is for. |
| Fact chips, solid or dashed (6.4) | Would put me off | 2.0b | Looks like computer code. See section 3. |
| Conversation list and coach picker with `@` (6.3) | Wouldn't use | 2.0b | I'd never type `@`. |
| Local counts, "Done so far" (decision 8) | Nice to have | 2.0b | I like seeing progress. |
| Backup and delete (6.7, Settings) | Must have | 2.0 | I need to know I can wipe it. |

**Timing.** 2.0a is "the guided engine already built, plus the design review's P0 and P1 items" (prd-decisions #1). The Claude-written chat I'd actually want to ask questions in is 2.0b and depends on the spike. So I get screens and buttons first, then chat. That's fine, as long as the buttons are plain.

## 3. First session and a typical day

**Getting in.** Section 6.2 starts with: "One question, as buttons". Good. It "can be skipped". I'd like that.

**Where I'd get stuck:**

- **"Just laid off / Been searching a while / Changing fields."** I'm still working, and I'm changing fields. A store manager with a job is the likeliest wrong-button case. Assumption: I'd pick "Changing fields" and be fine. I might feel odd that nothing says "still employed".
- **Facts found card (6.5).** "Confirm group (decision 7 rules)" is internal talk, but the button itself is fine. My worry is "Confirm" versus "Reject". I'd be scared of rejecting something and "breaking" it. The PRD does say "Rejected (3) · Undo", which would calm me down.
- **Fact chips, "solid for confirmed, dashed with the word 'unconfirmed'" (6.4).** I would not know what a chip is. If it says "unconfirmed" in words, I'd get it. If I had to tell solid from dashed by sight, I'd feel stupid and quietly stop.
- **"Checked against N of your facts" (6.4).** Only mildly reassuring. I'd not click it. The design decision to put this on every message helps me, because I don't have to look for proof.
- **"I left out a sentence that wasn't backed by your facts" (6.4).** I'd think I did something wrong, or that the app is broken. It needs to say the app held back a guess, not that I failed. I'd blame myself here.
- **Canvas (6.1).** The word "canvas" means nothing to me. Assumption: the screen would just say "Details".
- **Hand-over card: "Switch to the Skill coach?" (6.6).** Two coaches would confuse me. "Which one do I talk to?" is a call to my daughter. I'd rather have one coach.
- **Question for you: "With sponsorship" (6.5).** I'd stop on that word. I have no idea what it means.
- **Gaps card kinds: "needs a role to get".** This is honest, but it could feel like "you can't". The wording in 6.5 about rethinking targets would sting a person with no degree.
- **Paste sorting (6.3).** "Read this job / Read this page about me / Just talk about it" is clear, and I like that nothing happens until I press. Design decision 2 removes one extra click, which is good.

**A typical day.** The PRD says the daily surface is the Jobs table (prd-decisions #12), with Today as "a list of debts" improved by "Done so far". Good. I'd open it, see my three jobs and a next step each, and feel okay. I'd not live in the chat.

**Where I'd give up quietly:** the first time a card or a word doesn't match my screen. Nothing in the PRD says what happens when I click the wrong thing. Only "Every action can be undone" (principle 4, "Undo for 10 seconds") comes close, and 10 seconds is short for me. I read slowly, and I'd miss it.

## 4. What is missing, and what I'd cut

**Missing:**
- **A "still employed, quietly looking" path.** Section 6.2 covers laid-off, searching, or changing fields. Nothing covers someone who can't tell their boss.
- **No-degree handling, anywhere.** I searched the PRD for "degree" in my head: it appears only as something a resume can leave off (decision 3, "Coaches may help someone decide what to leave off"). Many corporate postings say "Bachelor's required". There's no way to say "I have 15 years instead", and no honest read on whether a degree line is a hard wall or a soft one. Assumption: this is the question I'd ask first.
- **Credit for managing people, budgets and schedules.** The tools talk about skills and gaps for engineers (Kafka, Kubernetes, Go). The examples in Appendix B and the personas are all engineers. Store-running work, like headcount, labour budget and shrink, is never named. I'd wonder if it's built for people like me. The decisions list "frontline" under Later (section 3), which is exactly me.
- **Plain-word setting for jargon.** "Fit read", "tier", "facts", "gate", "deal-breaker", "bridge" are everywhere.
- **Undo that lasts.** 10 seconds is too short for me. The PRD does say actions can be reversed later in Profile or Jobs, but it doesn't say where I'd find that.

**Cut or delay:**
- The `@` coach picker, the three-panel layout and the coach hand-overs for a first release. One coach and one screen would do for me.
- Recruiter flags and LinkedIn findability. They don't fit my first week.

## 5. Trust

**What would make me trust it:**
- "Never invents a fact" is the promise I care about most. I'd not send anything with a made-up number, because my district manager would ask me about it.
- "Checked against 4 of your facts, 1 unconfirmed" on every message (design decision 3). It is simple and I'd believe it.
- Nothing is read until I press a button (6.3). That reads as respect.
- Deal-breaker answers never go to Claude (prd-decisions #3), and the fixed, kind skip line: "It isn't a verdict on you" (decision 3).
- No server, no tracking, and delete in Settings.

**What would make me distrust it:**
- "Coaches" with a name. The PRD says role names only and an info panel saying it's Claude, so no fake people. Good. Design decision 4 says the coach words are "Written by CareerOS" until the real runtime ships. I'd like that said in plain words.
- If a sentence disappears, with no reason I can understand.
- If a dashed chip or "unconfirmed" scares me into thinking my resume is wrong.
- I'm not sure what "Claude account" means. I'm using my daughter's setup. I'd want "your data stays with you, on this account" in words I can repeat.

## 6. Top 5 improvements, ranked

1. **Add a no-degree and non-tech path** (sections 3, 7, 8.2, App. B). Give one example of a store manager turning headcount, budget and results into corporate words. Treat "Bachelor's required" as a question the coach can answer honestly. Move the frontline audience out of Later, or at least make it a worked example.
2. **Put Bridge wording and recruiter-screen prep in the first chat release** (7, 13, prd-decisions #2). Translation and "tell me about yourself" are my week-one needs. Stories and screen prep sliding to 2.1 hurts me most.
3. **Use plain words for the jargon** (6.1, 6.4, 6.5). Say "Details" for canvas, "Needs your OK" for unconfirmed, "A guess I held back" for the left-out sentence, "Can your employer sponsor you?" for sponsorship. Keep one glossary line under each.
4. **Longer, findable Undo** (principle 4, 6.5). Make it 30 seconds at least, and put a "Changed something by mistake?" link in Settings. Say what clicking does before I click.
5. **Start with one coach and one screen** (6.1, 6.6, 8.2). Make the Skill coach a card inside the Career coach until I ask for more, and add a "Still working, just looking" option to the welcome question (6.2).

**Would I come back tomorrow?** Yes, for the Jobs table and the "who do you know?" draft. I'd tell a friend, but only after someone showed her where the buttons are. This is a paper review, and I haven't seen it run.
