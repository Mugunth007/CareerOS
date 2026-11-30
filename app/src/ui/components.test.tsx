import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  Announcer,
  AppShell,
  Canvas,
  CoachPicker,
  Composer,
  Card,
  FactChip,
  FactNumber,
  FactStatus,
  LeftOutLine,
  QuickReplies,
  RailItem,
  Segmented,
  Sentence,
  StatusLine
} from './index'

afterEach(() => {
  cleanup()
  document.head.querySelectorAll('style[data-test]').forEach((s) => s.remove())
})

const css = (file: string) => readFileSync(join(__dirname, file), 'utf8')

/** Puts a component's real stylesheet on the page, so computed styles follow it. */
function addStylesheet(file: string) {
  const style = document.createElement('style')
  style.dataset.test = file
  style.textContent = css(file)
  document.head.appendChild(style)
}

describe('coach scoping', () => {
  it('maps every coach in tokens.css to a data-coach rule in coach.css', () => {
    const tokens = css('tokens.css')
    const coaches = [...new Set([...tokens.matchAll(/--coach-([a-z]+):/g)].map((m) => m[1]))]
    expect(coaches).toEqual(expect.arrayContaining(['career', 'skill']))
    const scope = css('coach.css')
    for (const id of coaches) {
      const rule = new RegExp(`\\[data-coach='${id}'\\][^{]*\\{([^}]*)\\}`).exec(scope)
      expect(rule, `no [data-coach='${id}'] rule in coach.css`).toBeTruthy()
      for (const prop of ['coach', 'coach-hover', 'coach-wash']) {
        expect(rule![1]).toContain(`--${prop}: var(--${prop.replace('coach', `coach-${id}`)})`)
      }
      expect(rule![1]).toContain(`--on-coach: var(--on-coach-${id})`)
    }
  })
  it('makes the career coach the default on :root', () => {
    expect(css('coach.css')).toMatch(/:root,\s*\[data-coach='career'\]/)
  })
})

describe('QuickReplies', () => {
  it('locks once a reply is picked and marks the chosen one pressed', () => {
    const onPick = vi.fn()
    render(
      <QuickReplies
        label="Replies"
        onPick={onPick}
        options={[
          { id: 'a', label: 'Just laid off' },
          { id: 'b', label: 'Skip for now' }
        ]}
      />
    )
    const group = screen.getByRole('group', { name: 'Replies' })
    const [a, b] = screen.getAllByRole('button')
    expect(a.getAttribute('aria-pressed')).toBeNull()
    fireEvent.click(b)
    expect(onPick).toHaveBeenCalledWith('b')
    expect(group.className).toContain('locked')
    expect(b.getAttribute('aria-pressed')).toBe('true')
    expect(a.getAttribute('aria-pressed')).toBe('false')
    expect(a.getAttribute('aria-disabled')).toBe('true')
    fireEvent.click(a)
    expect(onPick).toHaveBeenCalledTimes(1)
  })
  it('starts locked when the pick is given', () => {
    render(<QuickReplies label="Replies" picked="a" onPick={() => {}} options={[{ id: 'a', label: 'Yes' }]} />)
    expect(screen.getByRole('button', { name: 'Yes' }).getAttribute('aria-pressed')).toBe('true')
  })
})

describe('FactChip', () => {
  it('is a button named by the caller, shows its state word and opens', () => {
    const onOpen = vi.fn()
    render(
      <FactChip
        state="unconfirmed"
        label="Northwind · Kafka migration"
        word="unconfirmed"
        name="Fact: Led the Kafka migration. Unconfirmed. Open in the side panel."
        onOpen={onOpen}
      />
    )
    const chip = screen.getByRole('button', { name: /Led the Kafka migration\. Unconfirmed/ })
    expect(chip.getAttribute('data-state')).toBe('unconfirmed')
    expect(chip.className).toContain('unconfirmed')
    expect(chip.textContent).toContain('unconfirmed')
    fireEvent.click(chip)
    expect(onOpen).toHaveBeenCalled()
  })
  it('draws a check for a confirmed fact and no state word', () => {
    render(<FactChip state="confirmed" label="Northwind" word="confirmed" name="Fact" onOpen={() => {}} />)
    const chip = screen.getByRole('button', { name: 'Fact' })
    expect(chip.querySelector('svg')).toBeTruthy()
    expect(chip.textContent).toBe('Northwind')
  })
  it('strikes through a rejected fact', () => {
    render(<FactChip state="rejected" label="Mentoring" word="rejected" name="Fact" onOpen={() => {}} />)
    expect(screen.getByRole('button').className).toContain('rejected')
  })
})

