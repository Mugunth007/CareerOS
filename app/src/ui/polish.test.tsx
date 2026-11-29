// Design 31 (#219): the polish pass, checked item by item.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { QuickReplies, StatusLine, Switch } from './index'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('the polish pass', () => {
  it('locks an older reply group: readable, focusable, not pickable', () => {
    const onPick = vi.fn()
    render(<QuickReplies label="How are things?" options={[{ id: 'a', label: 'Fine' }]} onPick={onPick} stale />)
    const b = screen.getByRole('button', { name: 'Fine' })
    expect(b.getAttribute('aria-disabled')).toBe('true')
    fireEvent.click(b)
    expect(onPick).not.toHaveBeenCalled()
  })
  it('says a step can take a minute only once it has taken a while', () => {
    vi.useFakeTimers()
    render(
      <StatusLine onStop={() => {}} stopLabel="Stop" slowHint="This can take a minute.">
        Reading your resume…
      </StatusLine>
    )
    expect(screen.queryByText('This can take a minute.')).toBeNull()
    act(() => vi.advanceTimersByTime(9000))
    expect(screen.getByText('This can take a minute.')).toBeTruthy()
    // The Stop icon is filled, so it reads as a stop square.
    expect(screen.getByRole('button', { name: 'Stop' }).querySelector('svg')?.getAttribute('fill')).toBe('currentColor')
  })
  it('pulses a few beats, not forever', () => {
    const css = readFileSync(join(__dirname, 'StatusLine.css'), 'utf8')
    expect(css).toMatch(/animation: ui-pulse 1s ease-in-out \d+;/)
    expect(css).not.toMatch(/ui-pulse[^;]*infinite/)
  })
  it('says a switch is on or off in words', () => {
    const { rerender } = render(<Switch title="Show checks" checked={false} onChange={() => {}} />)
    expect(screen.getByText('Off')).toBeTruthy()
    rerender(<Switch title="Show checks" checked onChange={() => {}} />)
    expect(screen.getByText('On')).toBeTruthy()
  })
})
