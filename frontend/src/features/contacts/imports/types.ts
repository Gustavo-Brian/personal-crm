export type ImportSource = 'vcf' | 'csv'
export type ImportStatus = 'idle' | 'parsing' | 'preview' | 'done' | 'error'

export interface ExtractedContact {
  id: string
  rejection?: string
  firstName: string
  lastName?: string
  phones: { phone: string; type: 'PERSONAL' | 'WORK' }[]
  emails: { email: string; type: 'PERSONAL' | 'WORK' }[]
  birthdate?: string
  profession?: string
  company?: string
  instagram?: string
  linkedin?: string
  source: ImportSource
  selected: boolean
}

export type ExtractedContactInput = Omit<ExtractedContact, 'id' | 'firstName' | 'phones' | 'emails' | 'selected'> & {
  firstName?: string
  fullName?: string
  phones?: ExtractedContact['phones']
  emails?: ExtractedContact['emails']
  selected?: boolean
}