describe('FactStatus', () => {
  it("shows the caller's word, with a check only when confirmed", () => {
    const { container, rerender } = render(<FactStatus state="unconfirmed">Unconfirmed</FactStatus>)
    const el = () => container.querySelector('.ui-fact-status') as HTMLElement
    expect(el().textContent).toBe('Unconfirmed')
    expect(el().getAttribute('data-state')).toBe('unconfirmed')
    expect(el().querySelector('svg')).toBeNull()
    rerender(<FactStatus state="confirmed">Confirmed</FactStatus>)
    expect(el().querySelector('svg')).toBeTruthy()
    expect(el().textContent).toBe('Confirmed')
  })
})

describe('Sentence', () => {
  it('shows the gutter only when an ancestor has checks on', () => {
    addStylesheet('Checks.css')
    const { container, rerender } = render(
      <div data-checks="off">
        <Sentence gutter="F1">You led the Kafka migration.</Sentence>
      </div>
    )
    const gutter = () => container.querySelector('.ui-sentence-gutter') as HTMLElement
    expect(gutter().textContent).toBe('F1')
    expect(getComputedStyle(gutter()).display).toBe('none')
    rerender(
      <div data-checks="on">
        <Sentence gutter="F1">You led the Kafka migration.</Sentence>
      </div>
    )
    expect(getComputedStyle(gutter()).display).toBe('flex')
    expect(getComputedStyle(container.querySelector('.ui-sentence')!).display).toBe('grid')
  })

  it('draws a general sentence in its own style, and hides its gutter word from screen readers', () => {
    const { container } = render(
      <Sentence gutter="general" general>
        A STAR answer has four parts.
      </Sentence>
    )
    const s = container.querySelector('.ui-sentence') as HTMLElement
    expect(s.classList.contains('general')).toBe(true)
    expect(s.querySelector('.ui-sentence-gutter')!.getAttribute('aria-hidden')).toBe('true')
    expect(s.querySelector('svg')).toBeNull()
  })
})

describe('FactNumber', () => {
  it("is a button named for its fact, in the fact's state", () => {
    const onOpen = vi.fn()
    render(<FactNumber n={2} state="unconfirmed" name="Fact: 2, Kafka migration. Needs your OK." onOpen={onOpen} />)
    const b = screen.getByRole('button', { name: 'Fact: 2, Kafka migration. Needs your OK.' })
    expect(b.textContent).toBe('2')
    expect(b.dataset.state).toBe('unconfirmed')
    b.click()
    expect(onOpen).toHaveBeenCalled()
  })
})

describe('StatusLine', () => {
  it('is a status and offers Stop', () => {
    const onStop = vi.fn()
    const { rerender } = render(
      <>
        <Announcer />
        <StatusLine onStop={onStop} stopLabel="Stop">
          Reading the Acme posting…
        </StatusLine>
      </>
    )
    // Its words are said once by the app's announcer, which sits outside the log; the line itself is not a live
    // region, so a log around it can't read it a second time (#439).
    expect(screen.getByRole('status').textContent).toBe('Reading the Acme posting…')
    expect(screen.getAllByRole('status')).toHaveLength(1)
    rerender(
      <>
        <Announcer />
        <StatusLine onStop={onStop} stopLabel="Stop">
          Reading the Acme posting…
        </StatusLine>
      </>
    )
    expect(screen.getByRole('status').textContent).toBe('Reading the Acme posting…')
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(onStop).toHaveBeenCalled()
  })
  it('has no Stop without onStop', () => {
    render(<StatusLine>Reading…</StatusLine>)
    expect(screen.queryByRole('button')).toBeNull()
  })
})

