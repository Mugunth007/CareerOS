import type { Id, Message, Rec, ReplyId } from '../../model/types'

/** What a message needs from the screen: the live records and what happens on a press. */
export interface MessageActions {
  byId: Map<Id, Rec>
  records: Rec[]
  sources: Map<Id, string>
  onFact(id: Id): void
  onChecks(ids: Id[]): void
  onCoach(coach: Message & { from: 'coach' }): void
  onPick(messageId: Id, reply: ReplyId): void
  onGo(hash: string): void
  /** Replies can't be picked while the coach is busy. */
  busy: boolean
}
