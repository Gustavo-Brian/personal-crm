import { parseCSV } from './csv'
import { parseVCF } from './vcf'

export function parseContactsFile(name: string, text: string) {
  const file = name.toLowerCase()
  if (file.endsWith('.csv')) return parseCSV(text)
  if (file.endsWith('.vcf')) return parseVCF(text)
  throw new Error('Selecione um arquivo CSV ou vCard (.vcf).')
}

export async function readImport(file: File) {
  if (file.size > 1024 * 1024) throw new Error('O arquivo excede 1 MiB.')
  const bytes = await file.arrayBuffer()
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  if (text.includes('\0')) throw new Error('Conteúdo inválido. Use texto UTF-8.')
  const contacts = parseContactsFile(file.name, text)
  if (!contacts.length) throw new Error('Nenhum contato foi encontrado no arquivo.')
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const key = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')
  return { key, contacts }
}
