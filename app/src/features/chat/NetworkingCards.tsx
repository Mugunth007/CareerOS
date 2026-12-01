// The Networking coach's card (#357, docs/specs/networking.md): an outreach plan, one step at a time, drawn by code.
import { useRef, useState } from 'react'
import { Aside, Button, Card, Field, focusSoon } from '../../ui'
import { localDay } from '../../domain/days'
import { isSearchContact, spellingsOf } from '../../domain/contacts'
import type { Id, Message } from '../../model/types'
import type { MessageActions } from './actions'
import {
  CHECK_BACK_HINT,
  CHECK_BACK_ON,
  DRAFT_IT,
  NOT_THIS_ONE,
  OPEN_JOB,
  OUTREACH_EMPTY,
  OUTREACH_KIND,
  OUTREACH_NOTE,
  OUTREACH_TITLE,
  OUTREACH_WAITING,
  STEP_DONE,
  outreachStep,
  personStep
} from './copy'
import { nextStep, stepKey, waiting } from './outreach'

/** Days ahead the check-back day is suggested (the placement agent, #474). */
const CHECK_BACK_DAYS = 7

const daysAhead = (from: Date, n: number) => {
  const d = new Date(from)
  d.setDate(d.getDate() + n)
  return localDay(d)
}

/**
 * The Outreach plan card: the one step to take now, worded as an offer, with Draft it (or Open the job, to apply),
 * Done and Not this one. Then the next step. A contact's name is put in by code; Claude never sees it. On an ask about
 * a job, an optional "Check back on" day, a week out to start with, goes with Done (#474). A step that starts from a
 * person (#475) has no job, so no day: Done finishes it.
 */
export function OutreachCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: { planId?: Id; targetIds: Id[] }
  a: MessageActions
}) {
  const ref = useRef<HTMLDivElement>(null)
  const plan = card.planId ? a.plans.get(card.planId) : undefined
  const saved = plan?.kind === 'outreach' ? plan : null
  const today = localDay(a.today)
  const step = nextStep(card.targetIds, saved, a.targets, a.contacts, spellingsOf(a.records), today)
  const t = step?.targetId ? a.targets.get(step.targetId) : undefined
  const contact = step?.contactId ? a.contacts.find((c) => c.id === step.contactId) : undefined
  const ask = !!t && step?.way !== 'apply'
  const suggested = daysAhead(a.today, CHECK_BACK_DAYS)
  // The day is kept for the step it was picked on; a new step starts from the suggestion again.
  const key = step ? stepKey(step) : ''
  const [picked, setPicked] = useState<{ key: string; on: string } | null>(null)
  const on = picked?.key === key ? picked.on : suggested
  const someWait = card.targetIds.some((id) => {
    const x = a.targets.get(id)
    return !!x && !saved?.done.includes(id) && waiting(x, today)
  })
  const after = () => focusSoon(() => ref.current?.querySelector('button'))
  return (
    <div ref={ref}>
      <Card
        kind={OUTREACH_KIND}
        title={OUTREACH_TITLE}
        actions={
          step && (t || contact) ? (
            <>
              {step.way === 'apply' && t ? (
                <Button variant="primary" onClick={() => a.onOpenJob(t.id)}>
                  {OPEN_JOB}
                </Button>
              ) : (
                <Button variant="primary" disabled={a.busy} onClick={() => a.onOutreachDraft(msg.id, step)}>
                  {DRAFT_IT}
                </Button>
              )}
              <Button
                disabled={a.busy}
                onClick={async () => {
                  await a.onOutreachMark(msg.id, step, 'done', ask && on ? on : undefined)
                  after()
                }}
              >
                {STEP_DONE}
              </Button>
              <Button
                variant="ghost"
                disabled={a.busy}
                onClick={async () => {
                  await a.onOutreachMark(msg.id, step, 'pass')
                  after()
                }}
              >
                {NOT_THIS_ONE}
              </Button>
            </>
          ) : undefined
        }
      >
        <p aria-live="polite">
          {step?.way === 'person' && contact
            ? personStep(contact.name, contact.company, isSearchContact(contact))
            : step && step.way !== 'person' && t
              ? outreachStep(step.way, t.company, t.role, contact?.name)
              : someWait
                ? OUTREACH_WAITING
                : OUTREACH_EMPTY}
        </p>
        {ask && (
          <Field
            label={CHECK_BACK_ON}
            type="date"
            value={on}
            onChange={(v) => setPicked({ key, on: v })}
            hint={CHECK_BACK_HINT}
          />
        )}
        <Aside>{OUTREACH_NOTE}</Aside>
      </Card>
    </div>
  )
}
