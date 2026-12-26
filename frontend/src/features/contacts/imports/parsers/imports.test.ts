import { describe, expect, it } from 'vitest'

import { parseContactsFile } from './file'
import { parseCSV } from './csv'
import { parseVCF } from './vcf'

describe('contact import parsers', () => {
  it('maps CSV exports into contact preview records', () => {
    const contacts = parseCSV([
      'First Name,Last Name,Email,Phone,Company,Job Title',
      'Ada,Lovelace,ada@example.com,+55 31 99999-0000,Analytical Engines,Mathematician',
    ].join('\n'))

    expect(contacts).toHaveLength(1)
    expect(contacts[0]).toMatchObject({
      firstName: 'Ada',
      lastName: 'Lovelace',
      emails: [{ email: 'ada@example.com', type: 'PERSONAL' }],
      phones: [{ phone: '+5531999990000', type: 'PERSONAL' }],
      company: 'Analytical Engines',
      profession: 'Mathematician',
      source: 'csv',
      selected: true,
    })
  })

  it('maps vCard contacts with phone and organization data', () => {
    const contacts = parseVCF([
      'BEGIN:VCARD',
      'VERSION:3.0',
      'FN:Grace Hopper',
      'ORG:US Navy',
      'TITLE:Computer Scientist',
      'TEL;TYPE=CELL:+1 (555) 0100',
      'EMAIL:grace@example.com',
      'END:VCARD',
    ].join('\n'))

    expect(contacts[0]).toMatchObject({
      firstName: 'Grace',
      lastName: 'Hopper',
      company: 'US Navy',
      profession: 'Computer Scientist',
      phones: [{ phone: '+15550100', type: 'PERSONAL' }],
      emails: [{ email: 'grace@example.com', type: 'PERSONAL' }],
      source: 'vcf',
    })
  })

  it('accepts company and profile columns through the standard CSV parser', () => {
    expect(parseContactsFile('contacts.CSV', 'First Name,Company,Position,URL\nDemo,Lab,Analista,https://example.invalid/demo')[0])
      .toMatchObject({ source: 'csv', firstName: 'Demo', company: 'Lab', profession: 'Analista', linkedin: 'https://example.invalid/demo' })
  })

  it('rejects unsupported files and CSV without contact headers', () => {
    for (const file of ['chat.txt', 'export.json', 'people.csv.txt']) {
      expect(() => parseContactsFile(file, 'Name\nDemo')).toThrow()
    }
    expect(() => parseCSV('Other,Extra\n1,2')).toThrow()
  })

  it('reads vCard birthdays and never treats NOTE as a name', () => {
    const [card] = parseContactsFile('book.vcf', 'BEGIN:VCARD\nNOTE:Ignored\nN:Demo;Luna;;;\nBDAY:20001227\nEND:VCARD')
    expect(card).toMatchObject({ firstName: 'Luna', lastName: 'Demo', birthdate: '2000-12-27' })
    expect(JSON.stringify(card)).not.toContain('Ignored')
  })
})
