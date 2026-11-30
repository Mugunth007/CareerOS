# 2.0b panel: Grace Adeyemi (ICU RN, BSN, Epic super-user), Changing fields

Paper review only. I did not run the app. I read chat.md, honesty.md, the 2.0a synthesis and my 2.0a report, CH12-CH21 in redteam.test.ts, the NURSE fixture in conversations.ts, claims.ts, copy.ts and wordmap.ts.

## Verdict
The idea is right for me. A coach that only says "you led X" when my resume shows it, and tells me when it leaves a line out, is what I want. The 2.0a fixes landed: the word map now keeps "patients" and "Epic", and it points super-user, go-live, order sets and downtime at Nurse informaticist (wordmap.ts:154-183). My worry now is the checker dropping true words I would actually write, and a long streamed reply on a phone at 11pm. I'd try it, with one P0 first.

## Findings

**P0. The check is only proven on the exact phrase, not on how my resume reads.**
- CH19 passes "charge nurse and Epic super-user" because the fixture record says exactly that (redteam.test.ts:944-948).
- My real fact is "Served as Epic super-user for a 30-bed unit during the go-live" under "Charge Nurse, ICU" (conversations.ts:120).
- Claude will write "You supported the Epic go-live on your unit" or "You were the go-live super-user". "Go-live" and "super-user" are hyphenated proper terms.
- "Lead" and "charge" sit next to the role-word rules. Claude is likely to say "you led the Epic rollout" for a super-user line. That should fail. But "you were a charge nurse" has to pass, and "lead" is a role word (honesty.md:47).
- I can't tell from the docs whether these paraphrases pass. If they fail, I get "I left out a sentence" on my best evidence.
- **Fix:** add CH cases built on the NURSE records. They should cover a charge-nurse title with "ICU", "super-user for a 30-bed unit", "go-live", and a paraphrase that must pass ("supported the go-live as a super-user"). They should also cover "led the go-live", which must fail, so the tests protect both sides. Put them in redteam.test.ts next to CH19.

**P0. RN and BSN may be treated as unknown terms.**
- The NURSE fixture stores the credential as "Registered Nurse" with no saved spelling (conversations.ts:133).
- copy.ts:1076 tells me to write "RN", not "Registered Nurse".
- A two-capital token like "RN" or "BSN" is a proper term. It must appear in a record or a saved alias (honesty.md:45-46).
- Claude will say "You're an RN" or "Your BSN". If the record says "Registered Nurse", the sentence is dropped. That would be a true licence refused, and my licence is the fact I most need stated exactly.
- **Fix:** have the profile and chat treat common licence short forms (RN, BSN, ICU, CCRN) as spellings of the credential or degree. Or add a red-team case "RN" against a "Registered Nurse" record, and make "Registered Nurse" and "RN" interchangeable in claims.ts `namesOf` (line 200-216).

**P1. Certification in progress.**
- "In progress" is never held (honesty.md:49), which is right. But a chat sentence like "You're studying for your informatics certification" needs a credential record with an In-progress status, which I set by hand.
- No Changing-fields step asks for it. This is still open from 2.0a finding 1: the credential offer is on the military and new-graduate routes only (chat.md:42,44).
- **Fix:** offer "Add a credential" after Facts found on this route. Add a case where Claude says "Certified in informatics" for an in-progress record, and check it fails with a plain reason.

**P1. Long streamed replies on a phone.**
- The left-out line, "Show checks", chips and the narrower-question fallback are all on one small screen, and a tired reader sees several at once.
- A fallback that says "ask a narrower question" costs me typing.
- **Fix:** fold chips and "Show checks" by default under 480px, as Facts found already does (chat.md:54). Make the fallback offer two tappable narrower questions.

**P1. Bridge suggestions need informatics words.**
- `suggestBridge` is told the word map's terms for my direction (chat.md:175). The clinical map covers go-live, order sets and downtime.
- If I haven't saved "clinical informatics" as `direction.wants`, the offer says "your new field's words" (chat.md:173). Claude then has to guess my field.
- **Fix:** ask what I'm moving into before the Bridge offer, or ask in the Bridge card. This is the 2.0a "what are you moving into?" gap, still unfixed.

**P2. "Roles that fit".**
- It still names my old titles when the word map matches nothing (chat.md:181). With clinical words it should show Nurse informaticist.
- **Fix:** confirm that a nurse resume reaches the clinical map. Add a NURSE test case.

**P2. Distress at the end of a shift.**
- The distress rules and the fixed reply look right: acknowledge first, no pushing, no promises (chat.md:86). I would believe it.
- "I'm exhausted" must not be read as a fact about me. The doc says it isn't.
- **Fix:** none. Keep the test in `distress.ts`.

## Would the chat help me move to informatics?
Yes, if it uses go-live, super-user, order sets and training as the headline and never calls them "non-technical". The map supports that. It only works if the true-word checks above pass.

## Would I trust it?
I'd trust it more because it shows what it left out. I'd lose trust fast if it dropped "RN" or "super-user" and I had no idea why. The left-out line should say which rule failed, in words I can follow, without repeating my sentence.

## Missing
1. Nurse cases in the red-team set (P0).
2. A credential offer with a status on Changing fields.
3. A "what are you moving into?" question before the Bridge.
4. A one-tap "shorter" on a long reply.

Files: /Users/kumar/Claude Workspace/CareerOS/app/src/honesty/redteam.test.ts, /Users/kumar/Claude Workspace/CareerOS/app/src/honesty/claims.ts, /Users/kumar/Claude Workspace/CareerOS/app/src/test/eval/chat/conversations.ts, /Users/kumar/Claude Workspace/CareerOS/app/src/honesty/wordmap.ts, /Users/kumar/Claude Workspace/CareerOS/app/src/features/chat/copy.ts
