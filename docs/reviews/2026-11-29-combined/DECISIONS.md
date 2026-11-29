# Owner decisions on the combined PRD feedback

The combined list in [README.md](README.md) left five questions open. The owner adopted the recommended answer on each. These decisions add to D1 to D12 in `docs/reviews/2026-11-29-prd/DECISIONS.md`, and amend two of them. The PRD is not changed yet.

- **A. The pitch and screen prep come earlier. This amends D2.**
  - A minimal "Tell me about yourself" and recruiter-screen prep ship in 2.0b, built from confirmed facts.
  - Stories, mock interviews, interview prep for each job and offer comparison stay in 2.1.
  - Why: nine of the ten job-seeker personas need these before their first call, and a recruiter screen is usually the first step after applying. (Item 9)
- **B. Bridge wording ships in 2.0a.**
  - In 2.0a, the Bridge card saves the person's own wording, together with a fixed word map for military, teaching, clinical and retail terms.
  - From 2.0b, Claude suggests wording.
  - Saved terms stay allowed words, never evidence.
  - Why: all five career changers called translation their core need. A word map and the person's own words need no Claude runtime. (Item 8)
- **C. Contacts can have a private note. This amends D4.**
  - The person can write a note on a contact.
  - The note stays in their account and is never sent to Claude.
  - The coach still sees only an ID and the company.
  - Why: a network-led search needs a record of each conversation. Keeping the note out of every prompt keeps D4's privacy aim. (P2)
- **D. Every audience gets a way in.**
  - Keep the tech beachhead.
  - Every welcome button routes honestly, and says plainly where support is still thin.
  - The buttons cover: laid off or made redundant, still working, changing fields, coming back after a break, leaving the military, new graduate or new to the country, and "Something else".
  - Why: seven of the ten personas found no button that fit them. (Item 5)
- **E. Deal-breakers ship in 2.0a.**
  - Asked once, as a batch.
  - Handled by code only, and never sent to Claude (D3).
  - Why: they save the most time, and they need no Claude runtime. (Item 11)
