import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { SkipLine } from './JobCards'

afterEach(cleanup)
const LINE = "A skip means this posting asks for things your facts don't show yet. It isn't a verdict on you."

it('shows the skip line in full on the first Skip, folds it on later ones, and leaves it out for the employer’s cause', () => {
  const { rerender, container } = render(<SkipLine employer={false} first />)
  expect(screen.getByText(LINE)).toBeTruthy()
  expect(container.querySelector('details')).toBeNull()
  rerender(<SkipLine employer={false} first={false} />)
  expect(screen.getByText('Why skips aren’t about you').tagName).toBe('SUMMARY')
  rerender(<SkipLine employer first />)
  expect(container.textContent).toBe('')
})
