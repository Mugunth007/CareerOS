# Today

What to do next, as a short list. Never a score.

## The list
- The heading is "Today". Each item is a link: "Confirm n facts your resume for Company relies on" goes to the profile; the others go to that job.
- Order: facts a resume relies on that are still unreviewed first; then each job's step from its status, by tier (1, then 2, then 3, then 4); then jobs still to apply for, by tier (1, then 2, then 3), each with one action. At most seven items.
- Today is the person's day in their own time zone. Days are counted from the stored dates (see Status dates in the targets spec), never guessed.

### Jobs still to apply for
- A job that has requirements and no fit read gives "Read the fit for Role at Company".
- A job whose fit says apply or apply with a referral, and that has no resume yet, gives "Write your resume for Company".
- Any other job in tier 1 or 2 gives its own next step followed by " · Company".
- A job in tier 3 gives only the "Read the fit" action. A job in tier 4 gives nothing.

### Jobs past To apply
The step follows the status and its dates, in any tier, and the job's typed next step is not used.
- Applied: with no follow-up date, from 7 days after the status was set, "Follow up with Company: applied 8 days ago" (the count goes up each day; nothing before day 7). With a follow-up date, nothing before it, and from that day the same words ("applied today", "applied yesterday", "applied n days ago"). A job saved before status dates were kept says "Follow up with Company if you haven't heard back"; with only a follow-up date, from that day, "Follow up with Company: it's the day you set".
- Recruiter screen and Interviewing: "Prepare for your recruiter screen at Company" or "Prepare for your interview at Company". With its date: "…: in 3 days", "…: tomorrow", "…: today"; after the date, "Follow up with Company: your interview was yesterday" (or "n days ago").
- Offer stays on Today: without a date, "Decide on the offer from Company, and ask when they need your answer"; with a decide-by date, "Decide on the offer from Company: 4 days left", "… by tomorrow", "… today"; after it, "Check in with Company about the offer: the decide-by date has passed".
- Rejected: for 7 days after the status was set (days 0 to 6), "Company said no this time. If you'd like, ask them for feedback". Then nothing. A rejection with no stored date gives nothing, and a rejected job asks for no facts.
- Accepted, Declined, Withdrawn and Skipped give nothing.
- A date that is not a real day counts as missing.

## When there is nothing
- Given jobs exist and the list is empty: "Nothing needs you right now."
- Given no jobs: "Add a job you're aiming for", with a button to the Jobs screen.
