# 2.0b panel: Oleksandr Bondarenko, New to the country and Something else (searching in Canada)

Paper review. I did not run the app. I did not read `my-trial/`. I did not repeat 2.0a items that are fixed: the work country (#424), the school note (#427), and the credential statuses "Applied" and "Assessed as equivalent". They are now in the copy.

## Verdict
I would try the chat. The Cyrillic and Latin tests are a good start, but they cover only the easy case. I would trust the check more if the product said what it does when I have not saved a spelling. The Canada lines are honest but too thin for my case, which is a regulated engineer in Alberta.

## Findings

**P0-1. The Latin spelling passes only after I save it. Nothing tells me to.**
- Evidence: `redteam.test.ts` CH12 (Яндекс) and CH13 (Yandex). CH13 sets `aliases: ['Yandex']` first. There is no test for Latin "Yandex" when no spelling is saved.
- `claims.ts` line 298 sends the sentence to the line rules. I assume a proper name that is not in my records gets dropped. That would drop a true fact only because my resume was translated.
- The "left out" text says only "wasn't backed by your facts". I would think my fact was false.
- Fix: add the test with no alias. When the rule is `name`, or a proper-name rule, say: "A name here is not spelled the way your resume spells it. Add the other spelling." Link it to "Other spellings". Spec: `chat.md` line 236.

**P0-2. The check is blind to a lower-case Cyrillic name.**
- Evidence: `NAMED_AFTER` in `claims.ts` line 198 starts with `[a-z]`. A name like "at яндекс" is never read. B10 (#10) is still open (`redteam.test.ts` line 264).
- My true fact is not dropped, which is safe for me. But a false Cyrillic employer would pass unchecked. I would not repeat "every sentence is checked" while this is true.
- Fix: use `\p{Ll}` for the first letter, and add a Cyrillic case to "red team chat 2".

**P1-3. "may not require" can be read the wrong way.**
- Evidence: `CANADIAN_EXPERIENCE`, `copy.ts` line 838: "employers may not require Canadian experience".
- I read this two ways: "are not allowed to" or "might not". I would read it as "might not", which is the wrong advice.
- Fix: "In Ontario, employers are generally not allowed to ask for Canadian experience as a rule. This is general information, not advice." The owner should check this against the Ontario source and name it. It is not true everywhere, so keep "in some provinces".

**P1-4. The regulator is never named.**
- Evidence: `copy.ts` line 837: "your provincial regulator". `countryLines` has no regulator line.
- "Regulated" is not explained. I do not know who to call. For engineers it is the provincial body (in Alberta, APEGA), and nationally Engineers Canada. The owner must verify the names before they go in.
- Fix: say "A regulated job is one where you need a licence by law, such as engineer or nurse." Then add a fixed line: "Search for your trade's regulator in your province." If the owner verifies them, name the bodies.
- Also say a degree assessment is a separate step from a licence. I still have no steps for recognition (my 2.0a finding 3).

**P1-5. The notice line gives no number and no place to look.**
- Evidence: `messages.ts` line 296: "minimums are set by each province".
- This is honest, and I would not want invented numbers. But "check your province's employment standards" has no name. Fix: add "Search for 'employment standards' and your province's name".
- Also, which notice is it? My notice to leave, or the employer's notice to lay me off? Say which one.

**P1-6. Idioms are still in fixed words.**
- Evidence: "no worries if nobody comes to mind" (`chat.md` line 193); "backed by" (line 236); "Checked against".
- Fix: "It is fine if you do not know anyone." "Not supported by your facts".

**P1-7. The Canada lines are chosen only when the word "Canada" is written.**
- Evidence: `messages.ts` line 314 matches `\bCanada\b` only. A posting that says "Calgary, AB" gets the general lines.
- A job in Canada, searched from the "Something else" route, then shows the general words. Fix: map Canadian province codes and names to Canada.

**P2-8. "Authorised" is written for Canada.** Canadian postings write "authorized". The 2.0a rule is one spelling per country. Fix: use "authorized" for Canada (`messages.ts` line 304; `authorisedWord`).

**P2-9. The wellbeing phrase lists are English only.** This is stated in Settings, which is good. I may write in Ukrainian when I am distressed. Assumption: the check would miss it. Say this once on the crisis card, beside the lines.

## Would I trust it?
- I do trust the rule that a sentence about me is checked. I trust it less because of P0-1 and P0-2.
- "Your answer carries over... never goes on your resume" matters to me.
- A permanent resident answers yes to the work question. The Canada help text says so, in plain words.

## Missing for Canada
1. Who the regulator is, and the order: assessment, then licence.
2. Statement that foreign years count, and how a "Canadian experience" posting is read in a fit read. Today it is only a card.
3. A newcomer-service note, not a school note.
4. A glossary: "regulated", "credential assessment", "sponsor".

## Not judged
I did not read the Claude prompts. I cannot judge how Claude writes the replies, or whether it keeps Cyrillic names, from the tests alone.
