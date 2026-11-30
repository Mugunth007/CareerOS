# Privacy

CareerOS is built to keep what you tell it in your own hands. This note says what that means, and where it has limits. It describes CareerOS 2.0a, the guided Coaching room.

## What is stored, and where

Everything you add is stored in your own Claude account, in storage that belongs to the CareerOS page. The people who made CareerOS do not receive any of it. There is no CareerOS server and no CareerOS account.

What it keeps:

- **Sources:** the text of each resume, job posting and page you add, as it was read.
- **Facts:** your profile, one fact at a time, each with the words it was read from and whether you confirmed it. Credentials are facts too: their name in your words, the issuer, the region and the status.
- **Jobs:** each job's company, role, place, pay, requirements, tier, status, dates and next step.
- **Fit reads:** how your facts meet each job's requirements, and the verdict.
- **Resumes:** the lines written for each job, and what was left out and why.
- **What you want next:** your answers to "What kind of role do you want next?" and "Anything you won't accept?".
- **Answers:** what you said to a job's deal-breaker and must-have questions, such as work authorisation, relocation or a degree.
- **Your choices:** the theme, where you're searching, your notice period, the month your money plan runs to, and similar settings.
- **LinkedIn:** the LinkedIn text you imported or typed, and the edits written for it.
- **Conversations and messages:** what you and the coaches said, and the cards in each conversation. A card points at the records it shows. It does not keep a second copy of them.
- **Plans:** the First-week plan and learning plans, and what you ticked.
- **Drafts:** messages for one job, built by code from fixed templates and your facts, with your edits.
- **Contacts:** people you added: a name, a company, a role, how you know them and an optional private note.
- **Other spellings:** other ways a company, school or credential is written, such as a short form or a former name.
- **Career breaks:** dates, a label you choose and an optional reason.
- **Activity:** what you did and when, such as confirming a fact or changing a job's status, for Today's "Done so far". It holds ids and fixed values only, never words. Days older than two years are removed.
- **Runs:** where a job such as reading several pasted jobs has got to, so it can carry on after a reload. A run keeps a link or where the pasted text is, never the text itself, and drops even that when it ends. Ended runs are removed after 30 days.
- **Diagnostics:** a log of CareerOS's calls to Claude, with no words in it. See [The diagnostics log](#the-diagnostics-log).
- **Backups kept in your account:** before CareerOS updates your data to a new version, it saves a backup in your account first. It keeps the latest two.

Your answers to deal-breaker and must-have questions decide whether CareerOS tells you to skip a job. They are never put on a resume, into a draft or into LinkedIn edits.

## What each Claude call sends

CareerOS calls Claude only for the six tasks below, and only when you ask for one. Each call is sent from the CareerOS page in your own Claude account, through the artifact service's call to Claude, and Claude's own privacy terms apply to it. CareerOS does not change them. Only the text that task needs is sent. Text from resumes, postings and web pages is marked as data, and Claude is told never to follow instructions in it. If Claude's answer comes back in the wrong shape, the same text is sent once more.

