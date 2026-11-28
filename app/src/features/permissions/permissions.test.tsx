import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import capabilities from '../../runtime/capabilities.json'
import { App } from '../../App'
import { localRuntime } from '../../runtime/local'
import { PERMISSIONS } from './copy'
import { PermissionsScreen } from './index'

afterEach(cleanup)
beforeEach(() => {
  location.hash = ''
})

describe('What CareerOS can do', () => {
  it('has one entry for every capability the artifact declares, in the same order, and no other', () => {
    expect(PERMISSIONS.map((p) => p.key)).toEqual(Object.keys(capabilities))
  })

  it('names, for each permission, what uses it and what happens without it', () => {
    render(<PermissionsScreen />)
    expect(screen.getByRole('heading', { level: 1, name: 'What CareerOS can do' })).toBeTruthy()
    for (const p of PERMISSIONS) {
      const item = screen.getByRole('heading', { level: 2, name: p.name }).closest('li') as HTMLElement
      expect(within(item).getByText(p.usedFor)).toBeTruthy()
      expect(within(item).getByText(p.ifNo)).toBeTruthy()
      expect(within(item).getByText(`Asked for as: ${p.key}`)).toBeTruthy()
    }
  })

  it('says the browser only reads pages, and that without it you paste the text', () => {
    render(<PermissionsScreen />)
    const browser = screen.getByRole('heading', { level: 2, name: "Claude's browser" }).closest('li') as HTMLElement
    expect(within(browser).getByText(/never writes to a site/)).toBeTruthy()
    expect(within(browser).getByText('Paste the page text instead. Everything else works the same.')).toBeTruthy()
  })

  it('opens from first run, before anything is set up, and from Settings', async () => {
    render(<App boot={() => Promise.resolve(localRuntime())} />)
    await screen.findByRole('heading', { level: 1, name: 'What are you looking for?' })
    fireEvent.click(screen.getByRole('link', { name: 'What CareerOS can do' }))
    await waitFor(() => expect(location.hash).toBe('#/permissions'))
    await screen.findByRole('heading', { level: 1, name: 'What CareerOS can do' })

    location.hash = '#/settings'
    const link = await screen.findByRole('link', { name: 'What CareerOS can do' })
    expect(link.getAttribute('href')).toBe('#/permissions')
  })
})
