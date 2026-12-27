import type { ExtractedContact } from '../types'
import {
  clean,
  createContact,
  rowLimit,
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
  const cards: string[] = []
  let lines: string[] | undefined
  for (const line of text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)) {
    if (!line.trim()) continue
    if (/^BEGIN:VCARD$/i.test(line) && !lines) lines = []
    else if (/^END:VCARD$/i.test(line) && lines) {
      cards.push(lines.join('\n'))
      if (cards.length > rowLimit) throw new Error('Limite de 500 registros excedido.')
      lines = undefined
    } else if (!lines || !line.includes(':') || /^(BEGIN|END):/i.test(line)) {
      throw new Error('Estrutura vCard inválida.')
    } else lines.push(line)
  }
  if (lines) throw new Error('vCard incompleto.')
  const contacts = cards.map((card, index) => {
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

    const version = vcardValue(card, 'VERSION')
    const validBirthday = !birthday || (/^\d{4}-\d{2}-\d{2}$/.test(birthday)
      && Number.isFinite(Date.parse(birthday)) && new Date(birthday).toISOString().startsWith(birthday))
    return createContact({
      source: 'vcf',
      fullName: fullName ?? structuredName,
      rejection: version && !['2.1', '3.0', '4.0'].includes(version) ? 'Versão vCard inválida'
        : !validBirthday ? 'Nascimento inválido'
        : phones.length !== values(card, 'TEL').length ? 'Telefone inválido'
        : emails.length !== values(card, 'EMAIL').length ? 'E-mail inválido' : undefined,
      birthdate: birthday,
      phones,
      emails,
      company: vcardValue(card, 'ORG'),
      profession: vcardValue(card, 'TITLE'),
    }, index + 1)
  })

  return contacts
}
