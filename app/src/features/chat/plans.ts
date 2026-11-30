import { currentRole } from '../../domain/profile'
import {
  FIRST_WEEK_ITEMS,
  type ConversationHead,
  type FirstWeekItem,
  type Id,
  type Plan,
  type Rec,
  type Target
} from '../../model/types'
import { FIRST_WEEK, FIRST_WEEK_KIND, FIRST_WEEK_TITLE, PLAN_KIND, planTitle, proudAt, week } from './copy'
import { meanwhileSteps, planSteps } from './skill'

// The plans (the First-week plan and learning plans), each its own document that a card in a conversation points at,
// so Today shows the same steps and ticks as the conversation, and a tick in either place is the same saved change.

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

/** One plan, as Today lists it. Item ids are a First-week item, or a week's place. */
export interface WeekPlan {
  plan: Plan
  /** The conversation it was made in, if it is still there; else its title then, as it was deleted. */
  conversationId: Id | null
  conversationTitle: string
  kind: string
  title: string
  items: { id: string; label: string; meanwhile?: string; done: boolean }[]
}

/** Every plan the person has not removed, oldest first, with the conversation it was made in. */
export function weekPlans(plans: Plan[], heads: ConversationHead[], records: Rec[], targets: Target[]): WeekPlan[] {
  const role = currentRole(records)
  const live = new Map(heads.map((h) => [h.id, h]))
  return [...plans]
    .filter((p) => !p.removed)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || (a.id < b.id ? -1 : 1))
    .map((plan) => {
      const head = plan.madeIn ? live.get(plan.madeIn.id) : undefined
      const at = { plan, conversationId: head?.id ?? null, conversationTitle: head?.title ?? plan.madeIn?.title ?? '' }
      if (plan.kind === 'first-week')
        return {
          ...at,
          kind: FIRST_WEEK_KIND,
          title: FIRST_WEEK_TITLE,
          items: FIRST_WEEK_ITEMS.map((id) => ({
            id,
            label: id === 'proud' && role ? proudAt(role.organization) : FIRST_WEEK[id],
            done: plan.done.includes(id)
          }))
        }
      return {
        ...at,
        kind: PLAN_KIND,
        title: planTitle(plan.gap),
        items: planWeeks(plan, targets).weeks.map((w, i) => ({
          id: String(i),
          label: w.step,
          meanwhile: w.meanwhile,
          done: plan.done.includes(i)
        }))
      }
    })
}

/** The plan with one item ticked or unticked, changed at `at`. */
export function tickPlan(plan: Plan, item: string, done: boolean, at: string): Plan {
  if (plan.kind === 'first-week') {
    const rest = plan.done.filter((d) => d !== item)
    return { ...plan, done: done ? [...rest, item as FirstWeekItem] : rest, updatedAt: at }
  }
  const step = Number(item)
  const rest = plan.done.filter((d) => d !== step)
  return { ...plan, done: done ? [...rest, step].sort() : rest, updatedAt: at }
}
