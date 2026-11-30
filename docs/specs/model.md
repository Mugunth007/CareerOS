# Data model, repository and backup

Plain-words behaviour for the cases the tests cover.

## Collections
- Given a document in any of sources, records, targets, fitReads or resumes, when it is put and then fetched by id, then the same document comes back.
- Given several documents in a collection, when `all` is called, then every one is returned; an unknown id returns null.
- Given a stored document, when it is removed, then it is no longer returned.
- Given a direction, when it is set and read, then it comes back with its `rev`; before it is set, it is null.

## Conversations
- A conversation is saved as its head (collection `conversations`: id, title, who titled it, topic, the coach the next message goes to, createdAt, updatedAt, and how many pages it has) and its messages in pages (collection `messages`, id `<conversation id>:<n>`). A page holds at most 200,000 bytes, so a document stays under the store's 256 KiB limit; one pasted block holds at most 150,000 bytes.
- `chats.list()` returns every head without messages; `chats.get(id)` returns the whole conversation, or null; a page that is missing makes it fail rather than return part of a conversation.
- Saving writes the pages first, then the head, then removes pages it no longer needs. Removing removes the head first, then its pages.
- A message is from the person or from a coach (career or skill), with ordered typed blocks: the person's own words (under 2,000 characters), pasted material (a link or text), a file (name and size), checked sentences (each with the record ids it rests on, the rule of each sentence left out, and the records checked against), a card (by type, pointing at record or source ids, never copies of their text; a draft card holds the ids of the records it rests on, the sentences left out, and only the person's own words: their edit, the day they applied and one new thing; a contact card holds the person's own sentence and what code read from it; a flags card holds the person's own explanations), a divider (a coach joined), a note, and quick replies (by id, the one picked, and the message they are about). The schema rejects anything else.
- The person's choices (meta `prefs`, `{ showChecks, theme? }`) default to Show checks off and the system's theme. Saving one choice keeps the others.
- Deleting a conversation removes its head and pages only (PRD 6.7). Its plans (a First-week plan, a learning plan not removed) are kept first in collection `keptPlans`: the conversation's head under a new id (`kept_<conversation id>_<n>`), with only the messages that hold a plan card and only those cards, so Today still lists them. Undo saves the conversation again and removes what was kept.