function ComposerHarness(props: {
  busy?: boolean
  onSend?: (t: string) => void
  onStop?: () => void
  onMention?: () => void
  sendWith?: 'enter' | 'ctrl-enter'
}) {
  const [value, setValue] = useState('')
  return (
    <Composer
      label="Message"
      value={value}
      onChange={setValue}
      onSend={props.onSend ?? (() => {})}
      busy={props.busy}
      onStop={props.onStop}
      sendLabel="Send"
      stopLabel="Stop"
      onMention={props.onMention}
      sendWith={props.sendWith}
    />
  )
}

describe('Composer', () => {
  it('sends on Enter and adds a line on Shift+Enter', () => {
    const onSend = vi.fn()
    render(<ComposerHarness onSend={onSend} />)
    const box = screen.getByLabelText('Message')
    fireEvent.change(box, { target: { value: 'Is Acme worth it?' } })
    const shift = fireEvent.keyDown(box, { key: 'Enter', shiftKey: true })
    expect(shift).toBe(true) // not prevented: the browser adds the new line
    expect(onSend).not.toHaveBeenCalled()
    const enter = fireEvent.keyDown(box, { key: 'Enter' })
    expect(enter).toBe(false)
    expect(onSend).toHaveBeenCalledWith('Is Acme worth it?')
  })
  it('with Ctrl+Enter set, Enter adds a line and Ctrl+Enter or Cmd+Enter sends (#215)', () => {
    const onSend = vi.fn()
    render(<ComposerHarness onSend={onSend} sendWith="ctrl-enter" />)
    const box = screen.getByLabelText('Message')
    fireEvent.change(box, { target: { value: 'Two lines' } })
    expect(fireEvent.keyDown(box, { key: 'Enter' })).toBe(true)
    expect(onSend).not.toHaveBeenCalled()
    fireEvent.keyDown(box, { key: 'Enter', metaKey: true })
    expect(onSend).toHaveBeenCalledWith('Two lines')
  })
  it('does not send an empty message', () => {
    const onSend = vi.fn()
    render(<ComposerHarness onSend={onSend} />)
    fireEvent.keyDown(screen.getByLabelText('Message'), { key: 'Enter' })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSend).not.toHaveBeenCalled()
  })
  it('shows Stop instead of Send while busy, and does not send', () => {
    const onSend = vi.fn()
    const onStop = vi.fn()
    render(<ComposerHarness busy onSend={onSend} onStop={onStop} />)
    expect(screen.queryByRole('button', { name: 'Send' })).toBeNull()
    const box = screen.getByLabelText('Message')
    fireEvent.change(box, { target: { value: 'Next' } })
    fireEvent.keyDown(box, { key: 'Enter' })
    expect(onSend).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(onStop).toHaveBeenCalled()
  })
  it('calls onMention when @ is the first character, without typing it', () => {
    const onMention = vi.fn()
    render(<ComposerHarness onMention={onMention} />)
    const box = screen.getByLabelText('Message') as HTMLTextAreaElement
    fireEvent.change(box, { target: { value: '@' } })
    expect(onMention).toHaveBeenCalledTimes(1)
    expect(box.value).toBe('')
    fireEvent.change(box, { target: { value: 'ask @' } })
    expect(onMention).toHaveBeenCalledTimes(1)
  })
})

const COACHES = [
  { id: 'career', name: 'Career coach', initial: 'C' },
  { id: 'skill', name: 'Skill coach', initial: 'S' },
  { id: 'interview', name: 'Interview coach', initial: 'I', note: 'Coming in 2.1', disabled: true }
]

