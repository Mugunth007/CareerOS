## Startup CTO (startup-cto): interview prep and mock interviews (#355, #356)

**Verdict: I'd pass on this as interview prep today. The prep card is honest and the system-design paragraph is fine. The mock asks one lazy question five times and gives feedback too thin to change an answer.**

### 1. Prep cards
- Question areas copy the posting, so they are only as good as the posting. "Excellent communication skills" is not something a real interviewer asks.
- "No story yet [Build a story]" is useful and honest. Card 2 tells Jordan, a PM, early that they are a stretch for Globex.
- Matching is weak. The Northwind pricing story matches both "5 or more years" and "payments or billing software"; a tenure line matched to a pricing story is a coincidence. Card 2 matches "8+ years building distributed systems" to a PM story: false comfort.
- The system-design paragraph is sound but generic. It leaves out what I score: state requirements and scale first, name what breaks, say what you'd cut. It never says the real gap is having no platform history.

### 2. The mock
- Four of the five questions share one template, "Tell me about a time your work showed this: X". I'd ask "Walk me through the pricing migration. What did you own, and what broke?" The questions come from requirements, not from Jordan's confirmed achievements.
- The interviewer's priorities (ownership, numbers, no inflation) reach only the feedback, never the questions. No follow-ups.
- The fixed feedback is the right kind but too generic: it doesn't ask for a number. Claude's checked points are the right idea: no invented praise. Keep the two-minute prompt.

### 3. Top fixes
1. Build mock questions from the person's confirmed achievements: "Walk me through <achievement>. What did you do yourself, and what went wrong?" Use "Tell me about a time…" only when none matches.
2. Add a fixed feedback point: "Did you give a number, and say what it was measured against?" and a follow-up: "What would you do differently?"
3. Stop matching a story to a requirement just because it shares a position. Where the gap is big, say "You have no evidence for this yet. Be ready to say so plainly."

**Blind spot:** I like startup-style probing. A big-company candidate may get "No story yet" from matching that is too literal; check it doesn't punish them.

Files read: docs/reviews/2026-11-30-2.1-panel/samples.md, docs/specs/interviews.md, app/src/features/coaches/interviewers.ts.
