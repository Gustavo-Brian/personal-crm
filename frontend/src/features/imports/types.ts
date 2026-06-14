export type ImportSource = 'vcf' | 'csv' | 'linkedin' | 'instagram' | 'whatsapp' | 'telegram' | 'manual'
export type ImportConfidence = 'high' | 'medium' | 'low'
export type ImportStatus = 'idle' | 'parsing' | 'preview' | 'done' | 'error'

export interface ExtractedContact {
  id: string
  firstName: string
  lastName?: string
  nickname?: string
  phones: { phone: string; type: 'PERSONAL' | 'WORK' }[]
  emails: { email: string; type: 'PERSONAL' | 'WORK' }[]
  birthdate?: string
  gender?: string
  profession?: string
  company?: string
  instagram?: string
  whatsapp?: string
  linkedin?: string
  telegram?: string
  howWeMet?: string
  notes?: string[]
  interactionDates?: string[]
  source: ImportSource
  confidence: ImportConfidence
  selected: boolean
}

export type ExtractedContactInput = Omit<ExtractedContact, 'id' | 'firstName' | 'phones' | 'emails' | 'confidence' | 'selected'> & {
  firstName?: string
  fullName?: string
  phones?: ExtractedContact['phones']
  emails?: ExtractedContact['emails']
  confidence?: ImportConfidence
  selected?: boolean
}
