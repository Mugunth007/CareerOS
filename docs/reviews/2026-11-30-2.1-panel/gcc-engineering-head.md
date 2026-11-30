## Engineering head at a global capability centre (gcc-engineering-head): interview prep and mock interviews (#355, #356)

**Verdict: sound and honest, but it would not get a services-background candidate through my panel. The prep and mock never ask for what I screen on (personal build, ownership, notice period and CTC), and the sample shows prep and mock questions that don't fit the role.**

### 1. Prep cards
- Card 2 (Globex Staff Platform Engineer) is the right kind of card. Its areas are distributed systems, payments API design and Kubernetes, in the posting's words. But all three show "No story yet", so the card mostly says "you have nothing". That is honest, and it is what I would find too.
- The one match is wrong. "8+ years building distributed systems" is matched to the Northwind pricing story (rec_pos_senior, rec_ach_pricing), which is a PM story. Matching on a position record is too loose: a position match should not count as a story for an engineering requirement. That is false comfort.
- The system-design note is sound and nothing is made up. It is also thin. It misses "say 'I' for the parts you owned, and name what you would change", which is my real test.
- Card 1 (Acme PM): rec_skill_sql exists in the facts, yet SQL shows "No story yet". The matching ignores skills.
- Missing for my panel: a "what I will ask you directly" block with notice period, current and expected CTC, location, and why you are leaving.

### 2. Mock (gcc-engineering-head)
- The questions are the same "Tell me about a time your work showed this: <requirement>" lines whichever interviewer is chosen. The interviewer's voice only reaches the feedback. I would ask "What did you personally build? What was your part, not the team's?" and "Which decision was yours?"
- Nothing makes the candidate say "I", so the "we" problem I see all day goes unpushed. Fixed feedback point 1 (did you say what you did yourself) is the right one.
- Fairness is sound. The prompt carries no name, school, location or dates.

### 3. Top fixes
1. For each mock question, add "What was your part, and which decision was yours?" and a fixed follow-up, "What would you do differently?"
2. In the story matcher, drop matches that rest only on a position record; require an achievement or skill record that shares the requirement's main word.
3. Add a fixed "Be ready to say" block to the prep card: notice period, current and expected pay, location, why you are leaving. Label it general, with no figures supplied.

Files read: docs/reviews/2026-11-30-2.1-panel/samples.md, docs/specs/interviews.md, app/src/features/coaches/interviewers.ts.
