// The Networking coach's card (#357, docs/specs/networking.md): an outreach plan, one step at a time, drawn by code.
import { useRef } from 'react'
import { Aside, Button, Card, focusSoon } from '../../ui'
import { spellingsOf } from '../../domain/contacts'
import type { Id, Message } from '../../model/types'
import type { MessageActions } from './actions'
import {
  DRAFT_IT,
  NOT_THIS_ONE,
  OPEN_JOB,
  OUTREACH_EMPTY,
  OUTREACH_KIND,
  OUTREACH_NOTE,
  OUTREACH_TITLE,
  STEP_DONE,
  outreachStep
} from './copy'
import { nextStep } from './outreach'

/**
 * The Outreach plan card: the one step to take now, worded as an offer, with Draft it (or Open the job, to apply),
 * Done and Not this one. Then the next step. A contact's name is put in by code; Claude never sees it.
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
  const step = nextStep(card.targetIds, saved, a.targets, a.contacts, spellingsOf(a.records))
  const t = step ? a.targets.get(step.targetId) : undefined
  const contact = step?.contactId ? a.contacts.find((c) => c.id === step.contactId) : undefined
  const after = () => focusSoon(() => ref.current?.querySelector('button'))
  return (
    <div ref={ref}>
      <Card
        kind={OUTREACH_KIND}
        title={OUTREACH_TITLE}
        actions={
          step && t ? (
            <>
              {step.way === 'apply' ? (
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
                  await a.onOutreachMark(msg.id, step, 'done')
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
          {step && t ? outreachStep(step.way, t.company, t.role, contact?.name) : OUTREACH_EMPTY}
        </p>
        <Aside>{OUTREACH_NOTE}</Aside>
      </Card>
    </div>
  )
}
