# Content design lead: review of CareerOS 0.1.4 (2.0, "Coaching room")

## Verdict
The words are mostly good: short, honest, no exclamation marks, no praise. SYSTEM.md section 9 is followed well. I would use it. Five things hold it back for an anxious reader: the app uses three names for the checking idea, the support lines sit in a card and a settings page but the fixed words around them are thin, "gaps" appears in two senses, some buttons name a thing and not an action, and the coach hello reads like a feature list. Rewrites are below. My blind spot is polishing, so I have only rewritten what I would stop on if I were stressed.

## What works
- Mood acknowledgements (`MOOD_ACK` in chat/copy.ts): "I'm sorry. A layoff is a lot to take in, and it's fine to take this week slowly." It is warm without gushing. Keep it.
- Honest limits said plainly: `NOT_YET` "I can't answer open questions yet", `notAPerson` "It isn't a person". Not fake.
- Buttons mostly say what happens: "Confirm the fact", "Leave it out", "Save as my words", "Copy turns on once each sentence is settled".
- The first-week plan ("This week, gently", "Nothing on it is urgent") does not push.
- Errors give a next step: `DELETE_CONVERSATION_FAILED` "Check your connection and try again."

## Findings
| # | Severity | Area | Finding | Evidence | Recommendation |
|---|---|---|---|---|---|
| 1 | Major | Crisis wording | `CRISIS_REPLY` starts "I'm really sorry you're feeling this way", a template line that sounds like a script. It also says "the people on these lines" before the lines are shown. The lines are US-first and the opening is the same for everyone. | chat/copy.ts CRISIS_REPLY; messages.ts SUPPORT_LINES | Before: "I'm really sorry you're feeling this way. You don't have to go through it alone, and the people on these lines are there to listen now." After: "I'm sorry it feels this bad. You don't have to carry it alone. These lines are free, and someone will listen now." Lines: "In the US: call or text 988 (Suicide & Crisis Lifeline), any hour." / "Outside the US: findahelpline.com lists free, private lines by country." / "In danger now? Call your local emergency number." Keep the words fixed, as now. |
| 2 | Major | Crisis wording | The card button is "I'm safe". It is a claim the person must make, and it hides the lines. A person who is unsure has no honest button. Then `WELLBEING_DISMISSED` repeats the point. | chat/copy.ts IM_SAFE, WELLBEING_DISMISSED | Before: "I'm safe" / "The support lines stay here if you need them." After: "Close" / "Closed. The support lines are always in Settings." Assumption: "Settings" is where they live, as settings/copy.ts SUPPORT shows. |
| 3 | Major | Distress wording | `DISTRESS_REPLY`: "it makes sense to feel worn down. Keep today small: one thing is enough, or nothing at all." Kind, but "If it has gone on a while, talking to someone ... can help" is a pat on the head, and gives no way to reach anyone. | chat/copy.ts DISTRESS_REPLY | After: "That sounds hard, and it makes sense you feel worn down. Today can be small. One thing is enough, or nothing. If this has gone on for a while, it may help to talk to someone you trust. The support lines are here if you want them." Add the "Show the support lines" reply. |
| 4 | Major | Terms: checking | Three names for one idea: "Show checks" (header, Settings), "How this was checked" (CHECKED_TITLE), "Checks on this draft" and "Checked against N of your facts". "Check" also means a person's deal-breaker check ("Checking deal-breakers…"). The reader cannot tell if a "check" is code or Claude. | messages.ts SHOW_CHECKS; chat/copy.ts CHECKED_TITLE, DRAFT_CHECKS, CHECKING | One word: "check" means the code test against your facts. Use "Show how this was checked" for the switch, "How this was checked" for the title, "Checks on this draft" is fine. Rename deal-breaker steps to "Looking at your deal-breakers…". |
| 5 | Major | Terms: gaps | "Gap" means a skill a job asks for (Gaps card, `GAPS`) and also a break in your dates ("A gap of 5 months", `flagGap`). On a laid-off person's screen the second one stings. | chat/copy.ts flagGap, flagSince, GAPS_KIND | Skills: keep "Gaps" but title it "Skills you're missing for these jobs". Dates: "A break of 5 months between X and Y." Kind chip: "Break". Button "Add a career-break record" is already right. |
| 6 | Minor | Terms: fact/record/source | "Facts" is the main term, but "records" leaks into UI (`Facts found`, "Add a career-break record", "Review in Profile"), and "Added to your profile" vs "Facts found" name the same card idea. "Unconfirmed" and "Waiting for you" both mean not yet confirmed. | chat/copy.ts factsTitle, ADDED_KIND, UNCONFIRMED_WORD | Use "fact" for a thing about you, never "record" in what a person sees. Say "waiting for you to confirm" everywhere, or "Not confirmed" everywhere. My pick: "Not confirmed yet". Change the career-break button to "Add a career break". |
| 7 | Minor | Hello message | Opening message reads as a feature list: "I help with jobs, networking, your resume and the first weeks of a search. For now I can read your resume or a job you paste here, and tell you what the coaches will do." A tired person needs one next step. | Seen in the app at #/c/new; CAREER_HELLO, FOR_NOW | After: "Hello. I'm the Career coach. I can help with a job search, one step at a time. Where would you like to start?" Then the three replies. Drop "tell you what the coaches will do". |
| 8 | Minor | Buttons that name a thing | "Open", "Open Profile", "Open Jobs", "Review in Profile", "Switch"/"Stay" are fine, but "Add my resume" is ok while "Answer", "Dismiss" and "Edit" do not say what happens, and "Read my fit" breaks the verdict language. | chat/copy.ts OPEN, DISMISS, READ_MY_FIT; today/copy.ts ANSWER | "Open job", "Answer questions", "Don't save this" (Dismiss), "Check my fit for this job" or "See if I fit". The app's own promise word is "fit read", so "Read my fit" is ok as a verb only if the card is called "Fit read". Keep it, but never "Read the fit" (today/copy.ts `readFitFor`) and "Read my fit" both. Pick "Read my fit". |
| 9 | Minor | Jargon | "Hand-over", "Bridge wording", "Batch progress", "Must-have"/"Core"/"Also listed" (fit/copy.ts), "material", "deal-breaker". | chat/copy.ts HANDOVER_KIND, BRIDGE_KIND, BATCH_KIND; fit/copy.ts GROUPS | "Hand-over" -> "Suggested coach"; "Bridge wording" -> "Your wording for this skill"; "Batch progress" -> "Reading your jobs"; fit groups "Must have / Core / Also listed" -> "Must have / Important / Nice to have". "Stays here as material" -> "Stays here, but it isn't a fact about you." |
| 10 | Minor | Verdict names | Verdicts are "Apply with a referral" and "Skip this one" (targets/copy.ts, messages.ts), but the chat says "read", "fit read", "Skip" and "Put this time into a better-fit job". Same idea, different words; "Skip this one" sits next to "Skip for now" (mood, questions). | targets/copy.ts:58; messages.ts:48; chat/copy.ts NEXT_SKIP, SKIP_QUESTIONS | Keep the three verdict names exactly, in the chat as well. Rename the two "Skip for now" buttons to "Not now" so "Skip" always means the verdict. |
| 11 | Minor | Error tone | "The conversation wasn't deleted" says what happened, but "Check your connection" may be wrong: this runs in a Claude account. Also `TOO_MANY_*` messages state a number with no help beyond delete. Restore error "didn't finish, so nothing here changed" is good; copy that pattern. | chat/copy.ts DELETE_CONVERSATION_FAILED, UNDO_DELETE_FAILED | "Couldn't delete this conversation. Nothing was removed. Try again." "Couldn't bring it back. Try again." (Assumption: connection is not the only cause.) |
| 12 | Minor | Today page | "Facts waiting for you", "Questions waiting", "What's due", "Nothing needs you right now." mix "waiting" and "due". `LEDE` "Take it one thing at a time" is kind, but "Nothing needs you right now" can read as a cold dismissal on an empty week. | today/copy.ts DUE, QUESTIONS, FACTS, NOTHING_NEEDED, LEDE | Headings: "Due soon", "Questions for you", "Facts to confirm". Empty: "Nothing to do today. That is fine." |

