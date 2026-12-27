import type { ExtractedContact, ExtractedContactInput } from '../types'

export const rowLimit = 500

export function clean(value?: string | null) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

export function normalizeHeader(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase()
}

export function normalizePhone(value?: string) {
  const cleaned = clean(value)
  if (!cleaned) return undefined
  if (!/^\+?[\d(). -]+$/.test(cleaned)) return undefined
  const digits = cleaned.replace(/[^\d+]/g, '')
  return /^\+?\d{8,30}$/.test(digits) ? digits : undefined
}

export function normalizeEmail(value?: string) {
  const email = clean(value)?.toLowerCase()
  return email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined
}

export function splitFullName(name?: string) {
  const parts = clean(name)?.split(/\s+/).filter(Boolean) ?? []
  if (parts.length === 0) return { firstName: undefined, lastName: undefined }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' ') || undefined,
  }
}

export function createContact(input: ExtractedContactInput, rowNumber: number): ExtractedContact {
  const fromFullName = splitFullName(input.fullName)
  const firstName = clean(input.firstName) ?? fromFullName.firstName ?? 'Contato'
  const lastName = clean(input.lastName) ?? fromFullName.lastName

  return {
    id: String(rowNumber),
    rejection: input.rejection ?? (!clean(input.firstName) && !lastName && !fromFullName.firstName
      && !input.phones?.length && !input.emails?.length && !clean(input.instagram) && !clean(input.linkedin)
      ? 'Sem nome ou contato' : undefined),
    firstName,
    lastName,
    phones: input.phones ?? [],
    emails: input.emails ?? [],
    birthdate: clean(input.birthdate),
    profession: clean(input.profession),
    company: clean(input.company),
    instagram: clean(input.instagram),
    linkedin: clean(input.linkedin),
    source: input.source,
    selected: input.selected ?? true,
  }
}

export function parseCsvRows(text: string) {
  const rows: string[][] = []
  let current = ''
  let row: string[] = []
  let quoted = false

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    const next = text[index + 1]

    if (char === '"' && quoted && next === '"') {
      current += '"'
      index += 1
      continue
    }
    if (char === '"') {
      if ((!quoted && current) || (quoted && next && ![',', '\n', '\r'].includes(next))) {
        throw new Error('Aspas inválidas no CSV.')
      }
      quoted = !quoted
      continue
    }
    if (char === ',' && !quoted) {
      row.push(current.trim())
      current = ''
      continue
    }
    if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') index += 1
      row.push(current.trim())
      if (row.some(Boolean)) rows.push(row)
      if (rows.length > rowLimit + 1) throw new Error('Limite de 500 registros excedido.')
      row = []
      current = ''
      continue
    }
    current += char
  }

  if (quoted) throw new Error('Aspas não fechadas no CSV.')
  row.push(current.trim())
  if (row.some(Boolean)) rows.push(row)
  return rows
}
