import type { ExtractedContact } from '../types'
import {
  clean,
  createContact,
  rowLimit,
  normalizeEmail,
  normalizeHeader,
  normalizePhone,
  parseCsvRows,
} from './shared'

const FIRST_NAME_HEADERS = ['first name', 'firstname', 'primeiro nome', 'nome']
const LAST_NAME_HEADERS = ['last name', 'lastname', 'sobrenome']
const FULL_NAME_HEADERS = ['name', 'full name', 'nome completo']
const PHONE_HEADERS = ['phone', 'phone number', 'mobile phone', 'telefone', 'celular']
const EMAIL_HEADERS = ['email', 'email address', 'e-mail']
const COMPANY_HEADERS = ['company', 'organization', 'empresa', 'organizacao']
const PROFESSION_HEADERS = ['job title', 'position', 'cargo', 'profissao']
const INSTAGRAM_HEADERS = ['instagram', 'instagram username']
const LINKEDIN_HEADERS = ['linkedin', 'linkedin url', 'url']

function value(row: Record<string, string>, headers: string[]) {
  return headers.map((header) => row[header]).find((item) => clean(item))
}

export function parseCSV(text: string): ExtractedContact[] {
  const rows = parseCsvRows(text)
  if (rows.length < 2) return []

  const headers = rows[0].map(normalizeHeader)
  const identity = [...FIRST_NAME_HEADERS, ...LAST_NAME_HEADERS, ...FULL_NAME_HEADERS,
    ...PHONE_HEADERS, ...EMAIL_HEADERS, ...LINKEDIN_HEADERS, ...INSTAGRAM_HEADERS]
  if (!headers.some(header => identity.includes(header))) {
    throw new Error('CSV sem coluna de nome ou contato reconhecida.')
  }
  if (headers.some(h => !h) || new Set(headers).size !== headers.length) throw new Error('Cabeçalho CSV ambíguo.')
  if (rows.length > rowLimit + 1) throw new Error('Limite de 500 registros excedido.')
  const contacts = rows.slice(1).map((row, index) => {
    const record = Object.fromEntries(headers.map((header, index) => [header, row[index] ?? '']))
    const firstName = value(record, FIRST_NAME_HEADERS)
    const lastName = value(record, LAST_NAME_HEADERS)
    const fullName = value(record, FULL_NAME_HEADERS)
    const phone = normalizePhone(value(record, PHONE_HEADERS))
    const email = normalizeEmail(value(record, EMAIL_HEADERS))

    return createContact({
      source: 'csv',
      rejection: row.length !== headers.length ? 'Quantidade de colunas inválida'
        : value(record, PHONE_HEADERS) && !phone ? 'Telefone inválido'
        : value(record, EMAIL_HEADERS) && !email ? 'E-mail inválido' : undefined,
      firstName,
      lastName,
      fullName,
      phones: phone ? [{ phone, type: 'PERSONAL' }] : [],
      emails: email ? [{ email, type: 'PERSONAL' }] : [],
      company: value(record, COMPANY_HEADERS),
      profession: value(record, PROFESSION_HEADERS),
      instagram: value(record, INSTAGRAM_HEADERS),
      linkedin: value(record, LINKEDIN_HEADERS),
    }, index + 1)
  })

  return contacts
}
