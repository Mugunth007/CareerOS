// Contacts come only from the person's own typed words (PRD 9.3, 11.1). The reading moved to domain/contacts.ts
// (#312), so the guided engine and the 2.0b tools call one function; it stays exported here for this feature's callers.
export { proposeContact } from '../../domain/contacts'
