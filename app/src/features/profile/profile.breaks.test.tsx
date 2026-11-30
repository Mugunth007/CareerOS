import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { exportBackup } from '../../model/backup'
import { setup } from '../../test/screens/profile'

const notToolRegistry = (f: string) => !/[\\/]ai[\\/](?:tools[\\/]|policy\.ts$)/.test(f)

afterEach(cleanup)

// Design 18 (#206): a career break is dates and a fixed label; a typed note stays in the record only (PRD 6.5, 11.1).

const breaks = () => screen.findByRole('region', { name: 'Career breaks' })

describe('career breaks', () => {
  it('adds one with "Personal reasons" by default, keeps a private note, and says how it is used', async () => {
    const { repo } = setup()
    const region = within(await breaks())
    expect(region.getByText(/never goes into a resume, a draft or what Claude reads/)).toBeTruthy()
    fireEvent.click(region.getByRole('button', { name: 'Add a career break' }))
    fireEvent.change(region.getByLabelText('From'), { target: { value: '2021-03' } })
    fireEvent.change(region.getByLabelText('To (or present)'), { target: { value: '2023-09' } })
    fireEvent.change(region.getByLabelText('Your own note (private)'), { target: { value: 'Looked after my father.' } })
    fireEvent.click(region.getByRole('button', { name: 'Save' }))
    expect(await region.findByText('Personal reasons')).toBeTruthy()
    expect(region.getByText('2021-03 to 2023-09')).toBeTruthy()
    const [b] = await repo.careerBreaks.all()
    expect(b).toMatchObject({ start: '2021-03', end: '2023-09', label: 'personal', reason: 'Looked after my father.' })
    // It is a record of its own, never a fact: nothing a resume, a draft or Claude reads.
    expect((await repo.records.all()).length).toBe(0)
    expect(await exportBackup(repo)).toContain('"careerBreaks"')
  })

  it('refuses dates that are not YYYY or YYYY-MM, or an end before the start', async () => {
    setup()
    const region = within(await breaks())
    fireEvent.click(region.getByRole('button', { name: 'Add a career break' }))
    fireEvent.change(region.getByLabelText('From'), { target: { value: 'March 2021' } })
    fireEvent.click(region.getByRole('button', { name: 'Save' }))
    expect(await region.findByRole('alert')).toHaveProperty('textContent', 'Write the start as YYYY or YYYY-MM.')
    fireEvent.change(region.getByLabelText('From'), { target: { value: '2021' } })
    fireEvent.change(region.getByLabelText('To (or present)'), { target: { value: '2019' } })
    fireEvent.click(region.getByRole('button', { name: 'Save' }))
    expect(await region.findByText(/after the start/)).toBeTruthy()
  })

  it('edits the label, and removes one with Undo', async () => {
    const { repo } = setup()
    const region = within(await breaks())
    fireEvent.click(region.getByRole('button', { name: 'Add a career break' }))
    fireEvent.change(region.getByLabelText('From'), { target: { value: '2020' } })
    fireEvent.change(region.getByLabelText('To (or present)'), { target: { value: 'present' } })
    fireEvent.click(region.getByRole('button', { name: 'Save' }))
    fireEvent.click(
      await region.findByRole('button', { name: 'Edit the career break: Personal reasons, 2020 to present' })
    )
    fireEvent.change(region.getByLabelText('Label'), { target: { value: 'Study' } })
    fireEvent.click(region.getByRole('button', { name: 'Save' }))
    expect(await region.findByText('Study')).toBeTruthy()
    fireEvent.click(region.getByRole('button', { name: 'Remove the career break: Study, 2020 to present' }))
    await waitFor(async () => expect(await repo.careerBreaks.all()).toHaveLength(0))
    fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
    await waitFor(async () => expect((await repo.careerBreaks.all())[0]?.label).toBe('study'))
  })

  // #300: the private note can only leak through code that holds a break, so nothing that builds a resume, a draft or
  // what Claude reads may get one. (Its `reason` is the break's only private field.)
  it('is never read by anything that talks to Claude, builds a resume or builds a draft', () => {
    const files: string[] = [join(__dirname, '../chat/drafts.ts')]
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n)
        if (statSync(p).isDirectory()) walk(p)
        else if (/\.tsx?$/.test(n) && !/\.test\.tsx?$/.test(n)) files.push(p)
      }
    }
    walk(join(__dirname, '../../ai'))
    walk(join(__dirname, '../../export'))
    // The 2.0b tool registry (ai/tools/) and the policy table name the break tools; tools.test.ts shows no reason ever
    // comes out of them (#326).
    for (const f of files.filter(notToolRegistry))
      expect(readFileSync(f, 'utf8')).not.toMatch(/careerBreaks|CareerBreak|BreakLabel|BreakFields|\bbrk\b/)
  })
})
