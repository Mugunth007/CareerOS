# Owner decisions on the 2026-11-27 review

These are the owner's answers to all 13 decisions in [SYNTHESIS.md](SYNTHESIS.md) ("Conflicts for the owner to decide"). The roadmap at the end is re-ranked to match them. Nothing here is built yet. Each item is a GitHub issue (#47 to #96), and the build order is in the roadmap issue #97.

## Decided

### 1. A must-have the profile doesn't show: ask, don't skip

CareerOS asks. When a job has a must-have that no fact shows (work authorization, sponsorship, relocation, on-site days, clearance, licence), the fit read asks "Can you meet this? Yes / No / With sponsorship". "Skip this one" is forced only on an explicit No.

How it is built:
- The answers are a new kind of fact that the person states, and it counts as confirmed because they typed it. It lives in CareerOS's own store in the person's Claude account, the same place as the rest of the profile. It is not on the device and not on any CareerOS server, so promise 3 holds.
- Code compares each answer with the gate. Claude doesn't need to see these answers to decide Skip, so the fit prompt doesn't get them.
- The answers are never printed on the resume or in LinkedIn edits.
- An answer carries over to every job with the same kind of gate, and the person can change or delete it in Profile.
- Fixes 0.1.1 defect 1 and feature 1.

### 2. Bridge wording for career changers (owner chose the recommended approach)

The person may describe real work in the new field's words, as long as those words are theirs and add no new facts.

1. **Your words, attached to a real fact.** "Describe this in your own words" sits on every Transferable and Partly item in the fit read, and on any position or achievement. It opens Add by hand with the original fact beside it. The new text is saved as "Your words" and is linked to the original fact, which is kept as it is.
2. **Ordinary words are free.** The bridge may use new common words and the posting's vocabulary ("lesson planning" can become "designed training for 120 learners a term").
3. **No new facts.** Every number, name, product, employer, school and date in the bridge text must already be in the linked original fact. The existing numbers, number-words and proper-terms rules run against the original fact, not against the bridge text itself.
4. **No new rank or scope.** Role and seniority words (manager, lead, senior, head, director, owned, sole) must be in the linked original fact. A bridge can't turn "helped" into "led".
5. **Titles stay real.** The position heading always shows the real title. The person may add a plain-words title beside it, such as "First Sergeant (operations and logistics lead for 140 staff)". It is shown as their words, it is checked under rule 3, and it can't replace the real title.
6. **Intent isn't evidence.** An "aspiring", "seeking" or "transitioning to" headline or summary line is allowed as a clearly marked goal. It never counts as evidence for a title or role word. This closes red-team finding 6 (test B9).
7. **It is visible.** On the resume screen, bridge lines are marked "your words" and counted before download, like unconfirmed lines are today.

Covers feature 8 and the role-word, headline-evidence and veteran-title findings.

### 3. Leaving roles and years off a resume: yes

For each resume, the person may leave out a role, school, credential or year, and may fold earlier jobs into one "Earlier career" line with no dates.

Rules:
- Leaving something out changes only that resume. It never rejects the fact and doesn't affect fit reads.
- It is always the person's choice, never Claude's suggestion.
- The resume screen lists what was left out ("Left out by you: 2 roles, graduation year") before download.
- Leaving something out never changes what remains. Dates and titles that are shown stay exact.

Feature 17 moves to **Now**. It also addresses the senior executive's age-bias concern.

### 4. Beachhead: US tech workers first

The first audience is laid-off or transitioning tech workers in the US. Most already pay for Claude and use the desktop app. Other profiles come later: international, frontline, returners, new graduates, executives and the regulated professions.

Consequences:
- The README and site should say who it is for now: "Built first for tech professionals in the US. English-language resumes, US Letter."
- International and other-audience items move to Next or Later (see the roadmap below). The fixes that protect everyone stay in Now: the honesty fixes, eligibility answers, privacy and accessibility.
- Unicode PDF names stay in **Next**, not Later. Many US tech workers have accented or non-Latin names, and the PDF refuses them today.

### 5. LinkedIn: keep the browser import

