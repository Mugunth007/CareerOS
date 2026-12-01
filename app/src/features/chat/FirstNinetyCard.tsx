// The First 90 days card (#361, docs/specs/plans.md): the steps for a job the person accepted, drawn live by code and
// grouped by month. Nothing is saved until Save this plan; then the steps have ticks, the same ticks Today shows.
import { useRef } from 'react'
import { Button, Card, Checklist, focusSoon } from '../../ui'
import type { Id, Message } from '../../model/types'
import type { MessageActions } from './actions'
import {
  FIRST_90_KIND,
  FIRST_90_LABEL,
  FIRST_90_NOTE,
  FIRST_90_SAVED,
  SAVE_FIRST_90,
  first90Title,
  saveFirst90
} from './copy'
import { ninetyItems } from './plans'

export function FirstNinetyCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: { targetId: Id; planId?: Id; wording?: Record<string, string> }
  a: MessageActions
}) {
  const ref = useRef<HTMLDivElement>(null)
  const t = a.targets.get(card.targetId)
  if (!t) return null
  const plan = card.planId ? a.plans.get(card.planId) : undefined
  const saved = plan?.kind === 'first-90' ? plan : null
  const items = ninetyItems(t, a.fits.get(t.id), a.records, saved?.wording ?? card.wording)
  const title = first90Title(t.company)
  return (
    <div ref={ref}>
      <Card
        kind={FIRST_90_KIND}
        title={title}
        className="chat-plan"
        actions={
          saved ? undefined : (
            <Button
              variant="primary"
              disabled={a.busy}
              aria-label={saveFirst90(t.company)}
              onClick={async () => {
                await a.onSaveFirst90(msg.id)
                focusSoon(() => ref.current?.querySelector<HTMLElement>('input[type="checkbox"]'))
              }}
            >
              {SAVE_FIRST_90}
            </Button>
          )
        }
      >
        <p className="hint">{FIRST_90_NOTE}</p>
        {saved ? (
          <>
            <Checklist
              label={FIRST_90_LABEL}
              onChange={(id, on) => a.onFirst90Step(msg.id, id, on)}
              items={items.map((it) => ({ id: it.id, label: it.label, checked: saved.done.includes(it.id) }))}
            />
            <p className="chat-meta">{FIRST_90_SAVED}</p>
          </>
        ) : (
          <ul className="chat-plan-panel" aria-label={FIRST_90_LABEL}>
            {items.map((it) => (
              <li key={it.id}>{it.label}</li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