describe('CoachPicker', () => {
  it('opens a menu, moves with the arrow keys, and Escape closes it and refocuses the button', () => {
    render(<CoachPicker label="Send to" coaches={COACHES} value="career" onChange={() => {}} />)
    const button = screen.getByRole('button', { name: /Career coach/ })
    expect(button.getAttribute('aria-haspopup')).toBe('menu')
    fireEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    const menu = screen.getByRole('menu', { name: 'Send to' })
    const items = screen.getAllByRole('menuitemradio')
    expect(items).toHaveLength(3)
    expect(document.activeElement).toBe(items[0])
    fireEvent.keyDown(menu, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(items[1])
    fireEvent.keyDown(menu, { key: 'ArrowUp' })
    fireEvent.keyDown(menu, { key: 'ArrowUp' })
    expect(document.activeElement).toBe(items[2])
    fireEvent.keyDown(menu, { key: 'Escape' })
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(button)
  })
  it('picks a coach and ignores a disabled one', () => {
    const onChange = vi.fn()
    render(<CoachPicker label="Send to" coaches={COACHES} value="career" onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: /Career coach/ }))
    const interview = screen.getByRole('menuitemradio', { name: /Interview coach/ })
    expect(interview.getAttribute('aria-disabled')).toBe('true')
    expect(interview.textContent).toContain('Coming in 2.1')
    fireEvent.click(interview)
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('menuitemradio', { name: /Skill coach/ }))
    expect(onChange).toHaveBeenCalledWith('skill')
    expect(screen.queryByRole('menu')).toBeNull()
  })
})

describe('Canvas', () => {
  it('is a modal dialog outside a wide shell; Escape closes it and focus returns to the opener', () => {
    function Harness() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open the fact
          </button>
          {open && (
            <Canvas title="Fact" closeLabel="Close the side panel" onClose={() => setOpen(false)}>
              <p>Led the Kafka migration</p>
            </Canvas>
          )}
        </>
      )
    }
    render(<Harness />)
    const opener = screen.getByRole('button', { name: 'Open the fact' })
    opener.focus()
    fireEvent.click(opener)
    const dialog = screen.getByRole('dialog', { name: 'Fact' })
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.contains(document.activeElement)).toBe(true)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })
  it('closes from its labelled close button', () => {
    const onClose = vi.fn()
    render(
      <Canvas title="Fact" closeLabel="Close the side panel" onClose={onClose}>
        <p>Body</p>
      </Canvas>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Close the side panel' }))
    expect(onClose).toHaveBeenCalled()
  })
})

