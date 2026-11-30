// The axe check (#269): WCAG 2.2 A and AA rules run against the page as it is now.
import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/**
 * Fails with one line per broken rule: its id, impact, the elements it found and where to read about it.
 * `disable` turns off rules on this screen only; each one must name the open issue that tracks it.
 */
export async function expectAccessible(page: Page, name: string, disable: string[] = []) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).disableRules(disable).analyze()
  const report = violations.map((v) =>
    [
      `${v.id} (${v.impact ?? 'unknown impact'}): ${v.help}`,
      ...v.nodes.map(
        (n) =>
          `  - ${n.target.join(' ')}: ${(n.failureSummary ?? '')
            .trim()
            .replace(/:\s*\n\s*/g, ': ')
            .replace(/\s*\n\s*/g, '; ')}`
      ),
      `  Help: ${v.helpUrl}`
    ].join('\n')
  )
  expect(violations.length, `${name} has accessibility problems:\n${report.join('\n')}`).toBe(0)
}
