# Targets and the ranked tracker

Plain-words behaviour for the cases the tests cover. Claude only reads a posting and proposes; code drops anything whose words are not in the posting; the person decides every tier, status and next step. The tracker is fully usable by hand when Claude is not available.

## Adding a target
- Given a link that starts with `https://`, when it is added, then the page is read through Claude's browser, a source of kind posting is saved (named "<company> · <role>", holding the posting text, with the url), Claude reads what the posting asks for, and a target is saved with tier 3 (set by the app), status "To apply" since today, an empty reason and the next step "Read the fit".
- Given pasted posting text, when it is read, then the source is named "<company> · <role>" too, has no url, and is read the same way. Text under 200 characters is refused with "We couldn't read a posting from that. Paste the whole job posting: it needs at least 200 characters."; text over 200,000 characters or 200,000 bytes with "That's too long to read in one go. Paste a shorter section." A page read from a link is held to the same limits before anything is saved.
- Given a link that does not start with `https://`, then nothing is read or saved and the screen says "Only links that start with https:// can be read."
- Given the Claude app's browser is not available, when a link is added, then nothing is saved and the screen says "Reading links works when CareerOS is open in a chat in the Claude desktop app, not in its own installed window. You can paste the page text instead." The same words stand under the link field from the start.
- The screen is "Jobs" in the menu and its heading. The list comes first; the add form opens from "Add job" at the top right, and is open from the start when there are no jobs. Each row's title links to the job's screen; the chevron beside it ("Edit <title>") opens the inline editor. "Claude is reading" shows only while a posting is read, not while a row is saved. Once a job is added, the form closes and focus goes to the new job's title, else to "Add job".
- Given a page that fails to open, then the screen says so and nothing is saved.
- Given a link to a job that is already a target, then nothing is read or saved and the screen says "You already have this job". Two links are the same job when they match after lower-casing the host, dropping `www.`, a trailing slash, the fragment and the query string. The query is kept for `gh_jid`, `jobId`, `job_id` and `id`, because those carry the job.

## What is kept from a posting
- Each requirement is tiered `gate` (eligibility: authorization, location, licence, clearance), `core`, `listed` or `boilerplate`. A requirement whose quote is not in the posting is dropped. So is one whose text leaves out its quote's negation: if the quote says not, no, never, without, none, nor, cannot or "n't", the text must say one of them too ("not eligible for visa sponsorship" cannot become "Visa sponsorship available"), and an "un-" word in the quote cannot lose its "un" ("Unpaid" cannot become "Paid"). A requirement whose quote is in the posting is kept, even if that quote is an instruction aimed at an assistant: it is posting data, and nothing is written to the profile.
- Knockout questions are the gate items phrased as the application form would ask them. A knockout that does not correspond to a kept gate requirement is dropped.
- Company and role are trimmed, and each is kept only if it is written in the posting (ignoring case, as a whole word or run of words); one that is not is left empty, so a hidden line cannot rename the job. When adding a job, an empty company or role counts as "no company or role found" (below). When reading pasted text into a job, an empty one leaves the job's own company or role as it is. Location and pay are kept only if they are written in the posting. The posted date is kept only if it is a real `YYYY-MM-DD` date that is not in the future.
- The posting is shown to Claude as data between fences; instructions in it are never followed.

## Claude unavailable
- Given Claude cannot read the posting (not available, declined, too busy, too long, an answer that does not fit, or no company or role found), then a short form asks for company and role. Saving it adds the target with requirements empty and the same defaults. The screen says what happened in plain words.

## The list
- Targets are grouped by tier under the headings "1 · Apply this week", "2 · Next 2 weeks", "3 · Opportunistic", "4 · Deprioritize". A tier with no targets is not shown.
- Within a tier, status order is To apply, Applied, Recruiter screen, Interviewing, Offer, Accepted, Declined, Rejected, Withdrawn, Skipped; then the newest added first. Accepted, Declined, Withdrawn and Skipped are end states: the job is over.
- Each row shows company, role, status (a plain neutral tag), reason and next step, the job's date when it has one ("Decide by 2026-12-04"), and, as a quiet note, how long ago the status was set ("Status set 8 days ago", "today", "yesterday"). A job saved before status dates were kept has no such note.

## Status dates
- Each job keeps `statusSince`, the day its status last changed, as `YYYY-MM-DD` in the person's time zone. A new job gets today. Choosing a different status sets it to today.
- Each job may keep one date of its own, `dueOn`, that the person sets or clears. What it means depends on the status, and the field is named for it: "Follow up on" (Applied), "Screen on" (Recruiter screen), "Interview on" (Interviewing), "Decide by" (Offer). Other statuses have no date and show no field. It saves when the field is left, like the text fields; emptying it clears it, and a value that is not a real `YYYY-MM-DD` day is not saved.
- Choosing a different status clears the date, because it belonged to the old status, and sets the next step that status starts with: "Follow up a week after you apply" (Applied), "Prepare for the recruiter screen", "Prepare for the interview", "Decide on the offer", "Let the other companies know" (Accepted), "Ask for feedback if you would like" (Rejected), "Nothing more to do" (Declined, Withdrawn, Skipped). Going back to To apply keeps the next step the person had. The person can change the step afterwards as before.
- Both dates are optional, so a job saved before they existed loads, shows and restores from a backup unchanged.
- Tier, status, reason, next step and contact are edited in place. Each change is one save: a choice saves when it is picked, a text field when it is left, not on every key. Choosing a tier sets `tierSetBy` to "person". While a row is saving its controls are disabled. A failed save says "That didn't save. Check your connection and try again." in a banner that can be dismissed, and the screen shows what is stored.
- Given a posted date more than 21 days before today, then the row notes "Posted over 3 weeks ago", as a quiet note.
- The knockout questions are listed on the target. The posting link is clickable only if it starts with `https://`, and opens through the app.
- A row's editor has "Talk about this job", which opens the job's own conversation (`#/c/new?job=<id>`; see chat.md).
- A job can also be read from a conversation, the same way, and Stop there saves nothing.
- Removing a target asks first: "Remove this job? Its fit read and resume go too." Confirming removes the target, its posting source, its fit reads and its resumes, and focus moves to the next job's title, else the one before, else the tier heading, else the page heading. Keeping it changes nothing.
- Reading a posting says "Claude is reading. This can take a minute." to a screen reader when it starts, and "Claude has read the posting. The job is in your list." or "That didn't finish. The message on the screen says why." when it ends.
- Everything from a posting or from Claude is shown as plain text.