describe('RailItem', () => {
  it('is a link when given an address, with its trailing count, and a button otherwise', () => {
    const onClick = vi.fn()
    render(
      <>
        <RailItem title="Jobs" href="#/targets" trailing="3" current />
        <RailItem title="Getting started" onClick={onClick} />
      </>
    )
    const link = screen.getByRole('link', { name: /^Jobs\s?3$/ })
    expect(link.getAttribute('href')).toBe('#/targets')
    expect(link.getAttribute('aria-current')).toBe('page')
    fireEvent.click(screen.getByRole('button', { name: 'Getting started' }))
    expect(onClick).toHaveBeenCalled()
  })

  it('when disabled stays readable and does nothing', () => {
    const onClick = vi.fn()
    render(<RailItem title="Profile" href="#/profile" disabled onClick={onClick} />)
    const link = screen.getByRole('link', { name: 'Profile' })
    expect(link.getAttribute('aria-disabled')).toBe('true')
    const e = createEvent.click(link)
    fireEvent(link, e)
    expect(e.defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe('AppShell', () => {
  const width = window.innerWidth
  afterEach(() => {
    window.innerWidth = width
  })
  const shell = () => (
    <AppShell
      railLabel="Conversations and pages"
      menuLabel="Open conversations"
      rail={<RailItem title="Acme · Staff Platform Engineer" current onClick={() => {}} />}
    >
      <p>Conversation</p>
    </AppShell>
  )

  it('hides the rail behind a menu button on a narrow screen, and Escape closes it', () => {
    window.innerWidth = 500
    render(shell())
    const rail = document.querySelector('.ui-shell-rail') as HTMLElement
    expect(rail.hasAttribute('inert')).toBe(true)
    const menu = screen.getByRole('button', { name: 'Open conversations' })
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(menu)
    expect(menu.getAttribute('aria-expanded')).toBe('true')
    expect(rail.hasAttribute('inert')).toBe(false)
    expect(screen.getByRole('dialog', { name: 'Conversations and pages' })).toBe(rail)
    expect(rail.contains(document.activeElement)).toBe(true)
    act(() => {
      fireEvent.keyDown(document, { key: 'Escape' })
    })
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    expect(rail.hasAttribute('inert')).toBe(true)
    expect(document.activeElement).toBe(menu)
  })
  it('closes the drawer when a rail item is picked', () => {
    window.innerWidth = 500
    render(shell())
    const menu = screen.getByRole('button', { name: 'Open conversations' })
    fireEvent.click(menu)
    fireEvent.click(screen.getByRole('button', { name: /Acme/ }))
    expect(menu.getAttribute('aria-expanded')).toBe('false')
  })
  it('shows the rail with no menu button on a wide screen', () => {
    window.innerWidth = 1400
    render(shell())
    expect(screen.queryByRole('button', { name: 'Open conversations' })).toBeNull()
    expect(screen.getByRole('complementary', { name: 'Conversations and pages' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /Acme/ }).getAttribute('aria-current')).toBe('page')
  })
})

describe('Segmented', () => {
  it('presses exactly the chosen option', () => {
    function Harness() {
      const [v, setV] = useState<'all' | 'un'>('all')
      return (
        <Segmented
          label="Show"
          value={v}
          onChange={setV}
          options={[
            { id: 'all', label: 'All' },
            { id: 'un', label: 'Unconfirmed' }
          ]}
        />
      )
    }
    render(<Harness />)
    expect(screen.getByRole('group', { name: 'Show' })).toBeTruthy()
    const all = screen.getByRole('button', { name: 'All' })
    const un = screen.getByRole('button', { name: 'Unconfirmed' })
    expect(all.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(un)
    expect(un.getAttribute('aria-pressed')).toBe('true')
    expect(all.getAttribute('aria-pressed')).toBe('false')
  })
})

describe('LeftOutLine', () => {
  it('expands to the rule that failed', () => {
    render(
      <LeftOutLine summary="I left out a sentence that wasn’t backed by your facts">
        <p>The rule that failed: numbers.</p>
      </LeftOutLine>
    )
    const details = document.querySelector('details') as HTMLDetailsElement
    expect(details.open).toBe(false)
    fireEvent.click(screen.getByText(/I left out a sentence/))
    expect(details.open).toBe(true)
    expect(screen.getByText('The rule that failed: numbers.')).toBeTruthy()
  })
})

describe('Card', () => {
  it('is a group named by its title, and uses the kind as the heading when there is no title', () => {
    const { rerender } = render(<Card kind="Fit read" title="Acme · Senior PM" />)
    expect(screen.getByRole('group', { name: 'Acme · Senior PM' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Acme · Senior PM' })).toBeTruthy()
    rerender(<Card kind="Things a reader may ask about" />)
    expect(screen.getByRole('heading', { name: 'Things a reader may ask about' })).toBeTruthy()
    expect(screen.getByRole('group', { name: 'Things a reader may ask about' })).toBeTruthy()
  })
  it('shows its reassurance line, and its terms behind "What does this mean?"', () => {
    render(
      <Card
        kind="Gaps"
        title="3 gaps"
        reassure="A gap is about this posting's wording, not about your worth."
        explainLabel="What does this mean?"
        explain={<p>Related work: you have nearby experience.</p>}
      />
    )
    expect(screen.getByText("A gap is about this posting's wording, not about your worth.")).toBeTruthy()
    const more = screen.getByText('What does this mean?')
    expect(more.tagName).toBe('SUMMARY')
    expect(screen.getByText('Related work: you have nearby experience.')).toBeTruthy()
  })
})
