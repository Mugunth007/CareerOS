import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { MAX_OWN_WORDS } from '../../model/types'
import { classifyPaste, isLink, linksIn, splitDraft } from './paste'

const fixture = (p: string) => readFileSync(join(__dirname, '../../../fixtures', p), 'utf8')

describe('classifyPaste', () => {
  it.each([
    ['https://acme.example/jobs/4821', 'link'],
    ['  www.example.com/about-me ', 'link'],
    ['http://a.b/c?d=e&f=g', 'link']
  ])('reads %s as a link', (text, kind) => {
    expect(classifyPaste(text)).toBe(kind)
  })

  it.each(['postings/acme-senior-pm.txt', 'postings/globex-gpm.txt'])('reads %s as a job posting', (p) => {
    expect(classifyPaste(fixture(p))).toBe('posting')
  })

  it('reads a resume as a resume', () => {
    expect(classifyPaste(fixture('jordan/resume.txt'))).toBe('resume')
  })

  it('reads a short posting with a title line and its sections as a posting', () => {
    const text = `Senior Backend Engineer\n\nAbout the role\nYou will build our payments platform with a small team.\n\nRequirements\n- 5+ years of Go\n- Kubernetes in production\n\nNice to have\n- Kafka`
    expect(classifyPaste(text)).toBe('posting')
  })

  it.each([
    ['a short note', 'Hi Sam, as Director of Platform you will know the team.'],
    [
      'a long email',
      'Hi Sam,\n\nThanks for the call last week. It was good to hear about the plans for next year and how the platform team is changing. I am still thinking about what we discussed, and I would like to talk again once things settle down. Let me know when suits you.\n\nBest,\nPat'
    ],
    ['a link inside a sentence', 'Have a look at https://acme.example/jobs/1 when you can']
  ])('reads %s as other material', (_, text) => {
    expect(classifyPaste(text)).toBe('other')
  })
})

describe('splitDraft', () => {
  it('keeps an edited paste as pasted material: changing one character never makes it the person’s own words', () => {
    const paste = 'Hi Sam, as Director of Platform you will own the payments roadmap and the team.'
    const edited = paste.replace('Director', 'director')
    expect(splitDraft(edited, [paste])).toEqual([{ kind: 'pasted', as: 'text', text: edited }])
  })

  it('keeps typed words as the person’s own words', () => {
    expect(splitDraft('What should I do this week?', [])).toEqual([
      { kind: 'words', text: 'What should I do this week?' }
    ])
  })

  it('turns pasted text into pasted material, and keeps what was typed around it as words', () => {
    const paste = 'Hi Sam, as Director of Platform you will lead the team.'
    expect(splitDraft(`Is this right? ${paste}`, [paste])).toEqual([
      { kind: 'words', text: 'Is this right?' },
      { kind: 'pasted', as: 'text', text: paste }
    ])
  })

  it('treats a message that is only a link as a pasted link, typed or pasted', () => {
    expect(splitDraft('https://acme.example/jobs/1', [])).toEqual([
      { kind: 'pasted', as: 'link', text: 'https://acme.example/jobs/1' }
    ])
    expect(splitDraft('https://acme.example/jobs/1', ['https://acme.example/jobs/1'])).toEqual([
      { kind: 'pasted', as: 'link', text: 'https://acme.example/jobs/1' }
    ])
  })

  it('treats typed text of 2,000 characters or more as pasted', () => {
    const long = 'word '.repeat(MAX_OWN_WORDS / 5).trim() + ' end'
    expect(splitDraft(long, [])).toEqual([{ kind: 'pasted', as: 'text', text: long }])
    const under = 'x'.repeat(MAX_OWN_WORDS - 1)
    expect(splitDraft(under, [])).toEqual([{ kind: 'words', text: under }])
  })

  it('ignores a paste that is no longer in the composer', () => {
    expect(splitDraft('Typed instead', ['deleted paste'])).toEqual([{ kind: 'words', text: 'Typed instead' }])
  })

  it('isLink is true only for one link and nothing else', () => {
    expect(isLink('https://a.example')).toBe(true)
    expect(isLink('see https://a.example')).toBe(false)
    expect(isLink('javascript:alert(1)')).toBe(false)
  })
})

describe('linksIn', () => {
  it('leaves LinkedIn profile links out of a batch of jobs', () => {
    expect(
      linksIn('https://jobs.acme.example/1 https://www.linkedin.com/in/someone https://jobs.globex.example/2')
    ).toEqual(['https://jobs.acme.example/1', 'https://jobs.globex.example/2'])
  })
})