## Contacts
- A contact (collection `contacts`: id, name, company, role and how the person knows them (from a fixed list) if given, a private note if given, addedAt, updatedAt; contacts from before 2.1 may also hold the sentence they came from) is saved only when the person adds it from a Contact card. Name and company are required; name and company at most 120 characters, role 120, how 300; at most 500 contacts (`runtime/limits.ts`). Contacts are never sent to Claude.
- A career break (collection `careerBreaks`: id, start 'YYYY' or 'YYYY-MM', end the same or 'present' and optional, a label from a fixed list (personal, caring, health, study, relocation, other; "Personal reasons" by default), an optional private note, addedAt, updatedAt) is saved only when the person adds it in Profile. It is not a fact: resumes, drafts and Claude never read it, and the note stays in the record. It is in backups (#206).
- A credential may carry a `region` and a `status` (active, in-progress, lapsed, expired) that only the person sets; a position, education, credential or skill may carry `aliases`, other spellings of its name that count as the name in the name check and never as evidence (#202).
- They are removed by a wipe, and a backup holds them as an optional top-level field `contacts` (added while schema was 1); a backup without them restores none. A contact that doesn't fit (no company, a field over its limit) makes the result bad-json and nothing changes.

## Ids
- When a new id is made with a prefix, then it is the prefix, an underscore, and at least 12 random letters, digits or underscores; two ids differ.

## Reviewing a fact
- Given a record that is unreviewed, when its review is set to confirmed, then only its review changes; its source, quote, updatedAt and other fields stay the same.
- Given an id that does not exist, when review is set, then nothing happens.

## Removing a source
- Given two sources, each with records, when one source is removed, then it and its records go, and the other source and its records stay.

- Given a LinkedIn snapshot (meta `linkedin`) and written edits (meta `linkedinEdits`), when the source named by the snapshot's sourceId is removed, then both go; when a different source is removed, both stay.

## Latest fit
- Given several fit reads for one target, when the latest is asked for, then the one with the newest createdAt is returned; reads for other targets are ignored.
- Given none, then null.

## Wipe
- Given data in every collection and a direction, when wiped, then every collection is empty and direction is null; the LinkedIn snapshot and edits are removed too, and so are conversations, their pages, the plans kept from deleted conversations, the person's choices, their contacts, their career breaks, the backups kept in the account and the schema document.

## Backup
- Given data in every collection, when exported and imported into an empty repo, then all data is equal, and the file says app careeros, schema 2, and an ISO exportedAt. The store is then marked schema 2 (meta `schema`).
- Given existing data, when a valid backup is imported, then existing data is replaced, not merged.
- Given `{}` (or other JSON that is not CareerOS), then the result is not-careeros and nothing changes.
- Given a backup with schema 3 (newer than this version), then the result is newer-schema and nothing changes.
- Given a schema 1 file (1.x, with no conversations), when imported, then it is migrated in memory with the same steps as the store (see Schema and migrations), restored, and the store is marked schema 2; it restores no conversations. A file of any schema up to the current one is accepted.
- A restore keeps the backups kept in the account (`backups`); backup files never include them.
- Given text that is not JSON, then the result is bad-json and nothing changes.
- Given a CareerOS file whose contents do not fit the model, then the result is bad-json and nothing changes.
- Given unknown extra fields, they are dropped, not an error.
- Given a LinkedIn snapshot and written edits, when exported and imported, then both are restored (they are optional top-level fields `linkedin` and `linkedinEdits`, validated on import; added while schema was 1). A backup without them restores as before and leaves none. A snapshot or edits that do not fit the model make the result bad-json and nothing changes.
- Given jobs with `statusSince`, `dueOn` and the statuses Accepted and Declined, when exported and imported, then they are restored as they were. Both dates are optional `YYYY-MM-DD` days, so a job saved before they existed restores without them; added while schema was 1. A date that is not a `YYYY-MM-DD` day makes the result bad-json and nothing changes. An older version of the app, which does not know Accepted or Declined, refuses a backup holding them as bad-json.

- Given resumes with `leaveOut` (what the person left off that resume: `records` and `dates`, lists of record ids, and an optional `foldFrom` position id), when exported and imported, then it is restored as it was. It is optional, so a resume saved before it existed restores without it; added while schema was 1. A `leaveOut` that does not fit makes the result bad-json and nothing changes.
- Given that first-run setup was skipped (1.x "Set up later"), when exported and imported, then it stays skipped (an optional top-level field `setup`; added while schema was 1). A backup without it leaves setup not skipped.
- Given conversations and the person's choices, when exported and imported, then they are restored as they were (optional top-level fields `conversations`, with their messages, `keptPlans` and `prefs`; added while schema was 1). A backup without them restores none.
- Given a write fails during an import, then what was stored before is put back and the import throws RestoreError with `undone` true. If putting it back fails too, `undone` is false and what is stored is partial; importing the same file again ends in exactly the backup's contents.

## Schema and migrations
- The data's version is meta `schema`: `{ id, version, steps, history }`, where `steps` lists the ids of the migration steps applied and `history` holds `{ step, at }` for each. A store with data and no `schema` document is schema 1. The current version is `SCHEMA_VERSION` (2).
- Steps are listed in order in `model/migrations/index.ts` (`STEPS`). A step is `{ id, to, doc?, after? }`. `doc(collection, stored)` is pure and idempotent: it returns the new document, or null when nothing changes. It runs over every document of sources, records, targets, fitReads, resumes, contacts, careerBreaks, conversations, messages and keptPlans (a file has no `messages`: its conversations hold their messages). `after(repo)` does work across documents and any change to meta documents. Steps add and never destroy: a field the previous version reads stays readable for one major version. Schema 2 has two steps: `2-schema` changes no document, and `2-upgrade-backup` moves the backup the first 2.0 start used to keep in meta `upgrade` (`{ at, backup }`) into `backups` with its own `at`, if it parses as a backup, then removes meta `upgrade` either way (run again, it does not keep the same backup twice). `upgrade` stays in the meta keys so a wipe still clears it.
- `pending(store)` lists the steps still to run; an empty store has none. `migrateStore(repo, store, onProgress)`, on an empty store, writes schema 2 at once with no backup. With no pending steps it does nothing. Otherwise it saves a backup in the account first, and if that fails it stops and changes nothing; then for each pending step it runs `doc` over each collection, writes only the documents that changed, runs `after`, and records the step in meta `schema` before the next step starts, so a run that stops resumes at the next step. `version` is the last version all of whose steps have run. Two tabs may run it at once: the steps are idempotent, so both end the same. `onProgress(done, total)` counts steps. The app runs it at start-up, before any screen reads data (shell.md, Start-up).
- A backup in the account (collection `backups`: `{ id, at, schema, pages }`) holds the `exportBackup` JSON of the data as it was, with that data's schema, split into pages in collection `backupPages` (id `<backup id>:<n>`) whose JSON is at most 200,000 bytes, so a backup of any size fits. Only the latest two are kept. `backups.save(json, at?)` takes the time it was taken, now unless given. `backups.list()` gives the heads, newest first; `backups.get(id)` gives the whole JSON, or null, and fails rather than return part of one when a page is missing.

## Saving from two windows
- The store syncs, so two windows or devices can have the same document open. Every stored document (sources, records, targets, fit reads, resumes, contacts, career breaks, a conversation's head, kept plans, and the meta documents `direction`, `prefs`, `eligibility`, `linkedin`, `linkedinEdits` and `setup`) carries `rev`, how many times it was saved. A document saved before saves were counted has none, which counts as 0, so no migration step adds it.
- Every write in the repo compares first. It reads the stored document: if there is one and its `rev` (or 0) is not the `rev` the caller read (a missing `rev` is 0 too), it throws `ConflictError(collection, id)` (`model/errors.ts`) and writes nothing; the stored version stays. Otherwise it writes with `rev` one higher, and a new document gets `rev` 1. So a save with no `rev` over a document saved since revs began is a conflict. A put says the rev it wrote.
- Read-modify-write helpers read and write in one call with the `rev` they just read: `setPrefs` (two windows each keep their own choice), `setAnswer`, `removeAnswer` and `setReview`. `chats.save` checks the head's `rev` before it writes any page, so a conflict leaves the newer conversation whole, and checks again when it writes the head.
- A screen saves over the version it showed: editing a fact, a career break, a contact or the direction sends the `rev` the screen read. When `runSave` (`state/async.ts`) meets a `ConflictError` it reads everything again and shows "This changed in another window, so it was reloaded. Make your change again." in the save banner. Nothing is merged. A conversation that met a conflict shows the stored version; a plan ticked on Today reads Today again.
- Backups keep `rev`. A restore writes after a wipe, so it never conflicts; each document it writes is new, so it starts again at `rev` 1.
- A save over a document removed in another window writes it again as new (only a stored document is compared).

### Known limits
- The `db` capability (contract 0.2.x, `runtime/platform.ts`) has `get`, `set` and `delete` on a document, and no transaction or precondition. So the compare is a read followed by a write: two saves that land within one write of each other (a few hundred milliseconds) can both pass, and the later one wins. `store.putIf` waits until the platform offers a conditional write.
- Migration steps (`model/migrate.ts`) write through the store, not the repo, and leave `rev` as it is.

## Reading and size limits
- A list asks the store for at most 1,000 items. If exactly 1,000 come back, it is logged once and the app shows "CareerOS has more saved items than it can show at once. Export a backup and tell us."
- Only the latest five fit reads and the latest five resumes are kept for each job; older ones are removed when a new one is saved.
- Sizes are measured in UTF-8 bytes, with one helper. A source over 200,000 bytes is refused with "That's too long to read in one go. Paste a shorter section." before anything is saved, as is one whose prompt would not fit.
- When a screen's first read fails it says "CareerOS couldn't load your saved data. Check your connection." with a "Try again" button (Profile, Jobs, a job, Today, a conversation).
- The release build never uses the in-memory stand-in: without the Claude host it shows "CareerOS can't reach your saved data here. Open it in the Claude app and try again." It never reads the browser tests' seed, and its gallery address goes to Today.
- Claude errors that cannot work in this place (sampling turned off, not declared, capability turned off or removed) read as "Claude isn't available in this view."; a call the person cancelled shows nothing.
