import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Announcer, announce, announceStep } from './Announcer'
import { focusSoon } from './focus'
import { ToastHost, useToast } from './Toast'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const region = () => screen.getByRole('status')

describe('Announcer', () => {
  it('is one polite live region that is on the page before anything is said', () => {
    render(<Announcer />)
    expect(region().getAttribute('aria-live')).toBe('polite')
    expect(region().getAttribute('aria-atomic')).toBe('true')
    expect(region().textContent).toBe('')
  })
  it('says each message as a new node, so the same words said twice are read twice', async () => {
    render(<Announcer />)
    await act(async () => announce('Saved'))
    const first = region().firstElementChild
    expect(region().textContent).toBe('Saved')
    await act(async () => announce('Saved'))
    expect(region().textContent).toBe('Saved')
    expect(region().firstElementChild).not.toBe(first)
  })
  it('joins messages said in one burst, so none is dropped, and reads no markdown marks (#463)', async () => {
    render(<Announcer />)
    await act(async () => {
      announce('You know **SQL**.')
      announce('- You raised conversion.')
    })
    expect(region().textContent).toBe('You know SQL. You raised conversion.')
  })
  it('says the start, then the done words when the step returns true', async () => {
    render(<Announcer />)
    let finish!: (ok: boolean) => void
    let step!: Promise<boolean>
    act(() => {
      step = announceStep(
        { start: 'Claude is writing.', done: () => 'Written.', failed: 'Not written.' },
        () => new Promise<boolean>((r) => (finish = r))
      )
    })
    expect(region().textContent).toBe('Claude is writing.')
    await act(async () => {
      finish(true)
      expect(await step).toBe(true)
    })
    expect(region().textContent).toBe('Written.')
  })
  it('says the failed words when the step returns false or throws', async () => {
    render(<Announcer />)
    const words = { start: 'Reading.', done: 'Read.', failed: 'Not read.' }
    await act(async () => {
      expect(await announceStep(words, async () => false)).toBe(false)
    })
    expect(region().textContent).toBe('Not read.')
    act(() => announce('Something else'))
    await act(async () => {
      await expect(
        announceStep(words, async () => {
          throw new Error('x')
        })
      ).rejects.toThrow('x')
    })
    expect(region().textContent).toBe('Not read.')
  })
  it('forgets what it said when it goes, so a new region starts quiet', () => {
    const first = render(<Announcer />)
    act(() => announce('Left over'))
    first.unmount()
    render(<Announcer />)
    expect(region().textContent).toBe('')
  })
})

function Say({ action }: { action?: boolean }) {
  const toast = useToast()
  return (
    <button onClick={() => toast.show('Line removed', action ? { label: 'Undo', run: () => {} } : undefined)}>
      Say
    </button>
  )
}
const toast = () => screen.queryByText('Line removed')?.closest<HTMLElement>('.toast') ?? null

describe('Toast timing', () => {
  const show = (action = false) => {
    vi.useFakeTimers()
    render(
      <>
        <ToastHost />
        <Say action={action} />
      </>
    )
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Say' }))
    })
    expect(toast()).not.toBeNull()
  }
  const wait = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms)
    })

  it('goes after four seconds when nothing is on it', () => {
    show()
    wait(3900)
    expect(toast()).not.toBeNull()
    wait(200)
    expect(toast()).toBeNull()
  })
  it('waits while the pointer is on it, then counts down only the time it had left', () => {
    show()
    wait(3000)
    fireEvent.mouseEnter(toast()!)
    wait(60_000)
    expect(toast()).not.toBeNull()
    fireEvent.mouseLeave(toast()!)
    wait(900)
    expect(toast()).not.toBeNull()
    wait(200)
    expect(toast()).toBeNull()
  })
  it('keeps an Undo with no timer, until the person does something else', () => {
    show(true)
    const undo = screen.getByRole('button', { name: 'Undo' })
    wait(10 * 60_000)
    expect(toast()).not.toBeNull()
    // Moving focus with Tab, or acting inside the toast, is not the next action.
    fireEvent.keyDown(document, { key: 'Tab' })
    fireEvent.pointerDown(undo)
    expect(toast()).not.toBeNull()
    // A click or a key anywhere else is.
    fireEvent.pointerDown(document.body)
    expect(toast()).toBeNull()
  })
  it('replaces an older Undo with a newer one', () => {
    show(true)
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Say' }))
    })
    expect(screen.getAllByRole('button', { name: 'Undo' })).toHaveLength(1)
  })
})

describe('focusSoon', () => {
  it('focuses the first target that is on the page and enabled, once the screen is drawn', async () => {
    render(
      <>
        <button disabled>Gone soon</button>
        <button>Next</button>
      </>
    )
    focusSoon(
      () => null,
      () => screen.getByRole('button', { name: 'Gone soon' }),
      () => screen.getByRole('button', { name: 'Next' })
    )
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Next' })))
  })
  it('waits for a target that is drawn a moment later', async () => {
    const { rerender } = render(<button disabled>Move up</button>)
    focusSoon(() => screen.queryByRole('button', { name: 'Move up' }))
    await new Promise((r) => setTimeout(r, 40))
    expect(document.activeElement).toBe(document.body)
    rerender(<button>Move up</button>)
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Move up' })))
  })
  it('makes a heading focusable by script only, and focuses it', async () => {
    render(<h2>Skills</h2>)
    focusSoon(() => screen.getByRole('heading', { name: 'Skills' }))
    await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Skills' })))
    expect(screen.getByRole('heading', { name: 'Skills' }).getAttribute('tabindex')).toBe('-1')
  })
  it('leaves focus alone when the person has moved it meanwhile', async () => {
    render(
      <>
        <button>Remove</button>
        <button>Elsewhere</button>
        <button disabled>Target</button>
      </>
    )
    screen.getByRole('button', { name: 'Remove' }).focus()
    focusSoon(() => screen.getByRole('button', { name: 'Target' }))
    screen.getByRole('button', { name: 'Elsewhere' }).focus()
    ;(screen.getByRole('button', { name: 'Target' }) as HTMLButtonElement).disabled = false
    await new Promise((r) => setTimeout(r, 60))
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Elsewhere' }))
  })
})
