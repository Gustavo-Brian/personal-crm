import type { ExtractedContact } from '../types'
import { createContact, dedupeContacts } from './shared'

type InstagramEntry = {
  title?: string
  string_list_data?: Array<{ value?: string; href?: string }>
}

function collectEntries(value: unknown): InstagramEntry[] {
  if (Array.isArray(value)) {
    return value.flatMap(collectEntries)
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    const current = Array.isArray(record.string_list_data) ? [record as InstagramEntry] : []
    return [
      ...current,
      ...Object.values(record).flatMap(collectEntries),
    ]
  }
  return []
}

function usernameToName(username: string) {
  return username
    .replace(/^@/, '')
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseInstagram(text: string): ExtractedContact[] {
  const parsed = JSON.parse(text) as unknown
  const entries = collectEntries(parsed)
  const contacts = entries.map((entry) => {
    const profile = entry.string_list_data?.[0]
    const username = profile?.value ?? entry.title
    if (!username) return null

    return createContact({
      source: 'instagram',
      fullName: usernameToName(username),
      instagram: username.startsWith('@') ? username : `@${username}`,
      howWeMet: 'Importado de exportação do Instagram.',
      confidence: 'medium',
    })
  })

  return dedupeContacts(contacts.filter((contact): contact is ExtractedContact => Boolean(contact)))
}
