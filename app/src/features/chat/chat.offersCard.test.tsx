// The Offer comparison card and form for an executive offer (#476): target bonus, strike price, share class and the
// terms, each as the person typed it, with labelled inputs; a term is a row for every offer once any offer has it.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { Offer } from '../../model/types'
import { AT } from '../../test/builders'
import type { MessageActions } from './actions'
import { NOT_GIVEN, OFFERS_TARGET_BONUS, OFFERS_TERMS } from './copy'
import { OfferFormCard, OffersCard } from './OfferCards'

afterEach(cleanup)

const EXEC: Offer = {
  id: 'offer_exec',
  company: 'Initech',
  role: 'CFO',
  items: [
    { kind: 'base', amount: 400000, currency: 'USD', period: 'year' },
    { kind: 'target-bonus', amount: 200000, currency: 'USD', period: 'year' },
    { kind: 'equity', amount: 100000, period: 'once', strike: 'USD 12.40', shareClass: 'Class B common' }
  ],
  severance: '12 months base',
  createdAt: AT,
  updatedAt: AT
}
const PLAIN: Offer = {
  id: 'offer_plain',
  company: 'Acme',
  role: 'VP Finance',
  items: [{ kind: 'base', amount: 300000, currency: 'USD', period: 'year' }],
  createdAt: AT,
  updatedAt: AT
}
const actions = (offers: Offer[], extra: Partial<MessageActions> = {}) =>
  ({
    offers: new Map(offers.map((o) => [o.id, o])),
    targets: new Map(),
    busy: false,
    ...extra
  }) as unknown as MessageActions

it('shows the target bonus apart from first-year cash, equity terms as typed, and a severance row for both offers', () => {
  render(<OffersCard a={actions([EXEC, PLAIN])} />)
  expect(screen.getByText('USD 400,000')).toBeTruthy() // first-year cash leaves the target bonus out
  expect(screen.getByText(OFFERS_TARGET_BONUS)).toBeTruthy()
  expect(screen.getByText(/strike USD 12\.40, Class B common/)).toBeTruthy()
  expect(screen.getByText('12 months base')).toBeTruthy()
  expect(screen.getByText(NOT_GIVEN)).toBeTruthy()
  expect(screen.getByText(OFFERS_TERMS)).toBeTruthy()
  // No offer has change-of-control or retention terms, so there are no rows for them.
  expect(screen.queryByText('Change of control')).toBeNull()
  expect(screen.queryByText('Retention')).toBeNull()
})

it('shows no term rows and no term note when no offer has terms', () => {
  render(<OffersCard a={actions([PLAIN])} />)
  expect(screen.queryByText('Severance')).toBeNull()
  expect(screen.queryByText(OFFERS_TERMS)).toBeNull()
})

it('the form has labelled inputs for strike price, share class and each term, and saves them as typed', () => {
  const onSaveOffer = vi.fn(async () => null)
  const msg = { id: 'm1', at: '', from: 'coach', blocks: [] } as never
  render(<OfferFormCard msg={msg} card={{ offerId: EXEC.id }} a={actions([EXEC], { onSaveOffer })} />)
  expect((screen.getByLabelText('Strike price, in your words (optional)') as HTMLInputElement).value).toBe('USD 12.40')
  expect((screen.getByLabelText('Share class, in your words (optional)') as HTMLInputElement).value).toBe(
    'Class B common'
  )
  expect((screen.getByLabelText('Severance, in your words') as HTMLInputElement).value).toBe('12 months base')
  fireEvent.change(screen.getByLabelText('Change of control, in your words'), {
    target: { value: 'double trigger, 18 months' }
  })
  fireEvent.click(screen.getByRole('button', { name: 'Save offer' }))
  expect(onSaveOffer).toHaveBeenCalledWith(
    'm1',
    expect.objectContaining({
      severance: '12 months base',
      changeOfControl: 'double trigger, 18 months',
      items: expect.arrayContaining([
        expect.objectContaining({ kind: 'target-bonus', amount: 200000 }),
        expect.objectContaining({ kind: 'equity', strike: 'USD 12.40', shareClass: 'Class B common' })
      ])
    })
  )
  expect(onSaveOffer.mock.calls[0]).not.toHaveProperty('1.retention')
})
