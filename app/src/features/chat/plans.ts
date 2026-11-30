import { firstWeekPlan, type FirstWeekPlan } from '../../domain/firstWeek'
import type { ConversationHead, FirstWeekItem, Id, Plan, Rec, Searching, Source, Target } from '../../model/types'
import {
  FIRST_WEEK,
  FIRST_WEEK_KIND,
  FIRST_WEEK_MONEY,
  FIRST_WEEK_TITLE,
  FIRST_WEEK_WHY,
  PLAN_KIND,
  planTitle,
  proudAt,
  proudDone,
  week
} from './copy'
import { meanwhileFor, planSteps } from './skill'

// The plans (the First-week plan and learning plans), each its own document that a card in a conversation points at,
// so Today shows the same steps and ticks as the conversation, and a tick in either place is the same saved change.

/**
 * A learning plan's companies and its weeks (3 unless the plan says 2 to 6), each with its search step from the
 * person's own jobs: learning never replaces the search (#341). A week Claude worded, and code checked, uses that
 * wording; the rest use the fixed steps.
 */
export function planWeeks(
  card: { gap: string; targetIds: Id[]; weeks?: number; wording?: (string | null)[] },
  targets: Target[]
) {
  const byId = new Map(targets.map((t) => [t.id, t]))
  const companies = card.targetIds.flatMap((id) => {
    const t = byId.get(id)
    return t ? [t.company] : []
  })
  const steps = planSteps(card.gap, companies, card.weeks ?? 3)
  const meanwhile = meanwhileFor(targets, steps.length)
  return {
    companies,
    weeks: steps.map((step, i) => ({ step: week(i + 1, card.wording?.[i] ?? step), meanwhile: meanwhile[i] }))
  }
}

/** A plan holds only if every week has its search step (#341): learning never replaces the search. */
export const keepsSearching = (weeks: { meanwhile?: string }[]) =>
  weeks.length > 0 && weeks.every((w) => !!w.meanwhile?.trim())

/**
 * The First-week plan's items in words, as the card and Today show them: "proud" names the most recent employer, "money"
 * follows the country, and an item the data shows done says why ("Your resume is in your profile.").
 */
export function firstWeekItems(plan: FirstWeekPlan) {
  const org = plan.role?.organization
  return plan.steps.map((s) => ({
    id: s.id,
    done: s.done,
    label:
      s.id === 'proud' && org ? proudAt(org) : s.id === 'money' ? FIRST_WEEK_MONEY[plan.country] : FIRST_WEEK[s.id],
    why: s.why === 'proud' && org ? proudDone(org) : s.why && s.why !== 'proud' ? FIRST_WEEK_WHY[s.why] : undefined
  }))
}

/** What the First-week plan reads from the person's data. */
export interface PlanData {
  records: Rec[]
  sources: Pick<Source, 'kind'>[]
  targets: Target[]
  searching?: Searching
}

/** One plan, as Today lists it. Item ids are a First-week item, or a week's place. */
export interface WeekPlan {
  plan: Plan
  /** The conversation it was made in, if it is still there; else its title then, as it was deleted. */
  conversationId: Id | null
  conversationTitle: string
  kind: string
  title: string
  /** `why` is set on a First-week item the person's data shows done; it can't be unticked. */
  items: { id: string; label: string; meanwhile?: string; why?: string; done: boolean }[]
}

/** Every plan the person has not removed, oldest first, with the conversation it was made in. */
export function weekPlans(plans: Plan[], heads: ConversationHead[], data: PlanData): WeekPlan[] {
  const { targets } = data
  const live = new Map(heads.map((h) => [h.id, h]))
  return (
    [...plans]
      .filter((p) => !p.removed)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || (a.id < b.id ? -1 : 1))
      // An outreach plan (#357) is one step at a time on its own card, never a list of weeks on Today.
      .flatMap((plan): WeekPlan[] => {
        const head = plan.madeIn ? live.get(plan.madeIn.id) : undefined
        const at = {
          plan,
          conversationId: head?.id ?? null,
          conversationTitle: head?.title ?? plan.madeIn?.title ?? ''
        }
        if (plan.kind === 'outreach') return []
        if (plan.kind === 'first-week')
          return [
            {
              ...at,
              kind: FIRST_WEEK_KIND,
              title: FIRST_WEEK_TITLE,
              items: firstWeekItems(firstWeekPlan({ ...data, done: plan.done }))
            }
          ]
        return [
          {
            ...at,
            kind: PLAN_KIND,
            title: planTitle(plan.gap, plan.weeks),
            items: planWeeks(plan, targets).weeks.map((w, i) => ({
              id: String(i),
              label: w.step,
              meanwhile: w.meanwhile,
              done: plan.done.includes(i)
            }))
          }
        ]
      })
  )
}

/** The plan with one item ticked or unticked, changed at `at`. */
export function tickPlan(plan: Plan, item: string, done: boolean, at: string): Plan {
  if (plan.kind === 'first-week') {
    const rest = plan.done.filter((d) => d !== item)
    return { ...plan, done: done ? [...rest, item as FirstWeekItem] : rest, updatedAt: at }
  }
  if (plan.kind === 'outreach') {
    const rest = plan.done.filter((d) => d !== item)
    return { ...plan, done: done ? [...rest, item] : rest, updatedAt: at }
  }
  const step = Number(item)
  const rest = plan.done.filter((d) => d !== step)
  return { ...plan, done: done ? [...rest, step].sort() : rest, updatedAt: at }
}
