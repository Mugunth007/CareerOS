import { currentRole } from '../../domain/profile'
import {
  FIRST_WEEK_ITEMS,
  type Conversation,
  type FirstWeekItem,
  type Id,
  type Rec,
  type Target
} from '../../model/types'
import { FIRST_WEEK, FIRST_WEEK_KIND, FIRST_WEEK_TITLE, PLAN_KIND, planTitle, proudAt, week } from './copy'
import { meanwhileSteps, planSteps } from './skill'

// The plans a conversation holds (the First-week plan and learning plans), read from their stored cards, so Today shows
// the same steps and ticks as the conversation, and a tick in either place is the same saved change.

type PlanCard =
  { type: 'first-week'; done: FirstWeekItem[] } | { type: 'plan'; gap: string; targetIds: Id[]; done: number[] }

/** A learning plan's companies and its three weeks, each with its search step, from the person's own jobs. */
export function planWeeks(card: { gap: string; targetIds: Id[] }, targets: Target[]) {
  const byId = new Map(targets.map((t) => [t.id, t]))
  const companies = card.targetIds.flatMap((id) => {
    const t = byId.get(id)
    return t ? [t.company] : []
  })
  const meanwhile = meanwhileSteps(targets)
  return {
    companies,
    weeks: planSteps(card.gap, companies).map((step, i) => ({ step: week(i + 1, step), meanwhile: meanwhile[i] }))
  }
}

/** One plan in one conversation, as Today lists it. Item ids are the card's own: a First-week item, or a week's place. */
export interface WeekPlan {
  conversationId: Id
  conversationTitle: string
  messageId: Id
  /** The card's place among the message's blocks, so a tick changes this card and no other. */
  block: number
  kind: string
  title: string
  items: { id: string; label: string; meanwhile?: string; done: boolean }[]
}

/** Every plan the conversations hold that the person has not removed, oldest conversation first. */
export function weekPlans(convs: Conversation[], records: Rec[], targets: Target[]): WeekPlan[] {
  const role = currentRole(records)
  const out: WeekPlan[] = []
  for (const conv of [...convs].sort((a, b) => a.createdAt.localeCompare(b.createdAt)))
    for (const m of conv.messages)
      for (const [block, b] of m.blocks.entries()) {
        if (b.kind !== 'card') continue
        const at = { conversationId: conv.id, conversationTitle: conv.title, messageId: m.id, block }
        if (b.card.type === 'first-week') {
          const done = b.card.done
          out.push({
            ...at,
            kind: FIRST_WEEK_KIND,
            title: FIRST_WEEK_TITLE,
            items: FIRST_WEEK_ITEMS.map((id) => ({
              id,
              label: id === 'proud' && role ? proudAt(role.organization) : FIRST_WEEK[id],
              done: done.includes(id)
            }))
          })
        } else if (b.card.type === 'plan' && !b.card.removed) {
          const done = b.card.done
          out.push({
            ...at,
            kind: PLAN_KIND,
            title: planTitle(b.card.gap),
            items: planWeeks(b.card, targets).weeks.map((w, i) => ({
              id: String(i),
              label: w.step,
              meanwhile: w.meanwhile,
              done: done.includes(i)
            }))
          })
        }
      }
  return out
}

/** The card with one item ticked or unticked; null when the card is not a plan. */
export function tickCard<C extends { type: string }>(card: C, item: string, done: boolean): C | null {
  const c = card as unknown as PlanCard
  if (c.type === 'first-week') {
    const rest = c.done.filter((d) => d !== item)
    return { ...card, done: done ? [...rest, item as FirstWeekItem] : rest }
  }
  if (c.type === 'plan') {
    const step = Number(item)
    const rest = c.done.filter((d) => d !== step)
    return { ...card, done: done ? [...rest, step].sort() : rest }
  }
  return null
}

/** The conversation with one item of one plan ticked or unticked; null when nothing changed. */
export function tickPlan(
  conv: Conversation,
  plan: Pick<WeekPlan, 'messageId' | 'block'>,
  item: string,
  done: boolean,
  at: string
): Conversation | null {
  let changed = false
  const messages = conv.messages.map((m) =>
    m.id !== plan.messageId
      ? m
      : {
          ...m,
          blocks: m.blocks.map((b, i) => {
            if (i !== plan.block || b.kind !== 'card') return b
            const card = tickCard(b.card, item, done)
            if (!card) return b
            changed = true
            return { ...b, card }
          })
        }
  )
  return changed ? { ...conv, messages, updatedAt: at } : null
}
