import { parseCSV } from './csv'
import { parseVCF } from './vcf'

export function parseContactsFile(name: string, text: string) {
  const file = name.toLowerCase()
  if (file.endsWith('.csv')) return parseCSV(text)
  if (file.endsWith('.vcf')) return parseVCF(text)
  throw new Error('Selecione um arquivo CSV ou vCard (.vcf).')
}
