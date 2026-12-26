import type { ExtractedContact } from '../types'
import {
  clean,
  createContact,
  dedupeContacts,
  normalizeEmail,
  normalizePhone,
} from './shared'

function vcardValue(card: string, field: string) {
  const line = card.split(/\r?\n/).find((item) => item.split(/[;:]/, 1)[0].toUpperCase() === field)
  return clean(line?.slice(line.indexOf(':') + 1).replace(/\\,/g, ',').replace(/\\;/g, ';'))
}

function values(card: string, field: string) {
  return card
    .split(/\r?\n/)
    .filter((line) => line.split(/[;:]/, 1)[0].toUpperCase() === field)
    .map((line) => clean(line.slice(line.indexOf(':') + 1).replace(/\\,/g, ',').replace(/\\;/g, ';')))
    .filter((value): value is string => Boolean(value))
}

export function parseVCF(text: string): ExtractedContact[] {
  const cards = text.split(/BEGIN:VCARD/i).slice(1)
  const contacts = cards.map((card) => {
    const fullName = vcardValue(card, 'FN')
    const structuredName = vcardValue(card, 'N')?.split(';').filter(Boolean).reverse().join(' ')
    const birthday = vcardValue(card, 'BDAY')?.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
    const phones = values(card, 'TEL')
      .map(normalizePhone)
      .filter((phone): phone is string => Boolean(phone))
      .map((phone) => ({ phone, type: 'PERSONAL' as const }))
    const emails = values(card, 'EMAIL')
      .map(normalizeEmail)
      .filter((email): email is string => Boolean(email))
      .map((email) => ({ email, type: 'PERSONAL' as const }))

    return createContact({
      source: 'vcf',
      fullName: fullName ?? structuredName,
      birthdate: birthday && /^\d{4}-\d{2}-\d{2}$/.test(birthday) ? birthday : undefined,
      phones,
      emails,
      company: vcardValue(card, 'ORG'),
      profession: vcardValue(card, 'TITLE'),
    })
  })

  return dedupeContacts(contacts)
}
