// Comparing offers (#358, docs/specs/offers.md): the form for one offer's figures, and the comparison, drawn by code.
// Every figure is the person's; every sum is code's, per currency. Nothing is converted, and equity is never valued.
import { useId, useRef, useState } from 'react'
import { Aside, Button, Card, Field, Row, Rows, focusSoon } from '../../ui'
import { compareOffers, parseAmount } from '../../domain/offers'
import { OFFER_ITEM_KINDS, PAY_PERIODS, type Id, type Message, type Offer, type OfferItem } from '../../model/types'
import type { MessageActions } from './actions'
import {
  ADD_ITEM,
  ADD_OFFER,
  CANCEL,
  EDIT,
  FIRST_YEAR,
  FROM_YOUR_FIGURES,
  NO_OFFERS,
  OFFERS_EQUITY,
  OFFERS_HOURLY,
  OFFERS_KIND,
  OFFERS_MIXED,
  OFFERS_NOTE,
  OFFERS_TITLE,
  ONE_OFF,
  OFFER_AMOUNT,
  OFFER_CANCELLED,
  OFFER_CLIFF,
  OFFER_COMPANY,
  OFFER_CURRENCY,
  OFFER_FORM_KIND,
  OFFER_INCLUDES,
  OFFER_ITEM,
  OFFER_JOB,
  OFFER_KINDS,
  OFFER_LABEL,
  OFFER_PERIOD,
  OFFER_ROLE,
  OFFER_SAVED,
  OFFER_VESTING,
  PERIODS,
  REMOVE,
  REMOVE_ITEM,
  SAVE_OFFER,
  UNDO,
  YOUR_FIGURE,
  editOffer,
  removeOffer
} from './copy'

/** One figure as the form holds it: the amount as typed, so "180,000" stays as the person wrote it until Save. */
interface Row {
  kind: OfferItem['kind']
  label: string
  amount: string
  currency: string
  period: OfferItem['period']
  includes: string
  vesting: string
  cliff: string
}
const EMPTY_ROW: Row = {
  kind: 'base',
  label: '',
  amount: '',
  currency: '',
  period: 'year',
  includes: '',
  vesting: '',
  cliff: ''
}
const rowOf = (i: OfferItem): Row => ({
  kind: i.kind,
  label: i.label ?? '',
  amount: String(i.amount),
  currency: i.currency ?? '',
  period: i.period,
  includes: i.includes ?? '',
  vesting: i.vesting ?? '',
  cliff: i.cliff ?? ''
})
const itemOf = (r: Row): OfferItem => {
  const opt = (s: string) => s.trim() || undefined
  const currency = r.currency.trim().toUpperCase()
  return {
    kind: r.kind,
    amount: parseAmount(r.amount),
    period: r.kind === 'equity' ? 'once' : r.period,
    ...(currency ? { currency } : {}),
    ...(opt(r.label) ? { label: r.label.trim() } : {}),
    ...(opt(r.includes) ? { includes: r.includes.trim() } : {}),
    ...(r.kind === 'equity' && opt(r.vesting) ? { vesting: r.vesting.trim() } : {}),
    ...(r.kind === 'equity' && opt(r.cliff) ? { cliff: r.cliff.trim() } : {})
  }
}

/** A native select with a visible label, for the form's fixed choices. */
function Choice<T extends string>({
  label,
  value,
  options,
  onChange
}: {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}

/** The Add an offer card (#358): company, role, a saved job if any, and one row per figure. */
export function OfferFormCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: { offerId?: Id; saved?: Id; dismissed?: true }
  a: MessageActions
}) {
  const ref = useRef<HTMLDivElement>(null)
  const had = card.offerId ? a.offers.get(card.offerId) : undefined
  const [company, setCompany] = useState(had?.company ?? '')
  const [role, setRole] = useState(had?.role ?? '')
  const [targetId, setTargetId] = useState(had?.targetId ?? '')
  const [rows, setRows] = useState<Row[]>(had ? had.items.map(rowOf) : [EMPTY_ROW])
  const [problem, setProblem] = useState<string | null>(null)
  if (card.dismissed)
    return (
      <Card kind={OFFER_FORM_KIND}>
        <p>{OFFER_CANCELLED}</p>
      </Card>
    )
  if (card.saved)
    return (
      <Card kind={OFFER_FORM_KIND}>
        <p>{OFFER_SAVED}</p>
      </Card>
    )
  const change = (i: number, next: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...next } : r)))
  const jobs = [...a.targets.values()]
  return (
    <div ref={ref}>
      <Card
        kind={OFFER_FORM_KIND}
        actions={
          <>
            <Button
              variant="primary"
              disabled={a.busy}
              onClick={async () => {
                const why = await a.onSaveOffer(msg.id, {
                  company,
                  role,
                  ...(targetId ? { targetId } : {}),
                  items: rows.map(itemOf)
                })
                setProblem(why)
                if (why) focusSoon(() => ref.current?.querySelector('[role="alert"]'))
              }}
            >
              {SAVE_OFFER}
            </Button>
            <Button variant="ghost" onClick={() => a.onDismissOffer(msg.id)}>
              {CANCEL}
            </Button>
          </>
        }
      >
        <Field label={OFFER_COMPANY} value={company} onChange={setCompany} />
        <Field label={OFFER_ROLE} value={role} onChange={setRole} />
        {jobs.length > 0 && (
          <Choice
            label={OFFER_JOB}
            value={targetId}
            options={[
              { value: '', label: '—' },
              ...jobs.map((t) => ({ value: t.id, label: `${t.role} at ${t.company}` }))
            ]}
            onChange={setTargetId}
          />
        )}
        {rows.map((r, i) => (
          <fieldset key={i} className="chat-offer-row">
            <legend className="chat-meta">{OFFER_KINDS[r.kind]}</legend>
            <Choice
              label={OFFER_ITEM}
              value={r.kind}
              options={OFFER_ITEM_KINDS.map((k) => ({ value: k, label: OFFER_KINDS[k] }))}
              onChange={(kind) => change(i, { kind })}
            />
            {r.kind === 'other' && (
              <Field label={OFFER_LABEL} value={r.label} onChange={(label) => change(i, { label })} />
            )}
            <Field label={OFFER_AMOUNT} value={r.amount} onChange={(amount) => change(i, { amount })} />
            <Field label={OFFER_CURRENCY} value={r.currency} onChange={(currency) => change(i, { currency })} />
            {r.kind === 'equity' ? (
              <>
                <Field label={OFFER_VESTING} value={r.vesting} onChange={(vesting) => change(i, { vesting })} />
                <Field label={OFFER_CLIFF} value={r.cliff} onChange={(cliff) => change(i, { cliff })} />
              </>
            ) : (
              <>
                <Choice
                  label={OFFER_PERIOD}
                  value={r.period}
                  options={PAY_PERIODS.map((p) => ({ value: p, label: PERIODS[p] }))}
                  onChange={(period) => change(i, { period })}
                />
                <Field label={OFFER_INCLUDES} value={r.includes} onChange={(includes) => change(i, { includes })} />
              </>
            )}
            {rows.length > 1 && (
              <Button size="sm" variant="ghost" onClick={() => setRows(rows.filter((_, j) => j !== i))}>
                {REMOVE_ITEM}
              </Button>
            )}
          </fieldset>
        ))}
        <div className="ui-actions">
          <Button size="sm" onClick={() => setRows([...rows, { ...EMPTY_ROW, kind: 'bonus' }])}>
            {ADD_ITEM}
          </Button>
        </div>
        {problem && (
          <p role="alert" tabIndex={-1} className="chat-meta">
            {problem}
          </p>
        )}
      </Card>
    </div>
  )
}

