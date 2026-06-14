import type { ExtractedContact } from '../types'
import { parseCSV } from './csv'

export function parseLinkedIn(text: string): ExtractedContact[] {
  return parseCSV(text, 'linkedin').map((contact) => ({
    ...contact,
    confidence: contact.linkedin || contact.company || contact.profession ? 'high' : contact.confidence,
  }))
}
