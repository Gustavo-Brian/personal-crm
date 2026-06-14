import type { ExtractedContact, ExtractedContactInput } from '../types'

let nextId = 0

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
  const digits = cleaned.replace(/[^\d+]/g, '')
  return digits.length >= 8 ? digits : undefined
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

export function createContact(input: ExtractedContactInput): ExtractedContact {
  const fromFullName = splitFullName(input.fullName)
  const firstName = clean(input.firstName) ?? fromFullName.firstName ?? 'Contato'
  const lastName = clean(input.lastName) ?? fromFullName.lastName

  return {
    id: `${input.source}-${nextId++}`,
    firstName,
    lastName,
    nickname: clean(input.nickname),
    phones: input.phones ?? [],
    emails: input.emails ?? [],
    birthdate: clean(input.birthdate),
    gender: clean(input.gender),
    profession: clean(input.profession),
    company: clean(input.company),
    instagram: clean(input.instagram),
    whatsapp: clean(input.whatsapp),
    linkedin: clean(input.linkedin),
    telegram: clean(input.telegram),
    howWeMet: clean(input.howWeMet),
    notes: input.notes?.filter(Boolean),
    interactionDates: input.interactionDates?.filter(Boolean),
    source: input.source,
    confidence: input.confidence ?? 'medium',
    selected: input.selected ?? true,
  }
}

export function dedupeContacts(contacts: ExtractedContact[]) {
  const seen = new Set<string>()
  return contacts.filter((contact) => {
    const key = contact.emails[0]?.email
      ?? contact.phones[0]?.phone
      ?? `${contact.firstName} ${contact.lastName ?? ''}`.trim().toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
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
      row = []
      current = ''
      continue
    }
    current += char
  }

  row.push(current.trim())
  if (row.some(Boolean)) rows.push(row)
  return rows
}
