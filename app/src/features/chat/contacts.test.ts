import { describe, expect, it } from 'vitest'
import { proposeContact } from './contacts'

describe('a contact from the person’s own words', () => {
  it('reads who put them in touch, the name, the role and the company, and quotes the sentence', () => {
    expect(
      proposeContact('Good news. Sam put me in touch with Priya Shah, a platform engineer at Acme. She can refer me.')
    ).toEqual({
      name: 'Priya Shah',
      company: 'Acme',
      role: 'platform engineer',
      how: 'Introduced by someone',
      quote: 'Sam put me in touch with Priya Shah, a platform engineer at Acme.'
    })
  })

  it('reads a few plain ways of naming someone', () => {
    expect(proposeContact('Priya Shah works at Northwind Labs')).toMatchObject({
      name: 'Priya Shah',
      company: 'Northwind Labs'
    })
    expect(proposeContact('Dev is a recruiter at Globex.')).toMatchObject({
      name: 'Dev',
      company: 'Globex',
      role: 'recruiter'
    })
    expect(proposeContact('I know Ana Ruiz from Initech')).toMatchObject({ name: 'Ana Ruiz', company: 'Initech' })
    expect(proposeContact('Lee introduced me to Mo at 3M')).toMatchObject({
      name: 'Mo',
      company: '3M',
      how: 'Introduced by someone'
    })
  })

  it('never invents one: no pattern, a pronoun or an ordinary opener is no contact', () => {
    expect(proposeContact('I don’t know anyone at Acme yet.')).toBeNull()
    expect(proposeContact('Someone works at Acme, I think.')).toBeNull()
    expect(proposeContact('She works at Acme.')).toBeNull()
    expect(proposeContact('my friend works at acme')).toBeNull()
    expect(proposeContact('What should I learn first?')).toBeNull()
  })
})
