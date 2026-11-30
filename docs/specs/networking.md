# Networking: contacts

The people the person knows at a company, saved only from their own words (PRD 6.5, 9.3, 9.10, 10, 11.1, 11.5). The drafts written to them are in chat.md (Drafts and the way in).

## Contacts (PRD 6.5, 9.3, 11.1)

- A contact is proposed only from the person's own typed words, never from anything pasted, a file or a page. Code reads a few plain patterns (`features/chat/contacts.ts`): "<Name> put me in touch with / introduced me to / connected me with <Name>[, a <role>] at <Company>", "<Name> works at <Company>", "<Name> is a <role> at <Company>", "I know <Name> at/from <Company>". A name is one to three capitalised words, and an ordinary opener ("Someone", "She", "My") is never a name. No pattern, no card: a contact is never invented.
- The coach says "You mentioned <name> at <company>. Want to save them as a contact? I only save people you tell me about." with the **Contact card** ("Contact, from your words", "<Name> · <Company>", the role and "Introduced by <name>" when the words said so, the person's sentence in quotes, "CareerOS saves only contacts you add, and never sends them to Claude."): "Add contact", "Edit" (name, company, role, how you know them; Save adds it) and "Dismiss" ("Dismissed. Nothing was saved."). Once added, the card keeps only the contact's id and is drawn live from the contact, so removing the contact leaves no copy of them in the conversation (#428). A contact needs a name and a company. Someone already saved gets "<Name> at <Company> is already one of your contacts." and, in that company's job conversation, "Draft a referral ask".
- Once added, the card ("Contact") shows the saved contact live, with "Edit", "Remove" ("Removed <name> from your contacts." with "Undo" while the conversation is open) and, in the conversation of a job at that company, "Draft a referral ask to <first name>". Adding it there brings the referral ask at once: "<Name> is saved as a contact." and "Here is a referral ask <first name> can act on in a minute."
- Profile lists the saved contacts too, with Draft a note, Edit and Remove (see profile.md and below).

## What a coach sees (D4, decision C)

- How the person knows a contact is picked from a fixed list (`HOW_KNOWN` in `domain/contacts.ts`). The private note is never sent to Claude and never put in a draft.
- A coach is given only a contact's id and company: `coachSees(contact)`, and `listContacts(contacts)` for all of them (PRD 10). Code puts the name into a finished draft. A test holds that nothing under `src/ai` reads contacts.
- A contact's company matches a job's ignoring case, accents, punctuation and "Inc" and the like, or through a spelling the person saved (`sameCompany` with `spellingsOf(records)`; see chat.md, Other spellings).

## Draft a note from Profile (PRD 6.5, #307)

- Each contact in Profile has "Draft a note". With a saved job at the same company, it opens that job's conversation, `#/c/new?job=<targetId>&then=referral`, which drafts the referral ask there as "Draft a referral ask" does. Its name says who and which job: "Draft a note to <name> about the <role> role at <company>".
- With several jobs at that company, it picks the most recent one still to apply for, else the most recent one (`jobForContact` in `domain/contacts.ts`).
- With none, the button is off, and the contact's row says "Add a job at <company> to draft a note to <first name>."
- The referral ask goes to the first saved contact at the company, as in the job conversation (see Known limits).

## Known limits

- With two saved contacts at one company, the job conversation's referral ask is to the first of them, so Draft a note on the second one drafts to the first (#418).
