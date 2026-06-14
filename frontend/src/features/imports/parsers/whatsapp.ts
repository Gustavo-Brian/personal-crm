import type { ExtractedContact } from '../types'
import { createContact, dedupeContacts, normalizePhone } from './shared'

const LINE_PATTERNS = [
  /^\[(?<date>[^\]]+)]\s(?<name>[^:]+):\s(?<message>.+)$/,
  /^(?<date>\d{1,2}\/\d{1,2}\/\d{2,4},?\s\d{1,2}:\d{2})\s-\s(?<name>[^:]+):\s(?<message>.+)$/,
]

function parseLine(line: string) {
  for (const pattern of LINE_PATTERNS) {
    const match = line.match(pattern)
    if (match?.groups?.name) return match.groups
  }
  return null
}

export function parseWhatsApp(text: string): ExtractedContact[] {
  const contactsByName = new Map<string, ExtractedContact>()

  text.split(/\r?\n/).forEach((line) => {
    const parsed = parseLine(line)
    if (!parsed) return

    const rawName = parsed.name.trim()
    const phone = normalizePhone(rawName)
    const fullName = phone ? rawName.replace(phone, '').trim() || rawName : rawName
    const current = contactsByName.get(rawName)
    const note = parsed.message?.trim()
    const next = current ?? createContact({
      source: 'whatsapp',
      fullName,
      phones: phone ? [{ phone, type: 'PERSONAL' }] : [],
      whatsapp: phone,
      howWeMet: 'Importado de conversa do WhatsApp.',
      confidence: phone ? 'high' : 'medium',
    })

    if (note && next.notes && next.notes.length < 3 && !next.notes.includes(note)) {
      next.notes = [...next.notes, note]
    } else if (note && !next.notes) {
      next.notes = [note]
    }
    if (parsed.date && next.interactionDates && next.interactionDates.length < 3 && !next.interactionDates.includes(parsed.date)) {
      next.interactionDates = [...next.interactionDates, parsed.date]
    } else if (parsed.date && !next.interactionDates) {
      next.interactionDates = [parsed.date]
    }

    contactsByName.set(rawName, next)
  })

  return dedupeContacts([...contactsByName.values()])
}
