import type { Direction, FirstWeekItem, Id, Message, Rec, ReplyId } from '../../model/types'

/** What a message needs from the screen: the live records and what happens on a press. */
export interface MessageActions {
  byId: Map<Id, Rec>
  records: Rec[]
  sources: Map<Id, string>
  /** What the person said they want and won't accept; null until answered or skipped. */
  direction: Direction | null
  onFact(id: Id): void
  onChecks(ids: Id[]): void
  onCoach(coach: Message & { from: 'coach' }): void
  onPick(messageId: Id, reply: ReplyId): void
  /** Sends a suggested message, as a card's button does ("Look at a job"). */
  onAsk(reply: ReplyId): void
  onGo(hash: string): void
  onConfirm(ids: Id[]): void
  onReject(id: Id): void
  onBringBack(ids: Id[]): void
  onPlan(messageId: Id, item: FirstWeekItem, done: boolean): void
  onSafe(messageId: Id): void
  onDirection(d: Direction): Promise<boolean>
  /** Replies can't be picked while the coach is busy. */
  busy: boolean
}
