import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { DATED, latest, setup, write } from '../../test/screens/resume'

// Leaving a role, school, credential or year off one resume, and folding older roles (#72).
afterEach(() => {
  cleanup()
  location.hash = ''
})

const said = () => screen.getByTestId('announcer').textContent
const focused = (el: () => HTMLElement) => waitFor(() => expect(document.activeElement).toBe(el()))
const leftOutList = () => screen.getByRole('region', { name: 'Left out by you' })
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

describe('leaving things off one resume', () => {
  it('leaves a role off, lists it under "Left out by you", and brings it back; the profile never changes', async () => {
    const { repo, mount } = await setup()
    mount()
    await write()
    const before = await repo.records.all()
    expect(screen.queryByRole('region', { name: 'Left out by you' })).toBeNull()

    click('Leave out: Product Manager, Dashboards')
    await waitFor(() => expect(screen.queryByRole('heading', { name: /Product Manager, Dashboards/ })).toBeNull())
    expect(screen.queryByText(/Shipped self-serve dashboards/)).toBeNull()
    expect(screen.queryByRole('region', { name: "Lines that can't be sent" })).toBeNull()
    const list = leftOutList()
    expect(within(list).getByText('Role: Product Manager, Dashboards at Acme Analytics')).toBeTruthy()
    expect(
      within(list).getByText(
        'These stay in your profile and in fit reads, exactly as they are. Only this resume leaves them out.'
      )
    ).toBeTruthy()
    const bringBack = () =>
      screen.getByRole('button', { name: 'Bring back: Role: Product Manager, Dashboards at Acme Analytics' })
    await focused(bringBack)
    expect(said()).toBe('Left off this resume. It stays in your profile.')
    expect((await latest(repo)).leaveOut).toEqual({ records: ['rec_pos_dash'], dates: [] })
    expect(await repo.records.all()).toEqual(before)

    fireEvent.click(bringBack())
    await screen.findByRole('heading', { level: 4, name: /Product Manager, Dashboards/ })
    expect(screen.getByText(/Shipped self-serve dashboards/)).toBeTruthy()
    expect(screen.queryByRole('region', { name: 'Left out by you' })).toBeNull()
    await focused(() => screen.getByRole('heading', { level: 2, name: 'Tailored resume' }))
    expect(said()).toBe('Back on this resume.')
    expect('leaveOut' in (await latest(repo))).toBe(false)
    expect(await repo.records.all()).toEqual(before)
  })

  it("leaves off a role's dates and a graduation year, and the download shows the choices and the text without them", async () => {
    const { mount } = await setup()
    mount()
    await write()
    click('Leave out dates: Product Manager, Growth')
    await waitFor(() => expect(screen.queryByText('Mar 2023 - Dec 2024')).toBeNull())
    click('Leave out year: BSc, Economics, Lakeshore University, 2018')
    await screen.findByText('BSc, Economics, Lakeshore University')
    // A line with no year left has no "Leave out year".
    expect(screen.queryByRole('button', { name: /^Leave out year: BSc/ })).toBeNull()
    const list = leftOutList()
    expect(within(list).getByText('Dates of Product Manager, Growth at Northwind Labs')).toBeTruthy()
    expect(within(list).getByText('Year of BSc, Lakeshore University')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Download' }))
    const dlg = await screen.findByRole('dialog')
    expect(
      within(dlg).getByText('You left 2 things off this resume. Bring them back on the resume screen.')
    ).toBeTruthy()
    const preview = dlg.querySelector('pre')!.textContent!
    expect(preview).toContain('Product Manager, Growth\nNorthwind Labs\n')
    expect(preview).not.toContain('Mar 2023 - Dec 2024')
    expect(preview).toContain('BSc, Economics, Lakeshore University\n')
  })

  it('removes a generated credentials line, and its section with it (#8)', async () => {
    const { mount } = await setup()
    mount()
    await write()
    click('Leave out: Certified Product Owner, Product Practice Council, 2025')
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Certifications' })).toBeNull())
    expect(within(leftOutList()).getByText('Certification: Certified Product Owner')).toBeTruthy()
  })

  it('folds a role and every older one into Earlier Experience, with no dates and no lines', async () => {
    const { mount } = await setup()
    mount()
    await write()
    // The newest role cannot be folded: that would leave no work experience in full.
    expect(
      screen.queryByRole('button', { name: 'Fold this and older roles: Senior Product Manager, Monetization' })
    ).toBeNull()
    click('Fold this and older roles: Product Manager, Growth')
    const earlier = await screen.findByRole('region', { name: 'Earlier Experience' })
    expect(within(earlier).getByText('Product Manager, Growth, Northwind Labs')).toBeTruthy()
    expect(within(earlier).getByText('Product Manager, Dashboards, Acme Analytics')).toBeTruthy()
    const work = screen.getByRole('region', { name: 'Work Experience' })
    expect(within(work).queryByText(/Raised trial-to-active/)).toBeNull()
    expect(screen.queryByText('Jan 2019 - Feb 2023')).toBeNull()
    expect(
      within(leftOutList()).getByText(
        '2 roles from Product Manager, Growth at Northwind Labs on, shown under Earlier Experience without dates'
      )
    ).toBeTruthy()
  })

  it('keeps the choices when the resume is written again, and never tells Claude about them', async () => {
    const { repo, mount, prompts } = await setup()
    mount()
    await write()
    click('Leave out: Product Manager, Dashboards')
    await screen.findByRole('region', { name: 'Left out by you' })
    fireEvent.click(screen.getByRole('button', { name: 'Write it again' }))
    await waitFor(() => expect(prompts).toHaveLength(2))
    await waitFor(async () => expect((await repo.resumes.all()).length).toBe(2))
    expect((await latest(repo)).leaveOut).toEqual({ records: ['rec_pos_dash'], dates: [] })
    expect(prompts[1]).toBe(prompts[0])
    // all() lists by id (repo.ts).
    expect(await repo.records.all()).toEqual(
      DATED.map((r) => ({ ...r, rev: 1 })).sort((a, b) => (a.id < b.id ? -1 : 1))
    )
  })
})