## Missing for someone like me
1. A glossary the team keeps to. Proposed, short:
| Use | Avoid | Meaning |
|---|---|---|
| fact | record, basis, claim | One true thing about you that you confirmed |
| confirm | approve, verify | You say it is true |
| source | origin | The words a fact came from |
| check | verify, validate | Code compares a sentence with your facts |
| fit read | score, rating, match | What a job asks for against your facts |
| Apply / Apply with a referral / Skip this one | tier (not shown to readers) | The three verdicts |
| must have / nice to have | gate, core, listed | How much a job needs it |
| break | gap (for dates) | Time between jobs |
| coach | agent, assistant | Claude in a role, never a person |
2. A one-line "who is this" on the first message: "You are talking to Claude, in a coach role."
3. Crisis words for non-US readers beyond a link (lines vary), and an easy way to reach them from any page, not only Settings and the card.

## Questions for the owner
1. Should "I'm safe" go? I recommend "Close", because the fixed words should not ask anyone to say how they are.
2. Is "Not confirmed yet" the one word to use for facts, replacing "Unconfirmed" and "waiting for you"?
3. Is "fit read" (not "read the fit" or "fit") the final name for the thing the verdict comes from?

## How I reviewed
Read PROTOCOL.md, SYSTEM.md section 9, app/src/features/chat/copy.ts (all), today/copy.ts, settings/copy.ts, messages.ts (support lines, SHOW_CHECKS), and grep'd fit/copy.ts and targets/copy.ts. Opened my own tab at #/c/new and read the page text: seen live was the hello message, three replies, composer hint and "Show checks". Today, Settings and card states were judged on paper from copy.ts, not run (no seed). I did not read the PRD or prototype in full, so the PRD's own templates may differ. Did not read my-trial/. Read only: no edits.
