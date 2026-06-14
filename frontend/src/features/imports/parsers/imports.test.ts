import { describe, expect, it } from 'vitest'

import { parseCSV } from './csv'
import { parseInstagram } from './instagram'
import { parseTelegram } from './telegram'
import { parseVCF } from './vcf'
import { parseWhatsApp } from './whatsapp'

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
      confidence: 'high',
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

  it('extracts Instagram usernames from account export JSON', () => {
    const contacts = parseInstagram(JSON.stringify({
      relationships_following: [
        { string_list_data: [{ value: 'ana.design', href: 'https://instagram.com/ana.design' }] },
      ],
    }))

    expect(contacts[0]).toMatchObject({
      firstName: 'ana',
      lastName: 'design',
      instagram: '@ana.design',
      source: 'instagram',
    })
  })

  it('extracts WhatsApp participants and keeps message context', () => {
    const contacts = parseWhatsApp([
      '12/06/2026, 10:30 - Ana Costa: Vamos marcar um café?',
      '12/06/2026, 10:31 - Ana Costa: Trabalho na Studio Norte.',
    ].join('\n'))

    expect(contacts).toHaveLength(1)
    expect(contacts[0]).toMatchObject({
      firstName: 'Ana',
      lastName: 'Costa',
      source: 'whatsapp',
      confidence: 'medium',
      notes: ['Vamos marcar um café?', 'Trabalho na Studio Norte.'],
    })
  })

  it('maps Telegram chat exports into contact preview records', () => {
    const contacts = parseTelegram(JSON.stringify({
      chats: {
        list: [{
          name: 'Bruno Lima',
          type: 'personal_chat',
          messages: [
            { date: '2026-06-12T10:00:00', text: 'Projeto ficou pronto.' },
            { date: '2026-06-12T10:05:00', text: [{ text: 'Vamos conversar amanhã.' }] },
          ],
        }],
      },
    }))

    expect(contacts[0]).toMatchObject({
      firstName: 'Bruno',
      lastName: 'Lima',
      source: 'telegram',
      notes: ['Projeto ficou pronto.', 'Vamos conversar amanhã.'],
      interactionDates: ['2026-06-12T10:00:00', '2026-06-12T10:05:00'],
    })
  })
})