The browser reader stays as the import path, and the data-export import is not built for the first listing. Two reviewers (privacy counsel, plugin directory) rated this a risk. Keeping it means these become **must-do before going public**, not optional:
- Remove the randomised `humanPause` (`app/src/features/linkedin/folio/read.ts`). Read at a fixed, plain pace, or as fast as the page allows.
- Check that the profile is the person's own before reading (moved out of #8 as a blocker).
- Show a short note in the app on LinkedIn's terms and what is read.
- Get a human review of the LinkedIn import against LinkedIn's User Agreement and Anthropic's policies before the directory submission (#5).

### 6. Public history: remove the personal email

Before the repo goes public (#5), the history is rewritten so that no commit carries the owner's personal email. Commits are re-attributed to the GitHub noreply address, and the clean history is published.

Notes:
- This rewrites every commit hash and needs a force-push to `main`. Open PRs (including #46) must be merged or rebased first. It is done once, on the owner's explicit go-ahead at that time, with a backup of the old history kept locally.
- Set the repo's commit email to the noreply address now, so new commits don't add to the count.
- Add it to the #5 checklist.

### 7. The other seven: the recommended defaults

The owner accepted the recommended option for each.

| # | Question | Decision |
|---|---|---|
| 3 | Fast "Confirm all" vs rubber-stamping | Keep "Confirm all", but only for facts whose text matches their quote. Put it below the list, show a count in the label, and add undo. |
| 5 | Keywords vs "the job's wording is not evidence" | A plain list of posting terms the resume lacks, with "Add it to your profile if it's true". No score, no stuffing. |
| 6 | Outcome measurement under "no tracking" | None for now. Later, maybe a summary the person reads and sends themselves. |
| 9 | Tone: blunt or kind | "Honest and kind". Keep Skip, add one fixed line under it ("This is about the posting, not about you"), and acknowledge a rejection. |
| 10 | Plugin packaging | Pin the SHA-256 of `app.js` in the shell page, so any code change needs a new plugin version. |
| 11 | PDF | Make Word the default download and say it is the accessible format. Tag the PDF later. |
| 12 | Fit verdict strictness | Next steps come from fixed templates. The verdict floor is "Apply" only if no core item is new. Code may only lower a verdict. |

## Roadmap for the US tech-worker launch

The numbers refer to the fixes (F) and features in [SYNTHESIS.md](SYNTHESIS.md).

### Now: before going public

**Honesty**
- F2: compare each fact's text with its quote, cap quote length, and accept "present" only next to an end date.
- F6: fit next steps from fixed templates; checks on the reason and notes; the verdict floor.
- F7: change the "Nothing is used until you confirm it" copy.
- F9: wider lists of role and quantity words.
- F23: an "ignore instructions" rule in readResume and readLink.

**Eligibility**: F1 via decision 1 (feature 1).

**LinkedIn and plugin**
- F3, via decision 5.
- F4: pin the hash of `app.js`.

**Privacy**
- F8: fix PRIVACY.md, and make Delete everything run until nothing is left.
- F10: self-host the fonts and pin the hashes of the CDN libraries.

**Launch**
- F5: state the Claude account and desktop-app requirement, and close #3 and #4.
- F21: refresh the stale listing assets.
- F22: CONTRIBUTING.md, SECURITY.md and the issue-template labels.
- The history rewrite (decision 6).

**Accessibility**
- F11: contrast tokens and the focus outline.
- F12: live regions and focus after Move or Remove.

**Resume output**
- F13: document language in the exports, and Word as the default download.
- F14: separate employer, title and dates, use standard section names, and replace "From" and "Until" dates.

**Jobs list**: F16, keep an Offer on Today and update the next step after Applied.

**Features**
- 2: a review pass that makes Confirm meaningful.
- 3: "Left out, and why".
- 4: undo, plus a list of rejected facts.
- 5: status dates and follow-ups.
- 7: an eval harness the owner runs.
- 8: bridge wording (decision 2).
- 11: a sample profile to try first.
- 17: leaving things out of one resume (decision 3).

### Next: soon after launch

**Features**
- 6: Unicode PDF font.
- 12: guided prompts for scope and ownership.
- 13: phone-screen prep sheet, then mock interview (#7).
- 14: referral and outreach helper.
- 16: career-break record (laid-off workers have gaps too).
- 18: pay, location and on-site limits compared in code.
- 20: cover letters with checked sentences.
- 21: progress and wellbeing on Today.
- 22: second "says more than your record" warning.
- 23: bulk add jobs and read their fit (laid-off engineers with many open postings).
- 24: phone-width pass.
- 25: privacy controls.
- 26: display settings.

**Fixes**
- F15: fairness rules in the fit prompt, and leave name and contact details out of it.
- F17: plain words for the job groups and tiers.
- F18: warn when the installed app can't read links.
- F19: Cancel on Claude calls.
- F20: tag colours.
- F24 to F27: minor fixes.

### Later: after the beachhead

**International** (features 9, 19, 27)
- A4 and international CV options.
- UK and India gates.
- Non-English sources.

**Other audiences** (features 15, 28)
- Structured credentials and clearance: regulated professions and veterans.
- Projects and coursework: new graduates.

**Channels**
- 10: LinkedIn data-export import, if the browser import becomes a problem.
- 29: coach and outplacement support.
- 30: LinkedIn write-back, or close #6.