const money = (n: number, currency: string) => `${currency} ${n.toLocaleString('en-US')}`
/** One figure as typed: "USD 180,000 a year", "4,000 (equity), 4 years, monthly, 1 year cliff". */
function figure(i: OfferItem): string {
  if (i.kind === 'equity')
    return [
      `${i.currency ? money(i.amount, i.currency) : i.amount.toLocaleString('en-US')}`,
      i.vesting,
      i.cliff ? `cliff ${i.cliff}` : ''
    ]
      .filter(Boolean)
      .join(', ')
  return `${money(i.amount, i.currency ?? '')} ${PERIODS[i.period]}${i.includes ? `, ${i.includes}` : ''}`
}

/** The Offer comparison card (#358): one block per offer, each figure as typed, first-year cash per currency. */
export function OffersCard({ a }: { a: MessageActions }) {
  const ref = useRef<HTMLDivElement>(null)
  const [removed, setRemoved] = useState<Offer | null>(null)
  const c = compareOffers([...a.offers.values()])
  return (
    <div ref={ref}>
      <Card
        kind={OFFERS_KIND}
        title={OFFERS_TITLE}
        actions={<Button onClick={() => a.onOfferForm()}>{ADD_OFFER}</Button>}
      >
        {!c.columns.length && <p>{NO_OFFERS}</p>}
        {c.columns.map((col) => (
          <Rows key={col.offer.id} label={`${col.offer.role} at ${col.offer.company}`}>
            <h4 className="chat-prep-head">
              {col.offer.role ? `${col.offer.role} at ${col.offer.company}` : col.offer.company}
            </h4>
            {col.offer.items.map((i, k) => (
              <Row
                key={k}
                label={i.label || OFFER_KINDS[i.kind]}
                trailing={<span className="chat-meta">{YOUR_FIGURE}</span>}
              >
                {figure(i)}
              </Row>
            ))}
            {Object.entries(col.firstYear).map(([cur, n]) => (
              <Row key={cur} label={FIRST_YEAR} trailing={<span className="chat-meta">{FROM_YOUR_FIGURES}</span>}>
                {money(n, cur)}
              </Row>
            ))}
            {Object.entries(col.oneOff).map(([cur, n]) => (
              <Row
                key={`once-${cur}`}
                label={ONE_OFF}
                trailing={<span className="chat-meta">{FROM_YOUR_FIGURES}</span>}
              >
                {money(n, cur)}
              </Row>
            ))}
            {col.hourly && <p className="chat-meta">{OFFERS_HOURLY}</p>}
            <div className="ui-actions">
              <Button size="sm" aria-label={editOffer(col.offer.company)} onClick={() => a.onOfferForm(col.offer.id)}>
                {EDIT}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                aria-label={removeOffer(col.offer.company)}
                onClick={() => {
                  setRemoved(col.offer)
                  a.onRemoveOffer(col.offer.id)
                  focusSoon(() => ref.current?.querySelector('button'))
                }}
              >
                {REMOVE}
              </Button>
            </div>
          </Rows>
        ))}
        {removed && !a.offers.has(removed.id) && (
          <div className="ui-actions">
            <Button
              onClick={() => {
                a.onUndoRemoveOffer(removed.id)
                setRemoved(null)
              }}
            >
              {UNDO}
            </Button>
          </div>
        )}
        {c.mixedCurrencies && <p>{OFFERS_MIXED}</p>}
        {c.columns.some((x) => x.equity.length) && <p className="chat-meta">{OFFERS_EQUITY}</p>}
        <Aside>{OFFERS_NOTE}</Aside>
      </Card>
    </div>
  )
}
