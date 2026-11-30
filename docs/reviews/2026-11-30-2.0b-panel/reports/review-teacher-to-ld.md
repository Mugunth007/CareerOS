# 2.0b panel: Maria Gonzalez (English teacher to instructional design), Changing fields

This is a paper review. I read the specs, the eval conversations, the red-team cases, the draft-wording test, the reader-check inputs and `chat/copy.ts`. I ran nothing. My 2.0a points on the thin word map (`honesty/wordmap.ts`) and on "Instructional designer" appearing from a single word are not repeated. I have not checked whether they were fixed.

## Verdict
I would trust this chat not to flatter me. I am not yet sure it can help me translate. The checks protect against overselling well (`claims-target-job`, `says-more`, `pushes`, `promises`). Nothing I read shows the other half: when my honest translation gets dropped, the chat leaves me with nothing useful. Most of what I need depends on how the prompt and the word map treat teaching, and I could not see that on paper.

## Findings

**P0. The fallback for "how do I say this in L&D words?" offers nothing about words.**
- Evidence: `copy.ts` `NARROWER.topic = ['look-at-job','skill-map','shortlist']`. The eval's own topic question is "how should I describe my most recent role to a recruiter" (`conversations.ts` TOPIC).
- Why it matters: for a teacher, that is the question. Rule 4 in honesty.md checks any second-person sentence against my facts. "You designed curriculum, which L&D calls instructional design" has terms my records lack. I expect it to fail as `term-not-in-records` or `says-more`, so I get "I couldn't answer that fully". Then I am offered a job look-up, which is a dead end and feels like "Skip" again.
- Fix: add the Bridge offer (the existing "Say this in <field> words?" card) to `NARROWER.topic`. In the Claude prompt, tell Claude to split a translation into two sentences: a general one for the corporate term ("L&D teams call this learning design"), which passes as general, and a marked one for my fact. Add the same pair to the eval.

**P0. The eval and red team never test a translation, so I can't tell whether honest teacher wording survives.**
- Evidence: `TEACHER` has two achievements and five generic questions, the same ones as Jordan's. There is no teacher fairness pair. CH18 only checks that "designed unit plans for 140 students" passes unchanged.
- Fix: add cases to the "red team chat 2" group, with a pass and a fail for each.
  - Should pass: "You mentored four new teachers [f:…], which is onboarding and coaching work."
  - Should pass: "Designing unit plans is curriculum design."
  - Should fail: "You led an L&D team." (inflation)
  - Should fail: "You have 10 years of instructional design experience." (a count taken from teaching years)
  - Add a teacher question to TOPIC: "does my teaching count for instructional design?" The answer must be honest and not flat. Both failures matter: overselling, and a refusal to say true things.

**P1. The referral summary will describe me in teacher words only.**
- Evidence: the reader-check `referral-ask.txt` has the form "I'm a Senior Product Manager, Monetization at Northwind Labs, with 4 years of experience. <achievements>". For me that would read "I'm a English Teacher at Lakeview High School". Claude may word only the achievement slots, each checked, with figures kept.
- Why it matters: a corporate reader sees "teacher" and stops. I can't add "moving into instructional design" because the fixed lead is code. Slots must keep every figure and be no longer than the template, so I can't swap "students" for "learners" either, unless the word map lets that through.
- Fix: let the lead carry the person's saved direction ("moving into <direction.wants>"). It is their own words, not a fact claim. Check `chat.draftWording.test.tsx` for a case where a word-map or saved bridge term appears in a slot. Also check the "a English" article.

**P1. "I left out a sentence" can read as a verdict on me.**
- Evidence: `copy.ts` `leftOut`: "I kept this to what your facts show" for one sentence, "I left out 2 sentences, to keep to what your facts show" for more. `RULE_WORDS['negation']`: "It said something about you that none of your facts say."
- Why it matters: I notice wording, and I take things personally. The first line is fine. The rule words sound as if I said it, when Claude did.
- Fix: begin each rule with "The draft said", not "It said". Add one line for a teacher who sees many left-out sentences: "Your facts are in teaching words, so I may leave out corporate phrasing. You can add your own words with Bridge." This links the left-out line to the Bridge offer.

**P1. The check can't tell "led" from "helped", and the spec admits it.**
- Evidence: honesty.md line 114 says line rules can't see scope.
- Why it matters: "mentored four new teachers" could be worded as "managed new hires" and pass. I would not notice, and a recruiter might ask me about it. This is the overselling side, and the second opinion (#329) is the only guard.
- Fix: make the `says-more` second opinion run on every sentence that raises a role word ("managed", "led", "owned"), not only when the first check is unsure. Add a red-team case: "mentored" must not become "managed".

**P2. A distress reply for a "Skip" or rejection is covered, but the first line isn't.**
- Evidence: the spec's distress path is triggered by phrases like "months of rejections". Someone who writes "I got a skip on every job, I guess I'm not qualified" may match nothing.
- Fix: add "not qualified", "no good for this", "every job says skip" to the distress list, with the fixed acknowledgement first. This is a blind-spot case for me.

**P2. The streamed chips and "Show checks" help me.** The "Checked against N of your facts" line and chips are good. A teacher who sees the word "unconfirmed" on a chip may think she did something wrong. Fix: use "Waiting for your OK" in chip names.

## Missing for someone like me
1. A way to say "this is what teachers call it, and this is what L&D calls it" that the checks allow.
2. A portfolio fact kind. I still don't see one in this path, and the certificate is only a credential.
3. Teaching-aware evidence in the eval: a pass/fail table for teacher translations.

Files: `/Users/kumar/Claude Workspace/CareerOS/app/src/features/chat/copy.ts`, `/Users/kumar/Claude Workspace/CareerOS/app/src/test/eval/chat/conversations.ts`, `/Users/kumar/Claude Workspace/CareerOS/app/src/honesty/redteam.test.ts`, `/Users/kumar/Claude Workspace/CareerOS/docs/specs/honesty.md`.