| Task                 | When                                                                                        | What is sent                                                                                                                                                                                                                                                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `readResume`         | You add a resume, as a file or pasted text, on Profile or in a conversation                 | The whole text of the resume, including any contact details written in it                                                                                                                                                                                                                                                                                            |
| `readLink`           | You add a link to a page about you, such as a portfolio                                     | The text of that page, as the Claude desktop app's browser read it                                                                                                                                                                                                                                                                                                   |
| `readPosting`        | You add a job, as a link or pasted text, one at a time or up to 10 at once                  | The whole text of the posting                                                                                                                                                                                                                                                                                                                                        |
| `assessFit`          | A fit read for one job, including each job in a batch                                       | Your facts, except ones you rejected, one line each: your name, headline and location; each role's organisation, title, place and dates; each school, degree and field; each credential's name and issuer; skills; link labels; achievements. Then the job's role, company, location, pay and requirements, and what you want next and won't accept, if you answered |
| `writeResume`        | You ask for a resume for a job                                                              | Your facts, as for `assessFit`, and which achievement belongs to which role. Then the job's role, company and requirements, and which facts the fit read matched to each requirement                                                                                                                                                                                 |
| `writeLinkedInEdits` | You ask for LinkedIn edits                                                                  | Your facts, as for `assessFit`. Your current LinkedIn headline, About and role descriptions. The role, company and requirements of your tier 1 jobs, or of every job if none is tier 1                                                                                                                                                                               |
| `route`              | 2.0b only, not in 2.0a: you type something the coach's set replies don't understand         | Only the words you typed in that message, never pasted text, and the list of steps the coach can offer there (with your saved jobs' role and company). A message with words of crisis or distress is never sent                                                                                                                                                      |
| `secondOpinion`      | 2.0b only, not in 2.0a: after a coach reply Claude wrote, once per reply                    | Only the reply's sentences about you that cite your facts, each with the facts it cites. Never your profile, the conversation, a posting or anything you keep private                                                                                                                                                                                                |
| `suggestBridge`      | 2.0b only, not in 2.0a: the coach offers to put one of your facts in your new field's words | That one fact and the role it is from, what you said you want next, and the word map's terms for it. Never your other facts, the conversation, a posting or anything you keep private                                                                                                                                                                                |

Before you add a resume or a file, leave out your date of birth, photo, nationality, health details, patient details, ID numbers and anything you would not share with an employer. The coach says so before the first upload, the same on every route.

Your email address and phone number are not in the facts sent with `assessFit`, `writeResume` or `writeLinkedInEdits`. They are sent with `readResume` only if they are written in the resume.

**Conversations.** In 2.0a the coaches' replies are written by code, from fixed words and your saved records. A message you send in a conversation is not sent to Claude. The only exception is something you choose to have read: a posting you paste or type after "Look at a job", pasted text or links you choose to read as jobs (one, or up to 10 at once), pasted text you choose to add to your profile, a link you choose to read as a page about you, or a file you attach. That goes to `readPosting`, `readLink` or `readResume` as in the table, and nothing else from the conversation goes with it. This is true of anything you type about a visa, your health or a patient too: it is sent only if it is read as a job or a resume. The line under the message box says so while you type about them.

Drafts, plans, the shortlist, the skill map, other spellings and the wellbeing check are all done by code. None of them calls Claude.

When the coaches start writing replies with Claude, this section will be rewritten before that version ships.

## What is never sent

These are never sent to Claude:

- Your answers to deal-breaker and must-have questions
- Your notice period
- Your contacts: their names, companies, roles and private notes
- The reason for a career break
- A message where you write words of crisis

Deal-breaker answers are checked by code after Claude's fit read comes back. A test checks that the fit read's text is the same with or without them. What you write in "Anything you won't accept?", such as a lowest pay figure, is not a deal-breaker answer: it is sent with each fit read, as the table says.

## The wellbeing check

Code, not Claude, reads each message you write for words of crisis or distress. The word lists are fixed and in English only. If it finds words of crisis, the coach shows fixed support lines and does nothing else with that message. The message is never sent to Claude, but it stays in your conversation, and in your backups, until you delete it. The support lines are always in Settings too.

## Contacts are about other people

A contact is data about someone else, who did not choose to be in CareerOS. Add only what they would expect you to keep: their name, where they work, their role and how you know them. Keep the private note short and fair. A contact is never read from a page or from LinkedIn, only typed by you, and nothing about a contact is sent to Claude. Delete a contact when you no longer need it.

## The diagnostics log

CareerOS sends no telemetry. Instead it keeps a log of its own calls to Claude, in your account: when each call was made, which task, which model tier, how many bytes were sent and came back, how long it took and how it ended. It holds no words from you, your records or Claude. It keeps about 2,000 calls, and nothing older than 90 days.

See it in Settings, under Diagnostics. "Copy diagnostics" shows you exactly what it will copy before it does, so you can send it with a bug report if you choose. "Clear diagnostics" empties it. It is not in backups, and Delete everything removes it.

## How Claude keeps these calls

**Pending #278.** We have asked Anthropic how it keeps the calls an artifact like CareerOS makes to Claude. Until we hear back, this is what we know.

Each call uses your own Claude account and your plan's limits. CareerOS turns off the artifact service's short-term answer cache on every call, so no copy of Claude's answers is kept there for reuse. Anthropic's public pages do not yet say how long Anthropic keeps these calls, whether they sit with your chats, whether deleting CareerOS or a chat deletes them, or whether your "help improve Claude" setting covers them. For your normal Claude chats, the rules depend on your plan: on Free, Pro and Max, your training setting decides whether chats can be used to train Claude; on Team and Enterprise, Anthropic says it does not train on your content by default. Read Claude's own privacy terms and settings if that matters to you. We will update this section when Anthropic answers.

## What is never collected

CareerOS has no analytics, no tracking and no server of its own. Nothing is sent to the people who made it. The only way they hear from you is if you choose to open an issue on GitHub.

Apart from Claude, CareerOS itself contacts no other service. The only other sites your browser opens are ones you choose: a job posting or a page you add as a link, and GitHub when you send feedback.

## Libraries and fonts

The code libraries CareerOS uses to read PDF and Word files and to make Word and PDF files (pdf.js, mammoth, docx and pdf-lib), and its two typefaces, are bundled into CareerOS itself. Nothing is loaded from a code or font host such as jsDelivr or Google Fonts, so no such service learns your internet address or when you read a file. The CareerOS page names the exact fingerprint of its app files, and your browser runs only those files, libraries included.

## Links and LinkedIn

If you give CareerOS a link, Claude reads that page in the Claude desktop app's browser, then reads the text. Nothing is written to the site.

If you ask for a LinkedIn import, Claude reads your own profile, as you, when you ask: the profile page, then its experience, education, skills, and licenses and certifications pages, one at a time, a second apart. CareerOS checks first that the page shows the controls LinkedIn shows only to the profile's owner, and refuses anyone else's profile before reading more of it or saving anything. It never writes to LinkedIn. LinkedIn's terms restrict automated access to its site, so decide for yourself whether you are comfortable with it. You can paste your profile text instead.

## The honesty checks

CareerOS checks every resume line in code against your profile. These checks are not a guarantee. A name written in lower case, or a company or product whose name is an ordinary word, can slip past. You see every line before you download, so read it before you send it.

## Export and delete

- **Export:** open Settings in CareerOS and choose "Export backup". It saves one file with everything you added. "Restore backup" puts it back.
- **Delete a message or a conversation:** this removes only the messages. Your facts, jobs, fit reads, resumes, plans, drafts, contacts, credentials, other spellings and career breaks are kept.
- **Delete everything:** in Settings, type DELETE and choose "Delete everything". This removes everything CareerOS keeps in your Claude account, including conversations, the activity and diagnostics logs and the backups kept in your account. It keeps reading and removing until each part of the store comes back empty, then checks that nothing is left before it says it is done. If it says not everything was deleted, press it again. It cannot reach files on your device: see below.

## Backups

A backup file is in format version 2 (schema 2). It holds your sources, facts, jobs, fit reads, resumes, what you want next, your deal-breaker and must-have answers, your choices (including your notice period), your LinkedIn text and edits, your conversations and their messages (wellbeing messages included), plans, drafts, contacts with their private notes, other spellings, career breaks with their reasons, and the activity log. It does not hold the diagnostics log, runs, or the backups kept in your account.

A backup from CareerOS 1.x (schema 1) restores into 2.0, with no conversations. CareerOS 1.x refuses a schema 2 backup.

## Files on your device

Two things CareerOS makes leave your Claude account and become ordinary files on your device, outside CareerOS's reach:

- **A backup** is one plain-text (JSON) file with everything listed under [Backups](#backups). It is not encrypted. Anyone who can open the file can read all of it, including your contacts' details and your deal-breaker answers.
- **A downloaded resume** (Word or PDF) holds the lines on that resume and the contact details you put on it. It is not encrypted either.

Delete everything does not remove these files. Delete them yourself, and keep backups somewhere only you can open.

## Remove CareerOS

Export a backup first if you want to keep your data. Then use Settings, Delete everything, as above, and delete any backups and downloaded resumes you no longer want. After that you can remove the CareerOS page from your Claude account and remove the plugin from Claude.

## Feedback sent through GitHub

The Feedback screen shows you exactly what will be sent, then opens a pre-filled GitHub issue in your browser. Your note is part of that page's address, so GitHub receives it as soon as the page opens, even if you never press Submit. It is posted as a public issue only when you press Submit. An issue is public and needs a GitHub account, so leave out anything private. Only your note, its kind, the CareerOS version and where it is running (in Claude, installed, or local) are included. Nothing from your profile, jobs, conversations or resumes is.

## Questions

Open an issue at https://github.com/kmanicka/CareerOS/issues.
