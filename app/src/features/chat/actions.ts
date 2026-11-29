import type { ReactNode } from 'react'
import type { DealBreakerCheck } from '../../domain/dealBreakers'
import type {
  Direction,
  EligibilityAnswer,
  FirstWeekItem,
  FitRead,
  GateAnswer,
  Id,
  Message,
  Rec,
  ReplyId,
  Target
} from '../../model/types'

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
  /** The jobs the cards point at, their latest fit reads, the answers about must-haves, and today. */
  targets: Map<Id, Target>
  fits: Map<Id, FitRead>
  answers: EligibilityAnswer[]
  today: Date
  /** The job this conversation is about, if it is a job's conversation. */
  jobId: Id | null
  /** Jobs removed from a card in this session that Undo can put back, with their titles. */
  undoable: Map<Id, string>
  onReadFit(targetId: Id): void
  onAnswer(messageId: Id, targetId: Id, check: DealBreakerCheck | 'must', key: string, answer: GateAnswer): void
  onOpenJob(targetId: Id): void
  onTalk(targetId: Id): void
  onTailor(targetId: Id): void
  onRemoveJob(targetId: Id): void
  onUndoRemove(targetId: Id): void
  /** The Skill coach's cards: a hand-over pick, an action on a gap, your words, and a learning plan's steps. */
  onHandover(messageId: Id, choice: 'switch' | 'stay'): void
  onGap(action: 'describe' | 'plan', key: string): void
  onSaveBridge(messageId: Id, text: string): Promise<string | null>
  onDismissBridge(messageId: Id): void
  onPlanStep(messageId: Id, step: number, done: boolean): void
  onRemovePlan(messageId: Id, removed: boolean): void
  /** Opens something in the side panel under its own title. */
  onPanel(title: string, body: ReactNode): void
  /** Replies can't be picked while the coach is busy. */
  busy: boolean
}
